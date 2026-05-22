import net from 'net';
import {
  spawn,
  ChildProcessWithoutNullStreams,
  ChildProcessByStdio,
} from 'child_process';
import axios from 'axios';
import { Readable, Writable } from 'stream';

const clients: Record<
  string,
  ChildProcessByStdio<Writable, null, Readable>
> = {};
const clientsAnom: Record<string, ChildProcessWithoutNullStreams> = {};

const PORT = 5000;
const HEADER_SIZE = 26;

function parseHeader(buffer: Buffer) {
  const userKey = buffer.slice(0, 16).toString('utf-8').replace(/\0/g, '');
  const timestamp = buffer.readUInt32LE(16);
  const type = buffer.readUInt16LE(20);
  const length = buffer.readUInt32LE(22);

  return { userKey, timestamp, type, length };
}

const server = net.createServer((socket) => {
  console.log('Client connected');

  let buffer = Buffer.alloc(0);
  let userKey: string | null = null;

  socket.on('data', (chunk: Buffer) => {
    buffer = Buffer.concat([buffer, chunk]);

    while (buffer.length >= HEADER_SIZE) {
      const header = parseHeader(buffer);

      if (buffer.length < HEADER_SIZE + header.length) break;

      const payload = buffer.slice(HEADER_SIZE, HEADER_SIZE + header.length);

      if (!userKey) {
        userKey = header.userKey;
        console.log(`[TCP]: Init for ${userKey}`);

        startFFmpeg(userKey);
        startAnomaly(userKey);
      }

      if (header.type === 1 && userKey) {
        const ffmpeg = clients[userKey];
        const ffmpegAnom = clientsAnom[userKey];

        if (ffmpeg && !ffmpeg.killed) {
          const ok = ffmpeg.stdin.write(payload);
          if (!ok) console.log('[FFmpeg] Backpressure RTMP');
        }

        if (ffmpegAnom && !ffmpegAnom.killed) {
          const ok = ffmpegAnom.stdin.write(payload);
          if (!ok) console.log('[FFmpeg] Backpressure ANOM');
        }
      }

      buffer = buffer.slice(HEADER_SIZE + header.length);
    }
  });

  socket.on('close', () => {
    console.log('Client disconnected');

    if (userKey) {
      stopProcesses(userKey);
    }
  });

  socket.on('error', (err) => {
    console.error('Socket error:', err);
    if (userKey) {
      stopProcesses(userKey);
    }
  });
});

server.listen(PORT, () => console.log(`Server listening on port ${PORT}`));

function stopProcesses(userKey: string) {
  console.log(`[TCP]: Cleanup ${userKey}`);

  const ffmpeg = clients[userKey];
  if (ffmpeg) {
    ffmpeg.stdin.end();
    ffmpeg.kill('SIGINT');
    delete clients[userKey];
  }

  const ffmpegAnom = clientsAnom[userKey];
  if (ffmpegAnom) {
    ffmpegAnom.stdin.end();
    ffmpegAnom.kill('SIGINT');
    delete clientsAnom[userKey];
  }
}

function startFFmpeg(userKey: string) {
  const rtmpUrl = `rtmp://mediamtx-service:1935/live/${userKey}`;

  console.log(`[FFmpeg]: Start RTMP ${userKey}`);

  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',

      '-f',
      's16le',
      '-ar',
      '44100',
      '-ac',
      '1',
      '-i',
      'pipe:0',

      '-c:a',
      'aac',
      '-b:a',
      '64k',

      '-f',
      'flv',
      rtmpUrl,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] },
  );

  ffmpeg.stderr.on('data', (data) =>
    console.log(`[FFmpeg RTMP]: ${data.toString()}`),
  );

  ffmpeg.on('close', (code) => {
    console.log(`[FFmpeg RTMP]: exited ${code}`);
  });

  clients[userKey] = ffmpeg;
}

function startAnomaly(userKey: string) {
  console.log(`[FFmpeg]: Start ANOM ${userKey}`);

  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',

      '-f',
      's16le',
      '-ar',
      '44100',
      '-ac',
      '1',
      '-i',
      'pipe:0',

      '-ar',
      '16000',
      '-ac',
      '1',

      '-f',
      's16le',
      'pipe:1',
    ],
    { stdio: ['pipe', 'pipe', 'pipe'] },
  );

  const chunks: Buffer[] = [];

  ffmpeg.stderr.on('data', (data) =>
    console.log(`[FFmpeg ANOM]: ${data.toString()}`),
  );

  let lastSent = Date.now();

  ffmpeg.stdout.on('data', async (data) => {
    chunks.push(data);

    const audioBuffer = Buffer.concat(chunks);

    // кожну 1 секунду відправляємо
    if (audioBuffer.length > 32000 * 2 && Date.now() - lastSent > 1000) {
      lastSent = Date.now();

      try {
        await axios.post(`http://ml-service:3000/anomaly`, audioBuffer, {
          headers: {
            'Content-Type': 'application/octet-stream',
            'x-user-key': userKey,
          },
        });

        console.log('[ML]: Sent chunk');
      } catch (err) {
        console.error('[ML]: Error', err);
      }

      chunks.splice(0, chunks.length - 1); // очистка
    }
  });

  clientsAnom[userKey] = ffmpeg;
}

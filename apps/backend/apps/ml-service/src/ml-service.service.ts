import { Injectable, NotFoundException, StreamableFile } from '@nestjs/common';
import { YamnetService } from './yamnet.service';
import * as fs from 'fs';
import * as path from 'path';
import { HttpService } from '@nestjs/axios';
import { spawn } from 'child_process';

type AnomalySession = {
  stream: fs.WriteStream;
  filePath: string;
  lastDetectedAt: number;
  detectedCount: number;
  silenceCount: number;
};

@Injectable()
export class AnomalyService {
  constructor(
    private yamnetService: YamnetService,
    private readonly httpService: HttpService,
  ) {}

  private sessions: Record<string, AnomalySession> = {};

  private DETECT_THRESHOLD = 2;
  private SILENCE_THRESHOLD = 5;
  private END_TIMEOUT = 5000;

  async processAudio(buffer: Buffer, userKey: string) {
    const result = await this.yamnetService.classify(buffer);

    console.log('[ML] detected: ', result.detected);
    let session = this.sessions[userKey];

    if (!session) {
      session = {
        stream: null as any,
        filePath: '',
        lastDetectedAt: 0,
        detectedCount: 0,
        silenceCount: 0,
      };
      this.sessions[userKey] = session;
    }

    if (result.detected) {
      session.detectedCount++;
      session.silenceCount = 0;
      session.lastDetectedAt = Date.now();
    } else {
      session.silenceCount++;
      session.detectedCount = 0;
    }

    if (!session.stream && session.detectedCount >= this.DETECT_THRESHOLD) {
      const now = Date.now();
      const dir = '/anomalies';

      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const fileName = `${userKey}_${now}.pcm`;
      const filePath = path.join(dir, fileName);

      session.stream = fs.createWriteStream(filePath);
      session.filePath = filePath;

      console.log('[ML]: Anomaly.start', fileName);
    }

    if (session.stream) {
      session.stream.write(buffer);
    }

    const now = Date.now();

    const shouldStop =
      session.stream &&
      (session.silenceCount >= this.SILENCE_THRESHOLD ||
        now - session.lastDetectedAt > this.END_TIMEOUT);

    if (shouldStop) {
      console.log('[ML]: Anomaly.end');

      await new Promise((resolve) => session.stream.end(resolve));

      const outputPath = session.filePath.replace('.pcm', '.wav');

      await new Promise((resolve, reject) => {
        const ff = spawn('ffmpeg', [
          '-f',
          's16le',
          '-ar',
          '16000',
          '-i',
          session.filePath,
          outputPath,
        ]);

        ff.on('close', (code) => {
          if (code === 0) resolve(null);
          else reject(new Error('FFmpeg failed'));
        });

        ff.on('error', reject);
      });

      const publicPath = `/anomalies/${path.basename(outputPath)}`;
      await this.sendToDb(publicPath, userKey);

      delete this.sessions[userKey];
    }

    return {
      anomaly: !!session.stream,
      type: result.className,
      score: result.score,
    };
  }

  private async sendToDb(path: string, key: string) {
    try {
      await this.httpService.axiosRef.post(
        'http://db-service:3000/anomaly/create',
        {
          path,
          key,
        },
      );

      console.log('Sent anomaly to DB:', { path, key });
    } catch (error) {
      console.error('Error sending anomaly to DB:', error);
    }
  }

  async getAudio(url: string) {
    console.log('[ML] GetAudio.start: ', url);
    const dir = '/anomalies';
    const filePath = path.join(dir, `${url}`);

    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('File not found');
    }

    const file = fs.createReadStream(filePath);

    console.log('[ML] GetAudio.end');
    return new StreamableFile(file, {
      type: 'audio/wav',
      disposition: 'attachment; filename="audio.wav"',
    });
  }

  async delAudio(url: string) {
    console.log('[ML] GetAudio.start: ', url);
    const dir = '/anomalies';
    const filePath = path.join(dir, `${url}`);

    if (!fs.existsSync(filePath)) {
      return 'Success';
    }

    const res = fs.unlink(filePath, (err) => {
      if (err) {
        console.error('Error deleting file:', err);
        return;
      }
      console.log('File deleted successfully');
    });

    return 'Success';
  }
}

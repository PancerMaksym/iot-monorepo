import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
} from '@nestjs/websockets';
import { WebSocket } from 'ws';

@WebSocketGateway({
  path: '/ws',
})
export class WsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  constructor(
    private readonly jwtService: JwtService,
  ) {}

  private clients = new Map<number, WebSocket[]>();

  async handleConnection(
    @ConnectedSocket() client: WebSocket,
    req: Request,
  ) {
    try {
      console.log('[WS] connect.start');

      const url = new URL(
        req.url!,
        'http://localhost',
      );

      const token = url.searchParams.get('token');

      if (!token) {
        console.log('[WS] token missing');
        client.close();
        return;
      }

      const payload =
        await this.jwtService.verifyAsync<{
          id: number;
          login: string;
        }>(token);

      const sockets =
        this.clients.get(payload.id) || [];

      sockets.push(client);

      this.clients.set(payload.id, sockets);

      console.log(
        '[WS] connected:',
        payload.id,
      );

      client.send(
        JSON.stringify({
          type: 'connected',
          userId: payload.id,
        }),
      );
    } catch (error) {
      console.log(
        '[WS] connect.error:',
        error,
      );

      client.close();
    }
  }

  handleDisconnect(
    @ConnectedSocket() client: WebSocket,
  ) {
    for (const [userId, sockets] of this.clients) {
      const filtered = sockets.filter(
        (socket) => socket !== client,
      );

      if (filtered.length > 0) {
        this.clients.set(userId, filtered);
      } else {
        this.clients.delete(userId);
      }
    }

    console.log('[WS] disconnected');
  }

  emitToUser(
    userId: number,
    payload: unknown,
  ) {
    const sockets =
      this.clients.get(userId);

    if (!sockets?.length) return;

    const aliveSockets =
      sockets.filter(
        (socket) =>
          socket.readyState === socket.OPEN,
      );

    if (!aliveSockets.length) {
      this.clients.delete(userId);
      return;
    }

    const message =
      JSON.stringify(payload);

    aliveSockets.forEach((socket) => {
      socket.send(message);
    });

    this.clients.set(
      userId,
      aliveSockets,
    );
  }

  emitRefresh(userId: number) {
    this.emitToUser(userId, {
      type: 'refresh',
    });
  }
}
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { Request, Response } from 'express';

@Injectable()
export class AuthServiceService {
  constructor(private readonly httpService: HttpService) {}

  async proxy(req: Request, res: Response) {
    const authHeader = req.headers['authorization'];

    try {
      const url = `http://api-service:3000${req.url}`;

      const response = await this.httpService.axiosRef({
        method: req.method,
        url,
        data: req.body,
        headers: {
          Authorization: authHeader,
        },
        responseType: 'stream',
        validateStatus: () => true,
      });

      res.status(response.status);

      Object.entries(response.headers).forEach(([key, value]) => {
        if (value) res.setHeader(key, value);
      });

      response.data.pipe(res);

    } catch (err) {
      console.error('[AUTH]: proxy error:', err);
      res.status(500).send('Proxy error');
    }
  }
}
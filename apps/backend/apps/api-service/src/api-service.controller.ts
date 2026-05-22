import { All, Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { ApiServiceService } from './api-service.service';
import { HttpService } from '@nestjs/axios';
import { Response } from 'express';

@Controller()
export class ApiServiceController {
  constructor(
    private readonly apiServiceService: ApiServiceService,
    private readonly httpService: HttpService,
  ) {}

  @All(['/db', '/db/*path'])
  async proxyDb(@Req() req: Request, @Body() body: any) {
    try {
      const path = req.url.replace(/^\/db/, '') || '/';
      const authHeader = req.headers['authorization'];

      console.log('[API]: DB.start: ', req.method, path, authHeader);

      let result;
      if (req.method === 'POST') {
        result = await this.httpService.axiosRef.post(
          `http://db-service:3000${path}`,
          body,
          {
            headers: {
              Authorization: authHeader,
            },
          },
        );
      } else if(req.method === 'GET') {
        result = await this.httpService.axiosRef.get(
          `http://db-service:3000${path}`,
          {
            headers: {
              Authorization: authHeader,
            },
          },
        );
      }else{
        result = await this.httpService.axiosRef.delete(
          `http://db-service:3000${path}`,
          {
            headers: {
              Authorization: authHeader,
            },
          },
        );
      }

      console.log('[API]: DB.end: ', result.data);
      return result.data;
    } catch (error) {
      console.log('[API]: DB.error: ', error);
      throw new Error('DB error');
    }
  }
  
  @All(['/ml', '/ml/*path'])
  async proxyMl(@Req() req: Request, @Res() res: Response) {
    try {
      const path = req.url.replace(/^\/ml/, '') || '/';

      const response = await this.httpService.axiosRef.get(
        `http://ml-service:3000${path}`,
        {
          responseType: 'stream',
        },
      );

      res.setHeader('Content-Type', response.headers['content-type']);
      
      response.data.pipe(res);
    } catch (error) {
      console.log('[API]: ML.error: ', error);
      res.status(500).send('ML error');
    }
  }
}

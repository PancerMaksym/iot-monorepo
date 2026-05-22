import { All, Body, Controller, Req, Res } from '@nestjs/common';
import { AuthServiceService } from './auth-service.service';
import { Request, Response } from 'express';

@Controller()
export class AuthServiceController {
  constructor(private readonly authServiceService: AuthServiceService) {}

  @All('*')
  async getHello(@Req() req: Request, @Res() res: Response): Promise<any> {
    console.log("AUTH Controller:", req.method);
    return await this.authServiceService.proxy(req, res);
  }
}
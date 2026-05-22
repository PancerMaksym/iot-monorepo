import { Body, Controller, Delete, Get, Post, Query, Req } from '@nestjs/common';
import { DbServiceService } from './db-service.service';
import User from './dto/user.entity';

@Controller()
export class DbServiceController {
  constructor(private readonly dbServiceService: DbServiceService) {}

  @Get('')
  async getUserData(@Req() req: Request) {
    return await this.dbServiceService.getUserData(req);
  }

  @Post('register')
  async createUser(
    @Body('login') login: string,
    @Body('password') password: string,
  ) {
    return await this.dbServiceService.createUser(login, password);
  }

  @Post('login')
  async loginUser(
    @Body('login') login: string,
    @Body('password') password: string,
  ) {
    return await this.dbServiceService.login(login, password);
  }

  @Post('generate')
  async generateRsa(@Req() req: Request) {
    return await this.dbServiceService.generateRsa(req);
  }

  @Delete('delete')
  async deleteKey(@Req() req: Request, @Query('key') key: string) {
    return await this.dbServiceService.deleteKey(req, key);
  }

  @Post('connect')
  async connectDevice(@Body('key') key: string) {
    return await this.dbServiceService.connect(key);
  }

  @Post('stream/complete')
  async complateStream(@Body('path') path: string ) {
    const key = path.split('/')[1];
    return await this.dbServiceService.completeStream(key, path);
  }

  @Post('stream/start')
  async startStream(@Body('path') path: string ) {
    const key = path.split('/')[1];
    return await this.dbServiceService.addVideo(path, key);
  }
}

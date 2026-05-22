import { Injectable } from '@nestjs/common';

@Injectable()
export class ApiServiceService {
  async getHello(): Promise<string> {
    console.log('qw');
    const res = await fetch('http://db-service:3000');
    const data = await res.text();
    return data;
  }
}

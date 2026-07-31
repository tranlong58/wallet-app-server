import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  testHealth(): string {
    return 'Server works normally';
  }
}

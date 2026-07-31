import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const controllerName = context.getClass().name;

    const method = request.method;
    const url = request.originalUrl;

    const logger = new Logger(controllerName);

    logger.log(`Executing [${method}] ${url}`);

    return next.handle();
  }
}

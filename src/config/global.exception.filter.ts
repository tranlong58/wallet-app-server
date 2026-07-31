import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    if (exception instanceof BadRequestException) {
      return this.handleBadRequest(exception, host);
    }

    if (exception instanceof UnauthorizedException) {
      return this.handleUnauthorized(exception, host);
    }

    if (exception instanceof HttpException) {
      return this.handleHttpException(exception, host);
    }

    return this.handleInternalServerError(exception, host);
  }

  private handleBadRequest(
    exception: BadRequestException,
    host: ArgumentsHost,
  ): void {
    const { request, response } = this.getContext(host);

    this.logger.warn(
      `[${request.method}] ${request.originalUrl} - 400 BadRequestException`,
    );

    response.status(HttpStatus.BAD_REQUEST).json(exception.getResponse());
  }

  private handleUnauthorized(
    exception: UnauthorizedException,
    host: ArgumentsHost,
  ): void {
    const { request, response } = this.getContext(host);

    this.logger.warn(
      `[${request.method}] ${request.originalUrl} - 401 UnauthorizedException`,
    );

    response.status(HttpStatus.UNAUTHORIZED).json(exception.getResponse());
  }

  private handleHttpException(
    exception: HttpException,
    host: ArgumentsHost,
  ): void {
    const { request, response } = this.getContext(host);

    this.logger.warn(
      `[${request.method}] ${request.originalUrl} - ${exception.getStatus()} ${
        exception.constructor.name
      }`,
    );

    response.status(exception.getStatus()).json(exception.getResponse());
  }

  private handleInternalServerError(
    exception: unknown,
    host: ArgumentsHost,
  ): void {
    const { request, response } = this.getContext(host);

    const error =
      exception instanceof Error
        ? exception
        : new Error('Unknown internal server error');

    this.logger.error(
      `[${request.method}] ${request.originalUrl} - 500 InternalServerError`,
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: 500,
      message: 'Internal Server Error',
    });
  }

  private getContext(host: ArgumentsHost) {
    const ctx = host.switchToHttp();

    return {
      request: ctx.getRequest<Request>(),
      response: ctx.getResponse<Response>(),
    };
  }
}

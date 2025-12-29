import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & { id?: string }>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const responseBody =
      exception instanceof HttpException
        ? exception.getResponse()
        : { message: 'Internal server error' };

    const rawMessage =
      typeof responseBody === 'string'
        ? responseBody
        : (responseBody as { message?: string | string[] }).message ??
          'Unexpected error';

    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage;

    response.status(status).json({
      status: 'error',
      statusCode: status,
      message,
      data: null,
      meta: null,
      traceId: request.id,
    });
  }
}

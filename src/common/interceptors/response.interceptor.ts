import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface StructuredPayload<T> {
  data?: T;
  meta?: Record<string, unknown> | null;
  message?: string;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, unknown> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<unknown> {
    const http = context.switchToHttp();
    const response = http.getResponse();
    const request = http.getRequest<Request & { id?: string }>();

    return next.handle().pipe(
      map((payload: T | StructuredPayload<T>) => {
        const isStructured =
          typeof payload === 'object' &&
          payload !== null &&
          ('data' in payload || 'meta' in payload || 'message' in payload);

        const { data, meta, message } = isStructured
          ? (payload as StructuredPayload<T>)
          : { data: payload };

        return {
          status: 'success' as const,
          statusCode: response.statusCode,
          message: message ?? 'OK',
          data,
          meta: meta ?? null,
          traceId: request.id,
        };
      }),
    );
  }
}

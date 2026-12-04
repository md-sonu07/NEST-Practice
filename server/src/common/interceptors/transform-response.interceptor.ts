import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { map, type Observable } from 'rxjs';
import type {
  ApiResponse,
  PaginationMeta,
} from '../interfaces/api-response.interface.js';

interface PaginatedPayload<T> {
  items: T[];
  meta: PaginationMeta;
}

function isPaginatedPayload<T>(
  value: unknown,
): value is PaginatedPayload<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'items' in value &&
    'meta' in value &&
    Array.isArray((value as PaginatedPayload<T>).items)
  );
}

@Injectable()
export class TransformResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T | T[]>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T | T[]>> {
    const request = context.switchToHttp().getRequest<Request>();

    return next.handle().pipe(
      map((payload) => {
        const timestamp = new Date().toISOString();
        const path = request.url;

        if (isPaginatedPayload<T>(payload)) {
          return {
            success: true,
            data: payload.items,
            meta: payload.meta,
            timestamp,
            path,
          };
        }

        return {
          success: true,
          data: payload,
          timestamp,
          path,
        };
      }),
    );
  }
}

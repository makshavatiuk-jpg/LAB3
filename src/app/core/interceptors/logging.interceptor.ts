import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (request, next) => {
  const startedAt = Date.now();
  console.info(`[HTTP] ${request.method} ${request.url}`);

  return next(request).pipe(
    tap({
      next: () => console.info(`[HTTP] ${request.url} — ${Date.now() - startedAt} ms`),
      error: (error: HttpErrorResponse) =>
        console.error(`[HTTP] ${request.url} — помилка ${error.status} ${error.statusText}`, error),
    }),
  );
};

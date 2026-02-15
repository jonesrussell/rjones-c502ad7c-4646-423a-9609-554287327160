import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ErrorService } from './error.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const errorSvc = inject(ErrorService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) return throwError(() => err);
      const message = err.error?.message ?? err.message ?? 'An error occurred';
      errorSvc.showError(message);
      return throwError(() => err);
    })
  );
};

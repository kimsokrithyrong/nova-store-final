import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_BASE } from './api.config';
import { AuthService } from './auth.service';

/** Every request passes through here, so the token is added in one place only. */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!request.url.startsWith(API_BASE + '/') || !this.auth.isApiAccount()) {
      return next.handle(request);
    }
    if (request.headers.has('Authorization')) {
      return next.handle(request);
    }

    const requestWithToken = request.clone({
      setHeaders: { Authorization: 'Bearer ' + this.auth.getToken() },
    });

    return next.handle(requestWithToken).pipe(
      tap({
        error: (error: HttpErrorResponse) => {
          // 401 means the API no longer accepts this token.
          if (error.status === 401) {
            this.auth.logout();
          }
        },
      })
    );
  }
}

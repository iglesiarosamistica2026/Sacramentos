import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { AlertasService } from '../services/alertas.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(private alertas: AlertasService) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {

        if (error.status === 401 || error.status === 403) {
          return throwError(() => error);
        }

        if (error.status === 400) {
          const msg =
            this.getValidationMessages(error) ??
            this.getSimpleMessage(error, 'Solicitud inválida.');

          this.alertas.toast('warning', msg);
          return throwError(() => error);
        }

        if (error.status === 404) {
          this.alertas.toast(
            'warning',
            this.getSimpleMessage(error, 'Recurso no encontrado.')
          );
          return throwError(() => error);
        }

        if (error.status === 500) {
          this.alertas.toast(
            'error',
            this.getSimpleMessage(error, 'Error interno del servidor.')
          );
          return throwError(() => error);
        }

        this.alertas.toast(
          'error',
          this.getSimpleMessage(error, 'Ocurrió un error inesperado.')
        );

        return throwError(() => error);
      })
    );
  }

  private getValidationMessages(error: HttpErrorResponse): string | null {
    const payload: any = error.error;

    if (!payload || typeof payload !== 'object') return null;
    if (!Array.isArray(payload.errors) || payload.errors.length === 0) return null;

    const messages: string[] = [];

    payload.errors.forEach((e: any) => {
      if (Array.isArray(e.messages) && e.messages.length) {
        messages.push(e.messages[0]);
      }
    });

    return messages.length ? messages.join('\n') : null;
  }

  private getSimpleMessage(error: HttpErrorResponse, defaultMsg: string): string {
    const payload: any = error.error;

    if (payload && typeof payload === 'object' && payload.message) {
      return Array.isArray(payload.message)
        ? payload.message[0]
        : payload.message;
    }

    if (typeof payload === 'string') return payload;

    return defaultMsg;
  }
}

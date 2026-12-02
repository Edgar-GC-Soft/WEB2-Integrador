import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../servicios/auth.service';
import { AvisoService } from '../servicios/aviso.service';

// Convierte respuestas HTTP fallidas en el manejo común de errores.
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const avisos = inject(AvisoService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      // Cierra la sesión si vence el token durante una llamada a la API.
      if (err.status === 401 && !req.url.includes('/auth/')) {
        auth.logout();
        avisos.info('Tu sesión expiró. Inicia sesión de nuevo.');
      } else if (err.status === 0) {
        avisos.error('No se pudo conectar con el servidor.');
      }
      return throwError(() => err);
    })
  );
};

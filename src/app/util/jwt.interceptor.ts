import { HttpInterceptorFn } from '@angular/common/http';
import { API_URL } from './config';

// Añade el token guardado a las solicitudes que van al backend.
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('bf_token');
  if (token && req.url.startsWith(API_URL)) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(req);
};

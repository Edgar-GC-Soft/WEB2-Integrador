import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../servicios/auth.service';

// Solo administradores
// Comprueba el rol requerido antes de permitir el acceso
export const roleGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.asegurarPerfil().pipe(map(() => (auth.esAdmin() ? true : router.createUrlTree(['/sin-acceso']))));
};

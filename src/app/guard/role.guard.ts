import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../servicios/auth.service';

// Abre /sin-acceso (sin-acceso.component.ts) si la cuenta no es de administrador.
export const roleGuard: CanActivateFn = () => {
  // Consulta la sesión y el perfil en auth.service.ts.
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.asegurarPerfil().pipe(map(() => (auth.esAdmin() ? true : router.createUrlTree(['/sin-acceso']))));
};

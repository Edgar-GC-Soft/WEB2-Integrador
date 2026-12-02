import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../servicios/auth.service';
import { AvisoService } from '../servicios/aviso.service';

// Abre /planes (planes.component.ts) si la cuenta no tiene acceso de suscriptor.
export const suscriptorGuard: CanActivateFn = () => {
  // Consulta la sesión y el perfil en auth.service.ts.
  const auth = inject(AuthService);
  const router = inject(Router);
  const avisos = inject(AvisoService);
  return auth.asegurarPerfil().pipe(
    map(() => {
      if (auth.esSuscriptor()) return true;
      avisos.info('Esta función es exclusiva de suscriptores.');
      return router.createUrlTree(['/planes']);
    })
  );
};

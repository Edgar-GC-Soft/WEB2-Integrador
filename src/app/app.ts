import { Component, inject } from '@angular/core';
import { Location } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from './servicios/auth.service';
import { NavBarComponent } from './componentes/nav-bar/nav-bar.component';
import { PieComponent } from './componentes/pie/pie.component';
import { AvisosComponent } from './componentes/avisos/avisos.component';

const RUTAS_SIN_NAV = ['/login', '/registro'];
// Oculta la barra en las pantallas de acceso.
const conNav = (url: string) => !RUTAS_SIN_NAV.includes(url.split(/[?#]/)[0]);

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavBarComponent, PieComponent, AvisosComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private router = inject(Router);

  // Actualiza la barra cuando termina una navegación.
  readonly mostrarNav = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => conNav(e.urlAfterRedirects))
    ),
    { initialValue: conNav(inject(Location).path()) }
  );

  // Recupera el perfil al abrir la app si ya hay sesión.
  constructor() {
    const auth = inject(AuthService);
    if (auth.estaLogueado()) auth.cargarPerfil().subscribe({ error: () => {} });
  }
}

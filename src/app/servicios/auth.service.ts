import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, map, of, switchMap, tap } from 'rxjs';
import { API_URL } from '../util/config';
import { Perfil, PlanUsuario, Usuario } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  usuario = signal<Usuario | null>(null);
  plan = signal<PlanUsuario | null>(null);
  esAdmin = computed(() => this.usuario()?.rol === 'administrador');
  esSuscriptor = computed(() => !!this.plan()?.esSuscriptor);

  // Comprueba que haya un token vigente.
  estaLogueado(): boolean {
    const token = localStorage.getItem('bf_token');
    if (!token) return false;
    try {
      const datos = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return !datos.exp || datos.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  // Envía el formulario para crear la cuenta.
  // Envía POST /api/auth/registro a auth.routes.js.
  registrar(datos: { nombre: string; correo: string; contrasena: string; aceptaPrivacidad: boolean; mayorEdad: boolean }) {
    return this.http.post<{ mensaje: string }>(`${API_URL}/auth/registro`, datos);
  }

  // Pide el token con POST /api/auth/login en auth.routes.js.
  login(correo: string, contrasena: string): Observable<Perfil> {
    return this.http.post<{ token: string }>(`${API_URL}/auth/login`, { correo, contrasena }).pipe(
      // Guarda el token y luego llama a cargarPerfil() en este mismo archivo.
      tap((r) => localStorage.setItem('bf_token', r.token)),
      switchMap(() => this.cargarPerfil())
    );
  }

  // Actualiza los datos de la cuenta y su plan.
  // Envía GET /api/usuarios/perfil a usuarios.routes.js.
  cargarPerfil(): Observable<Perfil> {
    return this.http.get<Perfil>(`${API_URL}/usuarios/perfil`).pipe(
      tap((p) => {
        this.usuario.set(p.usuario);
        this.plan.set(p.plan);
      })
    );
  }

  // Carga el perfil si las rutas protegidas aún lo necesitan.
  asegurarPerfil(): Observable<boolean> {
    if (this.usuario()) return of(true);
    return this.cargarPerfil().pipe(map(() => true), catchError(() => of(false)));
  }

  // Solicita al servidor que envíe instrucciones de recuperación.
  // Envía POST /api/auth/recuperar a auth.routes.js.
  recuperar(correo: string) {
    return this.http.post<{ mensaje: string }>(`${API_URL}/auth/recuperar`, { correo });
  }

  // Envía la nueva contraseña con el token recibido.
  // Envía POST /api/auth/restablecer a auth.routes.js.
  restablecer(token: string, contrasena: string) {
    return this.http.post<{ mensaje: string }>(`${API_URL}/auth/restablecer`, { token, contrasena });
  }

  // Cierra la sesión y limpia la información guardada.
  logout() {
    localStorage.removeItem('bf_token');
    this.usuario.set(null);
    this.plan.set(null);
    // Abre /login (login.component.ts).
    this.router.navigate(['/login']);
  }
}

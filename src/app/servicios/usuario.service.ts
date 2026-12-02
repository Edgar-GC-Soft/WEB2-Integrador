import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../util/config';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private http = inject(HttpClient);

  // Guarda el nombre nuevo en el perfil.
  // Envía PUT /api/usuarios/perfil a usuarios.routes.js.
  actualizarNombre(nombre: string) { return this.http.put<{ mensaje: string }>(`${API_URL}/usuarios/perfil`, { nombre }); }
  // Envía la contraseña actual y la nueva al servidor.
  // Envía PUT /api/usuarios/contrasena a usuarios.routes.js.
  cambiarContrasena(actual: string, nueva: string) { return this.http.put<{ mensaje: string }>(`${API_URL}/usuarios/contrasena`, { actual, nueva }); }
  // Pide dar de baja la cuenta usando la contraseña.
  // Envía DELETE /api/usuarios/cuenta a usuarios.routes.js.
  eliminarCuenta(contrasena: string) { return this.http.delete<{ mensaje: string }>(`${API_URL}/usuarios/cuenta`, { body: { contrasena } }); }
}

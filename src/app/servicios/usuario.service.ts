import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../util/config';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private http = inject(HttpClient);

  // Envía el nombre nuevo para guardarlo en el perfil
  actualizarNombre(nombre: string) { return this.http.put<{ mensaje: string }>(`${API_URL}/usuarios/perfil`, { nombre }); }
  // Valida y envía la nueva contraseña
  cambiarContrasena(actual: string, nueva: string) { return this.http.put<{ mensaje: string }>(`${API_URL}/usuarios/contrasena`, { actual, nueva }); }
  // Confirma y solicita la eliminación de la cuenta
  eliminarCuenta(contrasena: string) { return this.http.delete<{ mensaje: string }>(`${API_URL}/usuarios/cuenta`, { body: { contrasena } }); }
}

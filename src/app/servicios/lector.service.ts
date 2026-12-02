import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../util/config';
import { Fragmento, PreferenciasLector } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class LectorService {
  private http = inject(HttpClient);

  // Pide una parte del libro al servidor.
  // Envía GET /api/lector/:id/fragmento/:n a lector.routes.js.
  fragmento(id: number, n: number) { return this.http.get<Fragmento>(`${API_URL}/lector/${id}/fragmento/${n}`); }
  // Avisa al servidor que el usuario abrió el libro.
  // Envía POST /api/lector/:id/lectura a lector.routes.js.
  registrarLectura(id: number) { return this.http.post(`${API_URL}/lector/${id}/lectura`, {}); }
  // Obtiene el último punto guardado de lectura.
  // Envía GET /api/lector/:id/punto a lector.routes.js.
  punto(id: number) { return this.http.get<{ punto: number }>(`${API_URL}/lector/${id}/punto`); }
  // Guarda la posición actual en el servidor.
  // Envía PUT /api/lector/:id/punto a lector.routes.js.
  guardarPunto(id: number, punto: number) { return this.http.put(`${API_URL}/lector/${id}/punto`, { punto }); }
  // Carga las preferencias personales de lectura.
  // Envía GET /api/lector/preferencias a lector.routes.js.
  preferencias() { return this.http.get<PreferenciasLector>(`${API_URL}/lector/preferencias`); }
  // Envía los ajustes personales de lectura.
  // Envía PUT /api/lector/preferencias a lector.routes.js.
  guardarPreferencias(p: PreferenciasLector) { return this.http.put<PreferenciasLector>(`${API_URL}/lector/preferencias`, p); }
}

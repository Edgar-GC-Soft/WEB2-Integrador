import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../util/config';
import { Fragmento, PreferenciasLector } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class LectorService {
  private http = inject(HttpClient);

  // Pide el fragmento solicitado para mostrarlo en el lector
  fragmento(id: number, n: number) { return this.http.get<Fragmento>(`${API_URL}/lector/${id}/fragmento/${n}`); }
  // Envía el progreso visto por el usuario
  registrarLectura(id: number) { return this.http.post(`${API_URL}/lector/${id}/lectura`, {}); }
  // Obtiene el último punto guardado de lectura
  punto(id: number) { return this.http.get<{ punto: number }>(`${API_URL}/lector/${id}/punto`); }
  // Guarda la posición actual en el servidor
  guardarPunto(id: number, punto: number) { return this.http.put(`${API_URL}/lector/${id}/punto`, { punto }); }
  // Carga las preferencias personales de lectura
  preferencias() { return this.http.get<PreferenciasLector>(`${API_URL}/lector/preferencias`); }
  // Envía los ajustes personales de lectura
  guardarPreferencias(p: PreferenciasLector) { return this.http.put<PreferenciasLector>(`${API_URL}/lector/preferencias`, p); }
}

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../util/config';
import { Libro, PaginaLibros, Recomendaciones } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class LibrosService {
  private http = inject(HttpClient);

  // Busca los libros que coinciden con los filtros elegidos.
  // Envía GET /api/libros a libros.routes.js.
  listar(filtros: { buscar?: string; categoria?: string; idioma?: string; pagina?: number }) {
    let params = new HttpParams();
    Object.entries(filtros).forEach(([k, v]) => { if (v) params = params.set(k, String(v)); });
    return this.http.get<PaginaLibros>(`${API_URL}/libros`, { params });
  }
  // Obtiene las categorías disponibles para filtrar.
  // Envía GET /api/libros/categorias a libros.routes.js.
  categorias() { return this.http.get<string[]>(`${API_URL}/libros/categorias`); }
  // Solicita la información detallada de un libro.
  // Envía GET /api/libros/:id a libros.routes.js.
  obtener(id: number) { return this.http.get<Libro>(`${API_URL}/libros/${id}`); }
  // Pide al servidor una selección recomendada.
  // Envía GET /api/recomendaciones a recomendaciones.routes.js.
  recomendaciones() { return this.http.get<Recomendaciones>(`${API_URL}/recomendaciones`); }
}

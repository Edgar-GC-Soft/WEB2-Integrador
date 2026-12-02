import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../util/config';
import { Coleccion, ColeccionDetalle, ItemHistorial, Libro } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class BibliotecaService {
  private http = inject(HttpClient);
  private base = `${API_URL}/biblioteca`;

  // Pide al servidor los favoritos de la cuenta.
  // Envía GET /api/biblioteca/favoritos a biblioteca.routes.js.
  favoritos() { return this.http.get<Libro[]>(`${this.base}/favoritos`); }
  // Marca un libro como favorito en el servidor.
  // Envía POST /api/biblioteca/favoritos/:idLibro a biblioteca.routes.js.
  agregarFavorito(idLibro: number) { return this.http.post(`${this.base}/favoritos/${idLibro}`, {}); }
  // Quita un libro de la lista de favoritos.
  // Envía DELETE /api/biblioteca/favoritos/:idLibro a biblioteca.routes.js.
  quitarFavorito(idLibro: number) { return this.http.delete(`${this.base}/favoritos/${idLibro}`); }

  // Obtiene las colecciones guardadas del usuario.
  // Envía GET /api/biblioteca/colecciones a biblioteca.routes.js.
  colecciones() { return this.http.get<Coleccion[]>(`${this.base}/colecciones`); }
  // Envía los datos para crear una colección nueva.
  // Envía POST /api/biblioteca/colecciones a biblioteca.routes.js.
  crearColeccion(nombre: string) { return this.http.post<Coleccion>(`${this.base}/colecciones`, { nombre }); }
  // Pide una colección específica con sus libros.
  // Envía GET /api/biblioteca/colecciones/:id a biblioteca.routes.js.
  obtenerColeccion(id: number) { return this.http.get<ColeccionDetalle>(`${this.base}/colecciones/${id}`); }
  // Actualiza el nombre de una colección existente.
  // Envía PUT /api/biblioteca/colecciones/:id a biblioteca.routes.js.
  renombrarColeccion(id: number, nombre: string) { return this.http.put(`${this.base}/colecciones/${id}`, { nombre }); }
  // Pide borrar la colección de la biblioteca.
  // Envía DELETE /api/biblioteca/colecciones/:id a biblioteca.routes.js.
  eliminarColeccion(id: number) { return this.http.delete(`${this.base}/colecciones/${id}`); }
  // Añade un libro a la colección elegida.
  // Envía POST /api/biblioteca/colecciones/:id/libros/:idLibro a biblioteca.routes.js.
  agregarLibro(idColeccion: number, idLibro: number) { return this.http.post(`${this.base}/colecciones/${idColeccion}/libros/${idLibro}`, {}); }
  // Retira un libro de una colección.
  // Envía DELETE /api/biblioteca/colecciones/:id/libros/:idLibro a biblioteca.routes.js.
  quitarLibro(idColeccion: number, idLibro: number) { return this.http.delete(`${this.base}/colecciones/${idColeccion}/libros/${idLibro}`); }

  // Obtiene el historial de lectura del usuario.
  // Envía GET /api/biblioteca/historial a biblioteca.routes.js.
  historial() { return this.http.get<ItemHistorial[]>(`${this.base}/historial`); }
}

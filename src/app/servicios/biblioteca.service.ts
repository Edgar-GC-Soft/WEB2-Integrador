import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../util/config';
import { Coleccion, ColeccionDetalle, ItemHistorial, Libro } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class BibliotecaService {
  private http = inject(HttpClient);
  private base = `${API_URL}/biblioteca`;

  // Pide al usuario su lista de libros favoritos
  favoritos() { return this.http.get<Libro[]>(`${this.base}/favoritos`); }
  // Marca un libro como favorito en el servidor
  agregarFavorito(idLibro: number) { return this.http.post(`${this.base}/favoritos/${idLibro}`, {}); }
  // Quita un libro de la lista de favoritos
  quitarFavorito(idLibro: number) { return this.http.delete(`${this.base}/favoritos/${idLibro}`); }

  // Obtiene las colecciones guardadas del usuario
  colecciones() { return this.http.get<Coleccion[]>(`${this.base}/colecciones`); }
  // Envía los datos para crear una colección nueva
  crearColeccion(nombre: string) { return this.http.post<Coleccion>(`${this.base}/colecciones`, { nombre }); }
  // Pide una colección específica con sus libros
  obtenerColeccion(id: number) { return this.http.get<ColeccionDetalle>(`${this.base}/colecciones/${id}`); }
  // Actualiza el nombre de una colección existente
  renombrarColeccion(id: number, nombre: string) { return this.http.put(`${this.base}/colecciones/${id}`, { nombre }); }
  // Solicita borrar una colección y sus libros asociados
  eliminarColeccion(id: number) { return this.http.delete(`${this.base}/colecciones/${id}`); }
  // Añade un libro a la colección elegida
  agregarLibro(idColeccion: number, idLibro: number) { return this.http.post(`${this.base}/colecciones/${idColeccion}/libros/${idLibro}`, {}); }
  // Retira un libro de una colección
  quitarLibro(idColeccion: number, idLibro: number) { return this.http.delete(`${this.base}/colecciones/${idColeccion}/libros/${idLibro}`); }

  // Obtiene el historial de lectura del usuario
  historial() { return this.http.get<ItemHistorial[]>(`${this.base}/historial`); }
}

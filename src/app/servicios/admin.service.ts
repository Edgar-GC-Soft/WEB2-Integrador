import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../util/config';
import { CandidatoImportacion, PaginaLibros, VistaPreviaImportacion } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);

  // Busca libros importables que coincidan con el texto indicado
  buscar(datos: { consulta: string; idioma: string; limite: number }) {
    return this.http.post<CandidatoImportacion[]>(`${API_URL}/admin/buscar`, datos);
  }
  // Pide el texto del libro elegido antes de importarlo
  previsualizar(datos: { iaId: string; offset: number }) {
    return this.http.post<VistaPreviaImportacion>(`${API_URL}/admin/previsualizar`, datos);
  }
  // Envía al servidor los datos del libro para importarlo
  importar(datos: { consulta: string; idioma: string; olKey: string; iaId: string; inicioBytes: number; categoria: string }) {
    return this.http.post<{ mensaje: string }>(`${API_URL}/admin/importar`, datos);
  }
  // Pide la página de libros que administra el usuario
  listar(pagina: number, buscar: string) {
    let params = new HttpParams().set('pagina', pagina);
    if (buscar) params = params.set('buscar', buscar);
    return this.http.get<PaginaLibros>(`${API_URL}/admin/libros`, { params });
  }
  // Activa o desactiva el libro elegido
  cambiarEstado(id: number, activo: boolean) {
    return this.http.put<{ mensaje: string }>(`${API_URL}/admin/libros/${id}/estado`, { activo });
  }
  // Borra el libro elegido del catálogo
  eliminar(id: number) {
    return this.http.delete<{ mensaje: string }>(`${API_URL}/admin/libros/${id}`);
  }
}

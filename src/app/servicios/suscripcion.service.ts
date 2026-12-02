import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../util/config';
import { InfoPlanes, PlanUsuario } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class SuscripcionService {
  private http = inject(HttpClient);

  // Obtiene los planes de suscripción disponibles
  planes() { return this.http.get<InfoPlanes>(`${API_URL}/suscripciones/planes`); }
  // Crea una orden para pagar un plan seleccionado
  crearOrden() { return this.http.post<{ id: string; total: number; urlPago: string }>(`${API_URL}/suscripciones/orden`, {}); }
  // Confirma el pago realizado por el usuario
  capturarOrden(orderId: string) { return this.http.post<PlanUsuario>(`${API_URL}/suscripciones/capturar/${encodeURIComponent(orderId)}`, {}); }
  // Retoma el proceso de un pago que quedó pendiente
  reanudarPagoPendiente() {
    return this.http.post<{ plan?: PlanUsuario; urlPago?: string }>(`${API_URL}/suscripciones/reanudar-pendiente`, {});
  }
}

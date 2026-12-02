import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../util/config';
import { InfoPlanes, PlanUsuario } from '../modelos/modelos';

@Injectable({ providedIn: 'root' })
export class SuscripcionService {
  private http = inject(HttpClient);

  // Pide los planes disponibles.
  // Envía GET /api/suscripciones/planes a suscripciones.routes.js.
  planes() { return this.http.get<InfoPlanes>(`${API_URL}/suscripciones/planes`); }
  // Solicita una orden y el enlace para pagar en PayPal.
  // Envía POST /api/suscripciones/orden a suscripciones.routes.js.
  crearOrden() { return this.http.post<{ id: string; total: number; urlPago: string }>(`${API_URL}/suscripciones/orden`, {}); }
  // Pide al servidor confirmar el cobro de la orden.
  // Envía POST /api/suscripciones/capturar/:orderId a suscripciones.routes.js.
  capturarOrden(orderId: string) { return this.http.post<PlanUsuario>(`${API_URL}/suscripciones/capturar/${encodeURIComponent(orderId)}`, {}); }
  // Retoma el proceso de un pago que quedó pendiente.
  // Envía POST /api/suscripciones/reanudar-pendiente a suscripciones.routes.js.
  reanudarPagoPendiente() {
    return this.http.post<{ plan?: PlanUsuario; urlPago?: string }>(`${API_URL}/suscripciones/reanudar-pendiente`, {});
  }
}

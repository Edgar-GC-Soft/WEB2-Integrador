import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../servicios/auth.service';
import { AvisoService } from '../../servicios/aviso.service';
import { SuscripcionService } from '../../servicios/suscripcion.service';
import { InfoPlanes } from '../../modelos/modelos';
import { mensajeError } from '../../util/errores';
import { PagoPaypalComponent } from '../pago-paypal/pago-paypal.component';

@Component({
  selector: 'app-planes',
  standalone: true,
  imports: [RouterLink, DatePipe, PagoPaypalComponent],
  templateUrl: './planes.component.html',
  styleUrl: './planes.component.css'
})
export class PlanesComponent implements OnInit {
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private suscripcion = inject(SuscripcionService);
  private avisos = inject(AvisoService);

  info = signal<InfoPlanes | null>(null);
  procesando = signal(false);
  actualizando = signal(false);
  errorPago = signal('');

  // Carga los planes y avisa si el usuario canceló el pago.
  // Llama a planes() en suscripcion.service.ts.
  ngOnInit() {
    if (this.route.snapshot.queryParamMap.get('paypal') === 'cancel') {
      this.errorPago.set('Cancelaste el pago. No se realizó ningún cobro.');
    }
    this.suscripcion.planes().subscribe({
      next: (i) => this.info.set(i),
      error: (e) => this.errorPago.set(mensajeError(e))
    });
  }

  // Crea la orden de pago y abre PayPal para aprobarla.
  // Llama a crearOrden() en suscripcion.service.ts.
  iniciarPago() {
    this.procesando.set(true);
    this.errorPago.set('');
    this.suscripcion.crearOrden().subscribe({
      next: (orden) => window.location.assign(orden.urlPago),
      error: (e) => { this.procesando.set(false); this.errorPago.set(mensajeError(e)); }
    });
  }

  // Retoma el pago pendiente o actualiza el plan si ya se confirmó.
  // Llama a reanudarPagoPendiente() en suscripcion.service.ts.
  actualizarEstado() {
    this.actualizando.set(true);
    this.suscripcion.reanudarPagoPendiente().subscribe({
      next: (resultado) => {
        this.actualizando.set(false);
        if (resultado.urlPago) {
          window.location.assign(resultado.urlPago);
          return;
        }
        if (resultado.plan) {
          this.auth.plan.set(resultado.plan);
          if (resultado.plan.esSuscriptor) this.avisos.exito('¡Pago confirmado! Tu acceso está activo.');
          else this.avisos.info('PayPal todavía no confirma el pago.');
        }
      },
      error: (e) => {
        this.actualizando.set(false);
        this.avisos.error(mensajeError(e));
      }
    });
  }
}

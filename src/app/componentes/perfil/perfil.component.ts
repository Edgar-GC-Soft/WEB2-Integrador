import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../servicios/auth.service';
import { AvisoService } from '../../servicios/aviso.service';
import { UsuarioService } from '../../servicios/usuario.service';
import { mensajeError } from '../../util/errores';
import { MSG_CONTRASENA, esContrasenaValida } from '../../util/validadores';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css'
})
export class PerfilComponent {
  auth = inject(AuthService);
  private usuarioService = inject(UsuarioService);
  private avisos = inject(AvisoService);

  nombre = this.auth.usuario()?.nombre || '';
  contrasenaActual = '';
  contrasenaNueva = '';
  contrasenaEliminar = '';
  errorContrasena = signal('');
  errorEliminar = signal('');
  eliminando = signal(false);

  textoPlan = computed(() => {
    const p = this.auth.plan();
    if (!p) return '';
    if (this.auth.esAdmin()) return 'Acceso completo como administrador (sin costo)';
    switch (p.estado) {
      case 'activa': return 'Acceso mensual activo';
      case 'pago_fallido': return 'Plan gratuito (el último pago falló)';
      case 'pendiente': return 'Pago pendiente de confirmación';
      case 'expirada': return 'Plan gratuito (tu acceso venció)';
      default: return 'Plan gratuito';
    }
  });

  // Envía el nombre nuevo para actualizar el perfil.
  // Usa usuario.service.ts y auth.service.ts.
  guardarNombre() {
    if (this.nombre.trim().length < 2) { this.avisos.info('Escribe un nombre válido.'); return; }
    this.usuarioService.actualizarNombre(this.nombre.trim()).subscribe({
      next: () => { this.avisos.exito('Perfil actualizado'); this.auth.cargarPerfil().subscribe({ error: () => {} }); },
      error: (e) => this.avisos.error(mensajeError(e))
    });
  }

  // Valida y envía la nueva contraseña.
  // Llama a cambiarContrasena() en usuario.service.ts.
  cambiarContrasena() {
    this.errorContrasena.set('');
    if (!this.contrasenaActual) { this.errorContrasena.set('Escribe tu contraseña actual.'); return; }
    if (!esContrasenaValida(this.contrasenaNueva)) { this.errorContrasena.set(MSG_CONTRASENA); return; }
    this.usuarioService.cambiarContrasena(this.contrasenaActual, this.contrasenaNueva).subscribe({
      next: () => { this.contrasenaActual = ''; this.contrasenaNueva = ''; this.avisos.exito('Contraseña actualizada'); },
      error: (e) => this.errorContrasena.set(mensajeError(e))
    });
  }

  // Confirma y solicita la eliminación de la cuenta.
  // Usa usuario.service.ts y auth.service.ts.
  eliminarCuenta() {
    this.errorEliminar.set('');
    if (!this.contrasenaEliminar) { this.errorEliminar.set('Escribe tu contraseña para confirmar.'); return; }
    if (!confirm('¿Seguro que quieres eliminar tu cuenta? Esta acción no se puede deshacer.')) return;
    this.eliminando.set(true);
    this.usuarioService.eliminarCuenta(this.contrasenaEliminar).subscribe({
      next: (r) => { this.avisos.exito(r.mensaje); this.auth.logout(); },
      error: (e) => { this.eliminando.set(false); this.errorEliminar.set(mensajeError(e)); }
    });
  }
}

import { Injectable, signal } from '@angular/core';

export interface Aviso { id: number; tipo: 'exito' | 'error' | 'info'; texto: string; }

@Injectable({ providedIn: 'root' })
export class AvisoService {
  avisos = signal<Aviso[]>([]);
  private contador = 0;

  // Muestra una confirmación visual breve
  exito(texto: string) { this.mostrar('exito', texto); }
  // Muestra una alerta visual para informar del fallo
  error(texto: string) { this.mostrar('error', texto); }
  // Muestra una notificación informativa breve
  info(texto: string) { this.mostrar('info', texto); }

  // Centraliza la creación y presentación de avisos
  private mostrar(tipo: Aviso['tipo'], texto: string) {
    const id = ++this.contador;
    this.avisos.update((lista) => [...lista, { id, tipo, texto }]);
    setTimeout(() => this.avisos.update((lista) => lista.filter((a) => a.id !== id)), 4500);
  }
}

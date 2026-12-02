import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../servicios/admin.service';
import { AvisoService } from '../../servicios/aviso.service';
import { CandidatoImportacion, Libro, ParrafoVistaPrevia } from '../../modelos/modelos';
import { mensajeError } from '../../util/errores';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  private admin = inject(AdminService);
  private avisos = inject(AvisoService);

  consulta = '';
  idioma = 'es';
  limite = 20;
  categoria = '';
  importando = signal(false);
  buscando = signal(false);
  busquedaRealizada = signal(false);
  candidatos = signal<CandidatoImportacion[]>([]);
  private consultaResultados = '';
  private idiomaResultados = 'es';
  vistaPrevia = signal<CandidatoImportacion | null>(null);
  parrafosVistaPrevia = signal<ParrafoVistaPrevia[]>([]);
  cargandoVistaPrevia = signal(false);
  errorVistaPrevia = signal('');
  siguienteOffsetVistaPrevia = signal<number | null>(null);
  numeroMuestraVistaPrevia = signal(1);
  offsetVistaPrevia = signal(0);
  inicioLibroBytes = signal(0);
  inicioManual = signal(false);
  private historialOffsetsVistaPrevia: number[] = [];

  buscar = '';
  libros = signal<Libro[]>([]);
  total = signal(0);
  pagina = signal(1);
  totalPaginas = signal(1);
  cargando = signal(false);
  eliminando = signal<number | null>(null);

  // Arranca el componente al entrar y prepara los datos iniciales.
  ngOnInit() { this.cargar(1); }

  // Busca libros que se puedan importar al catálogo.
  // Llama a buscar() en admin.service.ts.
  buscarLibros() {
    if (this.consulta.trim().length < 2) { this.avisos.info('Escribe qué quieres buscar (título, autor o tema).'); return; }
    this.consultaResultados = this.consulta.trim();
    this.idiomaResultados = this.idioma;
    this.busquedaRealizada.set(false);
    this.candidatos.set([]);
    this.buscando.set(true);
    this.admin.buscar({ consulta: this.consultaResultados, idioma: this.idiomaResultados, limite: this.limite }).subscribe({
      next: (resultados) => {
        this.candidatos.set(resultados);
        this.busquedaRealizada.set(true);
        this.buscando.set(false);
      },
      error: (e) => { this.busquedaRealizada.set(false); this.buscando.set(false); this.avisos.error(mensajeError(e)); }
    });
  }

  // Abre la vista previa del libro seleccionado.
  abrirVistaPrevia(candidato: CandidatoImportacion) {
    if (this.cargandoVistaPrevia() || this.importando()) return;
    this.vistaPrevia.set(candidato);
    this.historialOffsetsVistaPrevia = [];
    this.siguienteOffsetVistaPrevia.set(null);
    this.numeroMuestraVistaPrevia.set(1);
    this.offsetVistaPrevia.set(0);
    this.inicioLibroBytes.set(0);
    this.inicioManual.set(false);
    this.cargarVistaPrevia(candidato, 0, 1);
  }

  // Retrocede a la página anterior de la vista previa.
  anteriorVistaPrevia() {
    const candidato = this.vistaPrevia();
    const offset = this.historialOffsetsVistaPrevia[this.historialOffsetsVistaPrevia.length - 1];
    if (!candidato || offset === undefined || this.cargandoVistaPrevia()) return;
    this.cargarVistaPrevia(candidato, offset, Math.max(this.numeroMuestraVistaPrevia() - 1, 1), 'anterior');
  }

  // Avanza a la página siguiente de la vista previa.
  siguienteVistaPrevia() {
    const candidato = this.vistaPrevia();
    const offset = this.siguienteOffsetVistaPrevia();
    if (!candidato || offset === null || this.cargandoVistaPrevia()) return;
    this.cargarVistaPrevia(candidato, offset, this.numeroMuestraVistaPrevia() + 1, 'siguiente');
  }

  // Indica si se puede retroceder en la vista previa.
  hayAnteriorVistaPrevia() { return this.historialOffsetsVistaPrevia.length > 0; }

  // Pide al servidor el texto de la página de vista previa.
  // Llama a previsualizar() en admin.service.ts.
  private cargarVistaPrevia(candidato: CandidatoImportacion, offset: number, numero: number, direccion?: 'anterior' | 'siguiente') {
    this.parrafosVistaPrevia.set([]);
    this.errorVistaPrevia.set('');
    this.cargandoVistaPrevia.set(true);
    this.admin.previsualizar({
      iaId: candidato.iaId,
      offset
    }).subscribe({
      next: (vista) => {
        if (direccion === 'siguiente') this.historialOffsetsVistaPrevia.push(this.offsetVistaPrevia());
        if (direccion === 'anterior') this.historialOffsetsVistaPrevia.pop();
        this.parrafosVistaPrevia.set(vista.parrafos);
        this.siguienteOffsetVistaPrevia.set(vista.siguienteOffset);
        this.offsetVistaPrevia.set(vista.offset);
        this.numeroMuestraVistaPrevia.set(numero);
        this.cargandoVistaPrevia.set(false);
      },
      error: (e) => {
        this.errorVistaPrevia.set(mensajeError(e));
        this.cargandoVistaPrevia.set(false);
      }
    });
  }

  // Cierra el panel de vista previa.
  cerrarVistaPrevia() { this.vistaPrevia.set(null); }

  // Marca el párrafo elegido como inicio del libro.
  establecerInicio(offset: number) {
    if (this.cargandoVistaPrevia() || !this.parrafosVistaPrevia().length) return;
    this.inicioLibroBytes.set(offset);
    this.inicioManual.set(true);
  }

  // Importa el candidato elegido desde el panel administrativo.
  // Llama a importar() en admin.service.ts.
  importarCandidato(candidato: CandidatoImportacion) {
    if (this.cargandoVistaPrevia() || this.errorVistaPrevia() || !this.parrafosVistaPrevia().length) return;
    this.importando.set(true);
    this.admin.importar({
      consulta: this.consultaResultados,
      idioma: this.idiomaResultados,
      olKey: candidato.olKey,
      iaId: candidato.iaId,
      inicioBytes: this.inicioLibroBytes(),
      categoria: this.categoria.trim()
    }).subscribe({
      next: () => {
        this.importando.set(false);
        this.vistaPrevia.set(null);
        this.candidatos.update((lista) => lista.filter((libro) => libro.olKey !== candidato.olKey));
        this.avisos.exito('Libro importado como inactivo. Revísalo y actívalo cuando corresponda.');
        this.cargar(1);
      },
      error: (e) => { this.importando.set(false); this.avisos.error(mensajeError(e)); }
    });
  }

  // Carga la página indicada de libros administrados.
  // Llama a listar() en admin.service.ts.
  cargar(pagina: number) {
    this.cargando.set(true);
    this.admin.listar(pagina, this.buscar.trim()).subscribe({
      next: (r) => {
        this.libros.set(r.libros);
        this.total.set(r.total);
        this.pagina.set(r.pagina);
        this.totalPaginas.set(r.totalPaginas);
        this.cargando.set(false);
      },
      error: (e) => { this.cargando.set(false); this.avisos.error(mensajeError(e)); }
    });
  }

  // Activa o desactiva el libro elegido.
  // Llama a cambiarEstado() en admin.service.ts.
  cambiarEstado(libro: Libro) {
    const activo = !libro.activo;
    this.admin.cambiarEstado(libro.id, activo).subscribe({
      next: () => this.libros.update((lista) => lista.map((l) => (l.id === libro.id ? { ...l, activo } : l))),
      error: (e) => this.avisos.error(mensajeError(e))
    });
  }

  // Borra el libro elegido y sus datos relacionados.
  // Llama a eliminar() en admin.service.ts.
  eliminar(libro: Libro) {
    if (!confirm(`¿Eliminar "${libro.titulo}"? También se quitará de favoritos, colecciones e historial. Esta acción no se puede deshacer.`)) return;
    this.eliminando.set(libro.id);
    this.admin.eliminar(libro.id).subscribe({
      next: () => {
        this.eliminando.set(null);
        this.avisos.exito('Libro eliminado.');
        const pagina = this.libros().length === 1 && this.pagina() > 1 ? this.pagina() - 1 : this.pagina();
        this.cargar(pagina);
      },
      error: (e) => { this.eliminando.set(null); this.avisos.error(mensajeError(e)); }
    });
  }
}

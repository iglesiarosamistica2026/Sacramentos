import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, Observable, of } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import { PageEvent } from '@angular/material/paginator';

import { Intencion } from '../../models/intenciones';
import { IntencionesService } from '../../services/intenciones.service';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { PdfService } from 'src/app/shared/pdf/services/pdf.service';
import { IntencionesMisaData } from 'src/app/shared/pdf/templates/intecion-misa.template';

declare var bootstrap: any;

type IntencionRow = Omit<Intencion, 'motivo_misa' | 'horario_misa'> & {
  motivo_misa: string;
  motivo_misa_codigo: string | null;
  horario_misa: string;
  horario_misa_codigo: string | null;
};

@Component({
  selector: 'app-registros-intencion',
  templateUrl: './registros-intencion.component.html',
  styleUrls: ['./registros-intencion.component.css']
})
export class RegistrosIntencionComponent implements OnInit {

  columnsConfig = [
    { key: 'id', label: 'ID' },
    { key: 'fecha_emision', label: 'Fecha emisión' },
    { key: 'estado', label: 'Estado' },
    { key: 'fecha_misa', label: 'Fecha misa' },
    { key: 'motivo_misa', label: 'Motivo' },
    { key: 'persona_ofrece', label: 'Persona que Ofrece la Misa' },
    { key: 'horario_misa', label: 'Horario' },
    { key: 'detalle_misa', label: 'Detalle de misa' },
    { key: 'valor', label: 'Valor' },
    { key: 'acciones', label: 'Acciones' },
  ];

  dataIntenciones: IntencionRow[] = [];
  searchTerm = '';
  loading = false;

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

  fechaSeleccionada: string = '';
  horariosMisa: any[] = [];
  horarioSeleccionado: string = '';
  modalRef: any;

  private pdfCacheKey = '';
  pdfDataCache: IntencionesMisaData | null = null;

  get columnas(): string[] {
    return this.columnsConfig.map(c => c.key);
  }

  get columnLabels(): Record<string, string> {
    return this.columnsConfig.reduce((acc, c) => {
      acc[c.key] = c.label;
      return acc;
    }, {} as Record<string, string>);
  }

  constructor(
    private intencionesService: IntencionesService,
    private parametrosService: MantenimientoService,
    private alertas: AlertasService,
    private pdfService: PdfService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cargarIntenciones();
  }

  private cargarIntenciones(extraFilters?: {
    persona_ofrece?: string;
    horario_misa?: string;
    motivo_misa?: string;
    fechaInicio?: string;
    fechaFin?: string;
  }): void {
    this.loading = true;

    const page = this.pageIndex + 1;
    const limit = this.pageSize;

    forkJoin({
      intencionesResp: this.intencionesService.listarIntenciones({ page, limit, ...extraFilters }),
      motivosResp: this.parametrosService.listarParametros({ tipos: 'Motivos de Misa', page: 1, limit: 1000 }),
      horariosResp: this.parametrosService.listarParametros({ tipos: 'Horarios de Misa', page: 1, limit: 1000 }),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ intencionesResp, motivosResp, horariosResp }) => {
          this.totalRecords = intencionesResp?.total ?? 0;

          const intenciones = intencionesResp?.data ?? [];
          const motivos = motivosResp?.data ?? [];
          const horarios = horariosResp?.data ?? [];

          const mapMotivos = new Map(motivos.map((m: any) => [m.codigo, m.descripcion]));
          const mapHorarios = new Map(horarios.map((h: any) => [h.codigo, h.descripcion]));

          this.dataIntenciones = intenciones.map((i: any) => {
            const motivoCodigo = i.motivo_misa ?? null;
            const horarioCodigo = i.horario_misa ?? null;

            return {
              ...i,
              motivo_misa_codigo: motivoCodigo,
              motivo_misa: motivoCodigo ? (mapMotivos.get(motivoCodigo) ?? motivoCodigo) : '',
              horario_misa_codigo: horarioCodigo,
              horario_misa: horarioCodigo ? (mapHorarios.get(horarioCodigo) ?? horarioCodigo) : '',
            } as IntencionRow;
          });
        },
        error: (err) => {
          console.error(err);
          this.dataIntenciones = [];
          this.totalRecords = 0;
          this.alertas.toast('error', 'Error al cargar intenciones');
        }
      });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;

    const term = this.searchTerm.trim();
    this.cargarIntenciones(term ? { persona_ofrece: term } : undefined);
  }

  buscar(): void {
    this.pageIndex = 0;
    const term = this.searchTerm.trim();
    this.cargarIntenciones(term ? { persona_ofrece: term } : undefined);
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.pageIndex = 0;
    this.cargarIntenciones();
  }

  nuevo(): void {
    this.router.navigate(['/sacramentos/intencion/formulario-intencion']);
  }

  editar(item: IntencionRow): void {
    this.router.navigate(['sacramentos/intencion/editar-intencion', item.id]);
  }

  eliminar(item: IntencionRow): void {
    const mensaje = `¿Deseas eliminar la intención de misa ofrecida por ${item.persona_ofrece}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.intencionesService.eliminarIntencion(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Intención eliminada correctamente');
          const term = this.searchTerm.trim();
          this.cargarIntenciones(term ? { persona_ofrece: term } : undefined);
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo eliminar la intención');
        }
      });
    });
  }


  abrirModal() {
    const modalElement = document.getElementById('exampleModal');
    if (!modalElement) return;
    document.body.appendChild(modalElement);

    this.parametrosService.listarParametros({
      tipos: 'Horarios de Misa',
      page: 1,
      limit: 1000
    }).subscribe({
      next: (resp: any) => {
        this.horariosMisa = resp?.data ?? [];

        this.fechaSeleccionada = '';
        this.horarioSeleccionado = '';
        this.invalidatePdfCache();

        this.modalRef = new bootstrap.Modal(modalElement, { backdrop: 'static' });
        this.modalRef.show();
      },
      error: () => {
        this.alertas.toast('error', 'No se pudieron cargar horarios');
      }
    });
  }


  private invalidatePdfCache(): void {
    this.pdfCacheKey = '';
    this.pdfDataCache = null;
  }

  prepararPdfDesdeModal(): void {
    this.invalidatePdfCache();

    if (!this.fechaSeleccionada || !this.horarioSeleccionado) return;

    this.cargarDataPdfIntenciones$().subscribe({
      next: () => { },
      error: () => { }
    });
  }

  private formatFechaLargaISO(fechaISO: string): string {
    if (!fechaISO) return '';
    const [y, m, d] = fechaISO.split('-').map(Number);
    const date = new Date(y, (m ?? 1) - 1, d ?? 1);

    const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];

    return `${dias[date.getDay()]}, ${date.getDate()} de ${meses[date.getMonth()]} de ${date.getFullYear()}`;
  }

  private cargarDataPdfIntenciones$(): Observable<IntencionesMisaData | null> {

    if (!this.fechaSeleccionada || !this.horarioSeleccionado) return of(null);

    const key = `${this.fechaSeleccionada}__${this.horarioSeleccionado}`;

    if (this.pdfCacheKey === key && this.pdfDataCache) return of(this.pdfDataCache);

    const fechaInicio = `${this.fechaSeleccionada}T00:00:00`;
    const fechaFin = `${this.fechaSeleccionada}T23:59:59`;


    this.loading = true;

    return this.intencionesService.listarIntenciones({
      page: 1,
      limit: 1000,
      fechaInicio,
      fechaFin,
      horario_misa: this.horarioSeleccionado
    }).pipe(
      finalize(() => (this.loading = false)),
      map(resp => {
        const intenciones = resp?.data ?? [];

        const norm = (s: any) =>
          String(s ?? '')
            .trim()
            .toUpperCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');

        const byMotivo = (motivo: string) =>
          intenciones
            .filter(i => norm(i.motivo_misa) === norm(motivo))
            .map(i => String(i.detalle_misa ?? '').trim())
            .filter(x => x.length > 0);

        const accionGracias = byMotivo('ACCION DE GRACIAS');
        const salud = byMotivo('POR LA SALUD');
        const difuntos = byMotivo('DIFUNTOS');
        const avisos = byMotivo('AVISOS PARROQUIALES');
        const JUEVES_0700 = 'MISA DE JUEVES 07:00';
        const DOMINGO_1100 = 'MISA DE DOMINGO 11:00';

        const accionGraciasFinal =
          norm(this.horarioSeleccionado) === norm(DOMINGO_1100)
            ? ['Catequesis', ...accionGracias]
            : accionGracias;

        const difuntosJueves0700 = [
          'P. Hugo Vásquez Almazán',
          'P. Federico Galiardo / P. Gilberto Zea',
          'P. Patricio Dumes / P. Antonio Pozo',
          'P. Gaetano Franceschini',
          'P. Roberto Pazmiño Guzmán',
          'P. Mario Regulo Pazmiño',
          'P. Jaime Francisco Cruz Abad',
          'P. Esio Gustavo Rosso',
          'P. José Henry Gallardo',
          'P. Rafael Guevara / P. César Amaya',
          'P. Elías Dávila / P. Othmar Staheli',
          'P. Luis Arias Altamirano',
          'P. José Gabriel Díaz Cueva',
          'P. Camilo de Jesús García',
          'P. Milton Vimos / P. Marcelo Prandi',
          'Mons. Luis Gabriel Ramírez Díaz',
          'P. Jorge Andrade',
        ];

        const difuntosFinal =
          norm(this.horarioSeleccionado) === norm(JUEVES_0700)
            ? [...difuntosJueves0700, ...difuntos]
            : difuntos;

        if (!accionGracias.length && !salud.length && !difuntos.length && !avisos.length) return null;

        const data: IntencionesMisaData = {
          fecha: this.formatFechaLargaISO(this.fechaSeleccionada),
          hora: this.horarioSeleccionado,

          accionGracias: accionGraciasFinal,
          salud,
          difuntos: difuntosFinal,
          avisos,

          intencionesEspeciales: [],
          oraciones: []
        };

        this.pdfCacheKey = key;
        this.pdfDataCache = data;

        return data;
      })
    );
  }


  visualizarIntenciones(): void {

    if (!this.fechaSeleccionada) {
      this.alertas.toast('warning', 'Seleccione una fecha');
      return;
    }
    if (!this.horarioSeleccionado) {
      this.alertas.toast('warning', 'Seleccione un horario');
      return;
    }

    const key = `${this.fechaSeleccionada}__${this.horarioSeleccionado}`;

    if (this.pdfDataCache && this.pdfCacheKey === key) {
      this.pdfService.abrirEnNuevaPestanaCertificado('INTENCIONES_MISA', this.pdfDataCache);
      return;
    }


    this.cargarDataPdfIntenciones$().subscribe({
      next: (data) => {
        if (!data) {
          this.alertas.toast('error', 'No existe Registros');
          return;
        }
        this.pdfService.abrirEnNuevaPestanaCertificado('INTENCIONES_MISA', data);
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudieron obtener las intenciones');
      }
    });
  }

  descargarIntenciones(): void {

    if (!this.fechaSeleccionada) {
      this.alertas.toast('warning', 'Seleccione una fecha');
      return;
    }
    if (!this.horarioSeleccionado) {
      this.alertas.toast('warning', 'Seleccione un horario');
      return;
    }

    this.cargarDataPdfIntenciones$().subscribe({
      next: (data) => {
        if (!data) {
          this.alertas.toast('error', 'No existe Registros');

          return;
        }

        this.pdfService.descargarCertificado(
          'INTENCIONES_MISA',
          data,
          `intenciones-misa-${this.fechaSeleccionada}-${this.horarioSeleccionado}.pdf`
        );

        if (this.modalRef) this.modalRef.hide();
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudieron obtener las intenciones');
      }
    });
  }
}
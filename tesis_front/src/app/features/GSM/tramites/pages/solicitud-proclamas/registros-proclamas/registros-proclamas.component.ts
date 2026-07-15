import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { finalize, map, catchError } from 'rxjs/operators';
import { PageEvent } from '@angular/material/paginator';
import { AlertasService } from 'src/app/core/services/alertas.service';

import { SolicitudProclamas } from '../../../models/solicitud-proclamas';
import { SolicitudProclamasService } from '../../../services/solicitud-proclamas.service';

import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';

import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';

import { PdfService } from 'src/app/shared/pdf/services/pdf.service';
import { SolicitudDispensaProclamasData } from 'src/app/shared/pdf/templates/solicitud-dispensa-proclamas.template';

import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';

type ProclamasTabla = Omit<SolicitudProclamas, 'novio' | 'novia' | 'parroco_dirigido'> & {
  novio: string;
  novio_id: number | null;

  novia: string;
  novia_id: number | null;

  parroco_dirigido: string | null;
  parroco_dirigido_id: number | null;

  parroquia_codigo: string | null;
  parroquia: string;
  parroquia_origen?: string;
};

@Component({
  selector: 'app-registros-proclamas',
  templateUrl: './registros-proclamas.component.html',
  styleUrls: ['./registros-proclamas.component.css']
})
export class RegistrosProclamasComponent implements OnInit {

  columnsConfig = [
    { key: 'id', label: 'ID' },
    { key: 'fecha', label: 'Fecha' },
    { key: 'parroquia', label: 'Parroquia' },
    { key: 'novio', label: 'Novio' },
    { key: 'novia', label: 'Novia' },
    { key: 'parroco_dirigido', label: 'Párroco dirigido' },
    { key: 'vicario_parroquial', label: 'Vicario Parroquial' },
    { key: 'vicario_episcopal', label: 'Vicario episcopal' },
    { key: 'acciones', label: 'Acciones' },
  ];

  dataProclamas: ProclamasTabla[] = [];
  searchTerm = '';
  loading = false;

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

  private mapaFeligres = new Map<number, Feligres>();
  private mapaMinistro = new Map<number, Ministro>();

  // ✅ para traducir nacionalidad si viene como código
  private mapNacionalidades = new Map<string, string>();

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
    private proclamasService: SolicitudProclamasService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private alertas: AlertasService,
    private parametrosService: MantenimientoService,
    private router: Router,
    private pdfService: PdfService
  ) { }

  ngOnInit(): void {
    this.recargar();
  }

  private toNumber(v: any): number | null {
    if (v === null || v === undefined || v === '') return null;
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  private nombreCompletoPersona(p: any): string {
    return `${p?.nombres ?? ''} ${p?.apellidos ?? ''}`.trim();
  }

  private normalizarCampoTexto(v: any): string {
    if (v === null || v === undefined) return '';
    return String(v).trim();
  }

  /**
   * ✅ Nacionalidad robusta:
   * - null/'' -> '—'
   * - objeto { descripcion } -> descripcion
   * - código -> mapNacionalidades[codigo] o el código tal cual
   */
  private normalizarNacionalidad(f?: any): string {
    if (!f) return '—';

    const raw = (f as any)?.nacionalidad;

    // null / undefined / ''
    const s = this.normalizarCampoTexto(raw);
    if (!s) return '—';

    // objeto
    if (raw && typeof raw === 'object') {
      const desc = this.normalizarCampoTexto((raw as any).descripcion ?? (raw as any).name);
      return desc || '—';
    }

    // código
    const key = String(raw).trim();
    return this.mapNacionalidades.get(key) ?? key;
  }

  private recargar(): void {
    const term = this.searchTerm.trim();
    this.cargarProclamas(term ? { feligres: term } : undefined);
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.recargar();
  }

  buscar(): void {
    this.pageIndex = 0;
    this.recargar();
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.pageIndex = 0;
    this.recargar();
  }

  private cargarProclamas(extra?: { feligres?: string }): void {
    this.loading = true;

    const page = this.pageIndex + 1;
    const limit = this.pageSize;

    const BIG_LIMIT = 2000;

    forkJoin({
      proclamasResp: this.proclamasService.listarSolicitudProclamas({ page, limit, ...(extra ?? {}) }),
      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: BIG_LIMIT } as any),

      // ✅ Si tu backend NO tiene este tipo, no pasa nada: caerá al catch y se quedará map vacío.
      nacionalidadesResp: this.parametrosService.listarParametros({ tipos: 'Nacionalidad', page: 1, limit: BIG_LIMIT } as any)
        .pipe(catchError(() => of({ data: [] }))),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ proclamasResp, parroquiasResp, nacionalidadesResp }) => {
          this.totalRecords = proclamasResp?.total ?? 0;

          const proclamas: any[] = proclamasResp?.data ?? [];
          const parroquias = parroquiasResp?.data ?? parroquiasResp ?? [];

          const mapParroquias: Map<string, string> = new Map(
            (parroquias ?? []).map((p: Parametros) => [String(p.codigo).trim(), String(p.descripcion).trim()])
          );

          const nacionalidades = (nacionalidadesResp as any)?.data ?? [];
          this.mapNacionalidades = new Map(
            (nacionalidades ?? []).map((n: Parametros) => [String(n.codigo).trim(), String(n.descripcion).trim()])
          );

          const idsFeligres = new Set<number>();
          const idsMinistros = new Set<number>();

          for (const p of (proclamas ?? [])) {
            const novioId = this.toNumber(p?.novio);
            const noviaId = this.toNumber(p?.novia);
            const parrocoId = this.toNumber(p?.parroco_dirigido);

            if (novioId) idsFeligres.add(novioId);
            if (noviaId) idsFeligres.add(noviaId);
            if (parrocoId) idsMinistros.add(parrocoId);
          }

          const felIds = Array.from(idsFeligres);
          const minIds = Array.from(idsMinistros);

          forkJoin({
            feligreses: felIds.length
              ? forkJoin(
                felIds.map(id =>
                  this.feligresService.obtenerFeligresPorId(id).pipe(
                    map((r: any) => (r?.data ?? r) as Feligres),
                    catchError(() => of(null))
                  )
                )
              )
              : of([]),

            ministros: minIds.length
              ? forkJoin(
                minIds.map(id =>
                  this.ministroService.obtenerMinistroPorId(id).pipe(
                    map((r: any) => (r?.data ?? r) as Ministro),
                    catchError(() => of(null))
                  )
                )
              )
              : of([]),
          }).subscribe({
            next: ({ feligreses, ministros }) => {
              const felOk = (feligreses ?? []).filter(Boolean) as Feligres[];
              const minOk = (ministros ?? []).filter(Boolean) as Ministro[];

              this.mapaFeligres = new Map<number, Feligres>(
                felOk.map(f => [Number((f as any).id), f])
              );

              this.mapaMinistro = new Map<number, Ministro>(
                minOk.map(m => [Number((m as any).id), m])
              );

              this.dataProclamas = this.mapearProclamas(proclamas ?? [], mapParroquias);
            },
            error: (err) => {
              console.error(err);

              this.mapaFeligres = new Map<number, Feligres>();
              this.mapaMinistro = new Map<number, Ministro>();
              this.dataProclamas = this.mapearProclamas(proclamas ?? [], mapParroquias);
            }
          });
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'Error al cargar proclamas');
          this.dataProclamas = [];
          this.totalRecords = 0;
        }
      });
  }

  private mapearProclamas(
    proclamas: SolicitudProclamas[],
    mapParroquias: Map<string, string>,
  ): ProclamasTabla[] {

    const nombreFeligres = (id: number | null) => {
      if (!id) return '';
      const f = this.mapaFeligres.get(id);
      return f ? this.nombreCompletoPersona(f) : String(id);
    };

    const nombreMinistro = (id: number | null) => {
      if (!id) return null;
      const m = this.mapaMinistro.get(id);
      return m ? this.nombreCompletoPersona(m) : String(id);
    };

    return (proclamas ?? []).map((p: any) => {
      const novioId = this.toNumber(p?.novio);
      const noviaId = this.toNumber(p?.novia);
      const parrocoId = this.toNumber(p?.parroco_dirigido);

      const parroquiaCodigo = p?.parroquia ? String(p.parroquia) : null;
      const parroquiaDesc = parroquiaCodigo ? (mapParroquias.get(String(parroquiaCodigo).trim()) ?? parroquiaCodigo) : '';

      return {
        ...p,

        novio_id: novioId,
        novio: nombreFeligres(novioId),

        novia_id: noviaId,
        novia: nombreFeligres(noviaId),

        parroco_dirigido_id: parrocoId,
        parroco_dirigido: nombreMinistro(parrocoId),

        parroquia_codigo: parroquiaCodigo,
        parroquia: parroquiaDesc
      };
    });
  }

  nuevo(): void {
    this.router.navigate(['/sacramentos/tramites/formulario-solicitud-proclamas']);
  }

  editar(item: any): void {
    this.router.navigate(['/sacramentos/tramites/editar-solicitud-proclamas', item.id]);
  }

  eliminar(item: any): void {
    const mensaje = `¿Deseas eliminar la solicitud de proclamas #${item.id}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.proclamasService.eliminarSolicitudProclamas(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Solicitud eliminada correctamente');

          if (this.dataProclamas.length === 1 && this.pageIndex > 0) this.pageIndex--;

          this.recargar();
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo eliminar la solicitud');
        }
      });
    });
  }

  private buildDataSolicitudDispensaFromRow(row: ProclamasTabla): SolicitudDispensaProclamasData {
    const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

    const formatFecha = (iso?: string | null): string => {
      if (!iso) return '';
      const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
      return `${d} de ${meses[m - 1]} de ${y}`;
    };

    const fechaEmision = `Guayaquil, ${formatFecha((row as any).fecha ?? null)}`;

    const novio = row.novio_id ? this.mapaFeligres.get(row.novio_id) : undefined;
    const novia = row.novia_id ? this.mapaFeligres.get(row.novia_id) : undefined;

    const nombreCompleto = (f?: Feligres) => (f ? `${(f as any).nombres ?? ''} ${(f as any).apellidos ?? ''}`.trim() : '');
    const getCedula = (f?: any) => (f as any)?.cedula ?? '';

    // ✅ usa normalizador robusto
    const getNacionalidad = (f?: any) => this.normalizarNacionalidad(f);

    const destinatarioNombre = (row.parroco_dirigido ?? '').toString().trim();
    const destinatarioTitulo = (row.parroquia ?? '').toString().trim();

    const fechaHoy = new Date();
    const fecha = `Guayaquil, ${fechaHoy.getDate()} de ${meses[fechaHoy.getMonth()]} de ${fechaHoy.getFullYear()}`;

    return {
      fecha,
      fechaEmision,
      parroquiaNombre: 'María Rosa Mística',
      destinatarioNombre,
      destinatarioTitulo,
      novio: {
        nombre: nombreCompleto(novio),
        nacionalidad: getNacionalidad(novio),
        cedula: getCedula(novio)
      },
      novia: {
        nombre: nombreCompleto(novia),
        nacionalidad: getNacionalidad(novia),
        cedula: getCedula(novia)
      },
      vicarioParroquial: row.vicario_parroquial,
      vicarioEpiscopal: row.vicario_episcopal
    };
  }

  verPdfRow(row: ProclamasTabla) {
    const data = this.buildDataSolicitudDispensaFromRow(row);
    this.pdfService.abrirEnNuevaPestanaCertificado('SOLICITUD_DISPENSA_PROCLAMAS', data);
  }

  descargarPdfRow(row: ProclamasTabla) {
    const data = this.buildDataSolicitudDispensaFromRow(row);
    this.pdfService.descargarCertificado(
      'SOLICITUD_DISPENSA_PROCLAMAS',
      data,
      `solicitud-dispensa-proclamas-${row.id}.pdf`
    );
  }
}

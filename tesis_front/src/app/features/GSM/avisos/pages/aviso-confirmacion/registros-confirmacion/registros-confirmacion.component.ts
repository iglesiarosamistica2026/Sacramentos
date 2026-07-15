import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { forkJoin, of } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { catchError, map, tap } from 'rxjs/operators';

import { AlertasService } from 'src/app/core/services/alertas.service';

import { AvisoService } from '../../../services/aviso.service';
import { Avisos } from '../../../models/aviso';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';

import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';

import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';

import { AvisoConfirmacionData } from 'src/app/shared/pdf/templates/aviso-confirmacion.template';
import { PdfService } from 'src/app/shared/pdf/services/pdf.service';

import { SacramentosService } from 'src/app/features/GSM/sacramentos/services/sacramentos.service';
import { Sacramento } from 'src/app/features/GSM/sacramentos/models/sacramentos';

type AvisoConfirmacionRow = Omit<
  Avisos,
  | 'persona_sacramento1'
  | 'padre1'
  | 'madre1'
  | 'persona_sacramento2'
  | 'parroco_destino'
  | 'vicario_parroquial'
> & {
  persona_sacramento1: string;
  persona_sacramento1_id: number | null;

  padre1: string | null;
  padre1_id: number | null;

  madre1: string | null;
  madre1_id: number | null;

  persona_sacramento2: string | null;
  persona_sacramento2_id: number | null;

  parroco_destino?: string | null;
  parroco_destino_id?: number | null;

  vicario_parroquial?: string | null;

  parroquia_destino?: string | null;
};

@Component({
  selector: 'app-registros-confirmacion',
  templateUrl: './registros-confirmacion.component.html',
  styleUrls: ['./registros-confirmacion.component.css']
})
export class RegistrosConfirmacionComponent implements OnInit {

  columnsConfig = [
    { key: 'id', label: 'ID' },
    { key: 'tipo_sacramento', label: 'Sacramento' },
    { key: 'fecha_aviso', label: 'Fecha Aviso' },
    { key: 'persona_sacramento1', label: 'Feligrés' },
    { key: 'parroquia_destino', label: 'Parroquia Destino' },
    { key: 'vicario_parroquial', label: 'Vicario parroquial' },
    { key: 'vicario_episcopal', label: 'Vicario episcopal' },
    { key: 'acciones', label: 'Acciones' },
  ];

  dataAvisos: AvisoConfirmacionRow[] = [];
  searchTerm = '';
  loading = false;

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

  private lastParams: any = { tipo: 'Confirmacion' };

  private mapaFeligres = new Map<number, Feligres>();
  private mapaMinistro = new Map<number, Ministro>();
  private mapParroquias = new Map<string, string>();

  private feligresCache = new Map<number, string>();
  private ministroCache = new Map<number, string>();

  private bautismoCache = new Map<number, Sacramento | null>();
  private confirmacionCache = new Map<number, Sacramento | null>();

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
    private avisoService: AvisoService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private parametrosService: MantenimientoService,
    private sacramentosService: SacramentosService,
    private alertas: AlertasService,
    private pdfService: PdfService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cargarAvisos({ tipo: 'Confirmacion' });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cargarAvisos(this.lastParams);
  }

  private toNumber(v: any): number | null {
    if (v === null || v === undefined) return null;
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  private normalizeList<T = any>(resp: any): T[] {
    return (resp?.data ?? resp ?? []) as T[];
  }

  private cargarAvisos(params?: any): void {
    this.loading = true;

    const baseParams = params ?? { tipo: 'Confirmacion' };
    this.lastParams = { ...baseParams };

    const paramsAvisos: any = {
      ...baseParams,
      page: this.pageIndex + 1,
      limit: this.pageSize
    };

    if (this.searchTerm.trim()) paramsAvisos.feligres = this.searchTerm.trim();

    const BIG_LIMIT = 2000;

    forkJoin({
      avisosResp: this.avisoService.listarAvisos(paramsAvisos),

      feligresResp: this.feligresService.listarFeligres({ page: 1, limit: BIG_LIMIT } as any),
      ministrosResp: this.ministroService.listarMinistros({ page: 1, limit: BIG_LIMIT } as any),

      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: BIG_LIMIT } as any),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ avisosResp, feligresResp, ministrosResp, parroquiasResp }) => {

          const avisosData: Avisos[] = this.normalizeList<Avisos>(avisosResp);
          this.totalRecords = Number((avisosResp as any)?.total ?? avisosData.length ?? 0);

          const feligresesData: Feligres[] = this.normalizeList<Feligres>(feligresResp);
          const ministrosData: Ministro[] = this.normalizeList<Ministro>(ministrosResp);
          const parroquiasData: Parametros[] = this.normalizeList<Parametros>(parroquiasResp);

          this.mapaFeligres = new Map<number, Feligres>(feligresesData.map(f => [Number((f as any).id), f]));
          this.mapaMinistro = new Map<number, Ministro>(ministrosData.map(m => [Number((m as any).id), m]));
          this.mapParroquias = new Map<string, string>(parroquiasData.map(p => [String(p.codigo).trim(), String(p.descripcion)]));

          this.dataAvisos = this.mapearAvisos(avisosData);

          const idsFel = this.extraerIdsFeligresDesdeAvisos(avisosData);
          const idsMin = this.extraerIdsMinistrosDesdeAvisos(avisosData);

          this.precargarFeligresFaltantes(idsFel);
          this.precargarMinistrosFaltantes(idsMin);

          const personas = Array.from(new Set(
            avisosData.map(a => this.toNumber((a as any).persona_sacramento1)).filter(Boolean) as number[]
          ));

          this.precargarBautismosParaPersonas(personas);

          this.precargarConfirmacionesParaPersonas(personas);
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'Error al cargar avisos');
          this.dataAvisos = [];
          this.totalRecords = 0;
        }
      });
  }

  private nombreFeligres(id: number | null): string | null {
    if (!id) return null;

    if (this.feligresCache.has(id)) return this.feligresCache.get(id)!;

    const f = this.mapaFeligres.get(id);
    if (f) return `${(f as any).nombres ?? ''} ${(f as any).apellidos ?? ''}`.trim();

    return String(id);
  }

  private nombreMinistro(id: number | null): string | null {
    if (!id) return null;

    if (this.ministroCache.has(id)) return this.ministroCache.get(id)!;

    const m = this.mapaMinistro.get(id);
    if (m) return `${(m as any).nombres ?? ''} ${(m as any).apellidos ?? ''}`.trim();

    return String(id);
  }

  private mapearAvisos(avisos: Avisos[]): AvisoConfirmacionRow[] {
    return (avisos ?? []).map((a: any) => {
      const p1 = this.toNumber(a.persona_sacramento1);
      const padre = this.toNumber(a.padre1);
      const madre = this.toNumber(a.madre1);
      const p2 = this.toNumber(a.persona_sacramento2);

      const parrocoDestino = this.toNumber(a.parroco_destino);

      const vicarioTexto: string | null =
        a.vicario_parroquial !== undefined && a.vicario_parroquial !== null
          ? String(a.vicario_parroquial)
          : null;

      const parroquiaCodigo = a.parroquia_destino ?? null;
      const parroquiaDesc = parroquiaCodigo
        ? (this.mapParroquias.get(String(parroquiaCodigo).trim()) ?? String(parroquiaCodigo))
        : '';

      return {
        ...a,

        parroquia_destino: parroquiaDesc,

        persona_sacramento1: this.nombreFeligres(p1) ?? String(p1 ?? ''),
        persona_sacramento1_id: p1 ?? null,

        padre1: this.nombreFeligres(padre),
        padre1_id: padre ?? null,

        madre1: this.nombreFeligres(madre),
        madre1_id: madre ?? null,

        persona_sacramento2: this.nombreFeligres(p2),
        persona_sacramento2_id: p2 ?? null,

        parroco_destino: this.nombreMinistro(parrocoDestino),
        parroco_destino_id: parrocoDestino ?? null,

        vicario_parroquial: vicarioTexto,
      };
    });
  }

  private extraerIdsFeligresDesdeAvisos(avisos: any[]): number[] {
    const ids: number[] = [];
    const push = (v: any) => {
      const n = this.toNumber(v);
      if (n) ids.push(n);
    };

    for (const a of (avisos ?? [])) {
      push(a.persona_sacramento1);
      push(a.padre1);
      push(a.madre1);
      push(a.persona_sacramento2);
    }

    return Array.from(new Set(ids));
  }

  private extraerIdsMinistrosDesdeAvisos(avisos: any[]): number[] {
    const ids: number[] = [];
    for (const a of (avisos ?? [])) {
      const n1 = this.toNumber(a.parroco_destino);
      if (n1) ids.push(n1);
    }
    return Array.from(new Set(ids));
  }

  private precargarFeligresFaltantes(ids: number[]) {
    const unicos = Array.from(new Set(ids)).filter(id => id && !this.feligresCache.has(id));
    const faltan: number[] = [];

    for (const id of unicos) {
      const local = this.mapaFeligres.get(id);
      if (local) {
        this.feligresCache.set(id, `${(local as any).nombres ?? ''} ${(local as any).apellidos ?? ''}`.trim() || String(id));
      } else {
        faltan.push(id);
      }
    }

    if (faltan.length === 0) {
      this.refrescarNombresDesdeCache();
      return;
    }

    faltan.forEach(id => {
      this.feligresService.obtenerFeligresPorId(id).subscribe({
        next: (resp: any) => {
          const f = resp?.data ?? resp;
          const nombre = `${f?.nombres ?? ''} ${f?.apellidos ?? ''}`.trim() || String(id);
          this.feligresCache.set(id, nombre);
          this.refrescarNombresDesdeCache();
        },
        error: () => { }
      });
    });
  }

  private precargarMinistrosFaltantes(ids: number[]) {
    const unicos = Array.from(new Set(ids)).filter(id => id && !this.ministroCache.has(id));
    const faltan: number[] = [];

    for (const id of unicos) {
      const local = this.mapaMinistro.get(id);
      if (local) {
        this.ministroCache.set(id, `${(local as any).nombres ?? ''} ${(local as any).apellidos ?? ''}`.trim() || String(id));
      } else {
        faltan.push(id);
      }
    }

    if (faltan.length === 0) {
      this.refrescarNombresDesdeCache();
      return;
    }

    faltan.forEach(id => {
      this.ministroService.obtenerMinistroPorId(id).subscribe({
        next: (resp: any) => {
          const mm = resp?.data ?? resp;
          const nombre = `${mm?.nombres ?? ''} ${mm?.apellidos ?? ''}`.trim() || String(id);
          this.ministroCache.set(id, nombre);
          this.refrescarNombresDesdeCache();
        },
        error: () => { }
      });
    });
  }

  private refrescarNombresDesdeCache(): void {
    this.dataAvisos = (this.dataAvisos ?? []).map(row => {
      const p1 = row.persona_sacramento1_id ?? null;
      const padre = row.padre1_id ?? null;
      const madre = row.madre1_id ?? null;
      const p2 = row.persona_sacramento2_id ?? null;

      const parroco = row.parroco_destino_id ?? null;

      return {
        ...row,
        persona_sacramento1: p1 ? (this.feligresCache.get(p1) ?? row.persona_sacramento1) : row.persona_sacramento1,
        padre1: padre ? (this.feligresCache.get(padre) ?? row.padre1) : row.padre1,
        madre1: madre ? (this.feligresCache.get(madre) ?? row.madre1) : row.madre1,
        persona_sacramento2: p2 ? (this.feligresCache.get(p2) ?? row.persona_sacramento2) : row.persona_sacramento2,

        parroco_destino: parroco ? (this.ministroCache.get(parroco) ?? row.parroco_destino) : row.parroco_destino,

        vicario_parroquial: (row as any).vicario_parroquial ?? '',
      };
    });
  }

  private precargarBautismosParaPersonas(personaIds: number[]) {
    const ids = (personaIds ?? []).filter(id => id && !this.bautismoCache.has(id));
    if (ids.length === 0) return;

    ids.forEach(personaId => {
      this.sacramentosService
        .listarSacramentos({ tipo: 'Bautismo', personaId, page: 1, limit: 1 } as any)
        .subscribe({
          next: (resp: any) => {
            const b = (resp?.data ?? [])[0] ?? null;
            this.bautismoCache.set(personaId, b);
          },
          error: () => this.bautismoCache.set(personaId, null)
        });
    });
  }

  private precargarConfirmacionesParaPersonas(personaIds: number[]) {
    const ids = (personaIds ?? []).filter(id => id && !this.confirmacionCache.has(id));
    if (ids.length === 0) return;

    ids.forEach(personaId => {
      this.sacramentosService
        .listarSacramentos({ tipo: 'Confirmacion', personaId, page: 1, limit: 1 } as any)
        .subscribe({
          next: (resp: any) => {
            const c = (resp?.data ?? [])[0] ?? null;
            this.confirmacionCache.set(personaId, c);
          },
          error: () => this.confirmacionCache.set(personaId, null)
        });
    });
  }

  private getConfirmacionPersona$(personaId: number | null) {
    if (!personaId) return of(null);

    const cached = this.confirmacionCache.get(personaId);
    if (cached !== undefined) return of(cached);

    return this.sacramentosService.listarSacramentos({
      tipo: 'Confirmacion',
      personaId,
      page: 1,
      limit: 1
    } as any).pipe(
      map((resp: any) => (resp?.data ?? []) as any[]),
      map(lista => (lista[0] ?? null) as any),
      tap(conf => this.confirmacionCache.set(personaId, conf)),
      catchError(() => {
        this.confirmacionCache.set(personaId, null);
        return of(null);
      })
    );
  }

  buscar(): void {
    this.pageIndex = 0;
    const params: any = { tipo: 'Confirmacion' };
    if (this.searchTerm.trim()) params.feligres = this.searchTerm.trim();
    this.cargarAvisos(params);
  }

  limpiarBusqueda(): void {
    this.pageIndex = 0;
    this.searchTerm = '';
    this.cargarAvisos({ tipo: 'Confirmacion' });
  }

  nuevo() {
    this.router.navigate(['/sacramentos/avisos/formulario-aviso-confirmacion']);
  }

  editar(item: any) {
    this.router.navigate(['/sacramentos/avisos/editar-aviso-confirmacion', item.id]);
  }

  eliminar(item: any) {
    const mensaje = `¿Deseas eliminar el aviso de confirmación?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.avisoService.eliminarAviso(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Aviso eliminado correctamente');
          if (this.dataAvisos.length === 1 && this.pageIndex > 0) this.pageIndex--;
          this.cargarAvisos(this.lastParams);
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo eliminar el aviso');
        }
      });
    });
  }

  private formatFechaLarga(iso?: string | null): string {
    if (!iso) return '';
    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];
    const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
    return `${d} de ${meses[(m ?? 1) - 1]} de ${y}`;
  }

  private nombreCompletoFeligresById(id?: number | null): string {
    if (!id) return '';
    if (this.feligresCache.has(id)) return this.feligresCache.get(id)!;
    const f = this.mapaFeligres.get(id);
    return f ? `${(f as any).nombres ?? ''} ${(f as any).apellidos ?? ''}`.trim() : String(id);
  }

  private resolverPadresDesdeFeligres(row: AvisoConfirmacionRow): { padre: string; madre: string } {
    const padreDirecto = row.padre1 ?? '';
    const madreDirecta = row.madre1 ?? '';
    if (padreDirecto || madreDirecta) return { padre: padreDirecto, madre: madreDirecta };

    const fel = row.persona_sacramento1_id ? this.mapaFeligres.get(row.persona_sacramento1_id) : undefined;
    if (!fel) return { padre: '', madre: '' };

    const padreId = this.toNumber((fel as any).padre_id ?? (fel as any).padre ?? null);
    const madreId = this.toNumber((fel as any).madre_id ?? (fel as any).madre ?? null);

    return {
      padre: this.nombreCompletoFeligresById(padreId ?? null),
      madre: this.nombreCompletoFeligresById(madreId ?? null),
    };
  }

  private buildDataAvisoConfirmacionFromRow(row: AvisoConfirmacionRow): AvisoConfirmacionData {
    const fechaEmision = `Guayaquil, ${this.formatFechaLarga((row as any).fecha_aviso ?? null)}`;
    const padres = this.resolverPadresDesdeFeligres(row);

    const fechaHoy = new Date();
    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];
    const fecha = `Guayaquil, ${fechaHoy.getDate()} de ${meses[fechaHoy.getMonth()]} de ${fechaHoy.getFullYear()}`;

    const bautismo = row.persona_sacramento1_id
      ? (this.bautismoCache.get(row.persona_sacramento1_id) ?? null)
      : null;

    const confirmacion = row.persona_sacramento1_id
      ? (this.confirmacionCache.get(row.persona_sacramento1_id) ?? null)
      : null;

    const fechaConfirmacionISO = (confirmacion as any)?.fecha_sacramento ?? null;

    return {
      fecha,
      fechaEmision,

      parroquiaNombre: 'María Rosa Mística',
      parroquiaDestino: (row as any).parroquia_destino ?? '',

      confirmado: row.persona_sacramento1 ?? '',
      padre: padres.padre,
      madre: padres.madre,

      tomo: String((bautismo as any)?.tomo ?? ''),
      acta: String((bautismo as any)?.acta ?? ''),
      pagina: String((bautismo as any)?.pagina ?? ''),
      anio: String((bautismo as any)?.anio ?? ''),

      fechaConfirmacion: fechaConfirmacionISO ? this.formatFechaLarga(fechaConfirmacionISO) : '',

      vicarioParroquial: String((row as any).vicario_parroquial ?? ''),
      vicarioEpiscopal: String((row as any).vicario_episcopal ?? ''),
    };
  }

  verPdfRow(row: AvisoConfirmacionRow) {
    this.getConfirmacionPersona$(row.persona_sacramento1_id).subscribe(() => {
      const data = this.buildDataAvisoConfirmacionFromRow(row);
      this.pdfService.abrirEnNuevaPestanaCertificado('AVISO_CONFIRMACION', data);
    });
  }

  descargarPdfRow(row: AvisoConfirmacionRow) {
    this.getConfirmacionPersona$(row.persona_sacramento1_id).subscribe(() => {
      const data = this.buildDataAvisoConfirmacionFromRow(row);
      this.pdfService.descargarCertificado(
        'AVISO_CONFIRMACION',
        data,
        `aviso-confirmacion-${row.id}.pdf`
      );
    });
  }
}

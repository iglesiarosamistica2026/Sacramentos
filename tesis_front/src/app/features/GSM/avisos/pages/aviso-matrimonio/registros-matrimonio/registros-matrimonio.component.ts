import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertasService } from 'src/app/core/services/alertas.service';

import { AvisoService } from '../../../services/aviso.service';
import { Avisos } from '../../../models/aviso';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';

import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';

import { PdfService } from 'src/app/shared/pdf/services/pdf.service';
import { AvisoMatrimonioData } from 'src/app/shared/pdf/templates/aviso-matrimonio.template';

import { Sacramento } from 'src/app/features/GSM/sacramentos/models/sacramentos';
import { SacramentosService } from 'src/app/features/GSM/sacramentos/services/sacramentos.service';

type AvisoMatrimonioRow = Omit<
  Avisos,
  | 'persona_sacramento1'
  | 'persona_sacramento2'
  | 'vicario_parroquial'
> & {
  persona_sacramento1: string;
  persona_sacramento1_id: number | null;

  persona_sacramento2: string | null;
  persona_sacramento2_id: number | null;

  padre1_id: number | null;
  madre1_id: number | null;

  vicario_parroquial: string | null;

  parroquia_destino?: string;
  parroquia_destino_codigo?: string | null;
};

@Component({
  selector: 'app-registros-matrimonio',
  templateUrl: './registros-matrimonio.component.html',
  styleUrls: ['./registros-matrimonio.component.css']
})
export class RegistrosMatrimonioComponent implements OnInit {

  columnsConfig = [
    { key: 'id', label: 'ID' },
    { key: 'tipo_sacramento', label: 'Tipo' },
    { key: 'fecha_aviso', label: 'Fecha aviso' },
    { key: 'parroquia_destino', label: 'Parroquia destino' },
    { key: 'persona_sacramento1', label: 'Novio' },
    { key: 'persona_sacramento2', label: 'Novia' },
    { key: 'vicario_parroquial', label: 'Vicario Parroquial' },
    { key: 'acciones', label: 'Acciones' },
  ];

  dataAvisos: AvisoMatrimonioRow[] = [];
  searchTerm = '';
  loading = false;

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

  private lastParams: any = { tipo: 'Matrimonio' };

  private mapaFeligres = new Map<number, Feligres>();
  private mapParroquias = new Map<string, string>();

  private feligresCache = new Map<number, string>();

  private bautismoCache = new Map<number, Sacramento | null>();

  private matrimonioCache = new Map<number, Sacramento | null>();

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
    private alertas: AlertasService,
    private parametrosService: MantenimientoService,
    private sacramentosService: SacramentosService,
    private pdfService: PdfService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cargarAvisos({ tipo: 'Matrimonio' });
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

    const baseParams = params ?? { tipo: 'Matrimonio' };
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
      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: BIG_LIMIT } as any),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ avisosResp, feligresResp, parroquiasResp }) => {

          const avisosData: Avisos[] = this.normalizeList<Avisos>(avisosResp);
          this.totalRecords = Number((avisosResp as any)?.total ?? avisosData.length ?? 0);

          const feligresesData: Feligres[] = this.normalizeList<Feligres>(feligresResp);
          const parroquiasData: Parametros[] = this.normalizeList<Parametros>(parroquiasResp);

          this.mapaFeligres = new Map<number, Feligres>(feligresesData.map(f => [Number((f as any).id), f]));
          this.mapParroquias = new Map<string, string>(parroquiasData.map(p => [String(p.codigo).trim(), String(p.descripcion)]));

          this.dataAvisos = this.mapearAvisos(avisosData);

          const idsFel = this.extraerIdsFeligresDesdeAvisos(avisosData);
          this.precargarFeligresFaltantes(idsFel);


          const novios = Array.from(new Set(
            avisosData.map(a => this.toNumber((a as any).persona_sacramento1)).filter(Boolean) as number[]
          ));
          this.precargarBautismosParaPersonas(novios);


          this.precargarMatrimoniosParaPersonas(novios);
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

  private mapearAvisos(avisos: Avisos[]): AvisoMatrimonioRow[] {
    return (avisos ?? []).map((a: any) => {
      const novioId = this.toNumber(a.persona_sacramento1);
      const noviaId = this.toNumber(a.persona_sacramento2);


      const padre1Id = this.toNumber(a.padre1);
      const madre1Id = this.toNumber(a.madre1);

      const parroquiaCodigo = a.parroquia_destino ?? null;
      const parroquiaDesc = parroquiaCodigo
        ? (this.mapParroquias.get(String(parroquiaCodigo).trim()) ?? String(parroquiaCodigo))
        : '';

      const vicarioTexto: string | null =
        a.vicario_parroquial !== undefined && a.vicario_parroquial !== null
          ? String(a.vicario_parroquial)
          : null;

      return {
        ...a,

        parroquia_destino_codigo: parroquiaCodigo,
        parroquia_destino: parroquiaDesc,

        persona_sacramento1: this.nombreFeligres(novioId) ?? String(novioId ?? ''),
        persona_sacramento1_id: novioId ?? null,

        persona_sacramento2: this.nombreFeligres(noviaId),
        persona_sacramento2_id: noviaId ?? null,


        padre1_id: padre1Id ?? null,
        madre1_id: madre1Id ?? null,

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
      push(a.persona_sacramento2);
      push(a.padre1);
      push(a.madre1);
    }

    return Array.from(new Set(ids));
  }

  private precargarFeligresFaltantes(ids: number[]) {
    const unicos = Array.from(new Set(ids)).filter(id => id && !this.feligresCache.has(id));
    const faltan: number[] = [];

    for (const id of unicos) {
      const local = this.mapaFeligres.get(id);
      if (local) {
        this.feligresCache.set(
          id,
          `${(local as any).nombres ?? ''} ${(local as any).apellidos ?? ''}`.trim() || String(id)
        );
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


          if (f?.id) this.mapaFeligres.set(Number(f.id), f);

          this.refrescarNombresDesdeCache();
        },
        error: () => { }
      });
    });
  }

  private refrescarNombresDesdeCache(): void {
    this.dataAvisos = (this.dataAvisos ?? []).map(row => {
      const novio = row.persona_sacramento1_id ?? null;
      const novia = row.persona_sacramento2_id ?? null;

      const padreId = row.padre1_id ?? null;
      const madreId = row.madre1_id ?? null;

      return {
        ...row,
        persona_sacramento1: novio ? (this.feligresCache.get(novio) ?? row.persona_sacramento1) : row.persona_sacramento1,
        persona_sacramento2: novia ? (this.feligresCache.get(novia) ?? row.persona_sacramento2) : row.persona_sacramento2,


        // padre1: padreId ? (this.feligresCache.get(padreId) ?? '') : '',
        // madre1: madreId ? (this.feligresCache.get(madreId) ?? '') : '',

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

  private precargarMatrimoniosParaPersonas(personaIds: number[]) {
    const ids = (personaIds ?? []).filter(id => id && !this.matrimonioCache.has(id));
    if (ids.length === 0) return;

    ids.forEach(personaId => {
      this.sacramentosService
        .listarSacramentos({ tipo: 'Matrimonio', personaId, page: 1, limit: 1 } as any)
        .subscribe({
          next: (resp: any) => {
            const m = (resp?.data ?? [])[0] ?? null;
            this.matrimonioCache.set(personaId, m);


            const padreId = this.toNumber((m as any)?.padre1 ?? null);
            const madreId = this.toNumber((m as any)?.madre1 ?? null);

            const idsPadres = [padreId, madreId].filter(Boolean) as number[];
            if (idsPadres.length) {

              this.precargarFeligresFaltantes(idsPadres);
            }
          },
          error: () => this.matrimonioCache.set(personaId, null)
        });
    });
  }


  nuevo() {
    this.router.navigate(['/sacramentos/avisos/formulario-aviso-matrimonio']);
  }

  editar(item: any) {
    this.router.navigate(['/sacramentos/avisos/editar-aviso-matrimonio', item.id]);
  }

  eliminar(item: any) {
    const mensaje = `¿Deseas eliminar el aviso de matrimonio?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.avisoService.eliminarAviso(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Aviso eliminado correctamente');
          if (this.dataAvisos.length === 1 && this.pageIndex > 0) this.pageIndex--;
          this.cargarAvisos(this.lastParams);
        },
        error: () => {
          this.alertas.toast('error', 'No se pudo eliminar el aviso');
        }
      });
    });
  }

  buscar(): void {
    this.pageIndex = 0;
    const params: any = { tipo: 'Matrimonio' };
    if (this.searchTerm.trim()) params.feligres = this.searchTerm.trim();
    this.cargarAvisos(params);
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.pageIndex = 0;
    this.cargarAvisos({ tipo: 'Matrimonio' });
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

  private resolverPadresPersona1(row: AvisoMatrimonioRow): { padre: string; madre: string } {


    let padreId = row.padre1_id ?? null;
    let madreId = row.madre1_id ?? null;


    if ((!padreId || !madreId) && row.persona_sacramento1_id) {
      const m = this.matrimonioCache.get(row.persona_sacramento1_id) ?? null;

      if (!padreId) padreId = this.toNumber((m as any)?.padre1 ?? null);
      if (!madreId) madreId = this.toNumber((m as any)?.madre1 ?? null);


      row.padre1_id = padreId ?? null;
      row.madre1_id = madreId ?? null;


      const idsPadres = [padreId, madreId].filter(Boolean) as number[];
      if (idsPadres.length) this.precargarFeligresFaltantes(idsPadres);
    }

    const padreNombre = padreId ? (this.feligresCache.get(padreId) ?? this.nombreFeligres(padreId) ?? '') : '';
    const madreNombre = madreId ? (this.feligresCache.get(madreId) ?? this.nombreFeligres(madreId) ?? '') : '';

    return { padre: padreNombre, madre: madreNombre };
  }

  private buildDataFromRow(row: AvisoMatrimonioRow): AvisoMatrimonioData {
    const fechaEmision = `Guayaquil, ${this.formatFechaLarga((row as any).fecha_aviso ?? null)}`;

    const fechaHoy = new Date();
    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];
    const fecha = `Guayaquil, ${fechaHoy.getDate()} de ${meses[fechaHoy.getMonth()]} de ${fechaHoy.getFullYear()}`;

    const padres = this.resolverPadresPersona1(row);

    const bautismoPersona1 = row.persona_sacramento1_id
      ? (this.bautismoCache.get(row.persona_sacramento1_id) ?? null)
      : null;

    const tomo = String((bautismoPersona1 as any)?.tomo ?? '');
    const pagina = String((bautismoPersona1 as any)?.pagina ?? '');
    const acta = String((bautismoPersona1 as any)?.acta ?? '');
    const anio = String((bautismoPersona1 as any)?.anio ?? '');

    const matrimonio = row.persona_sacramento1_id
      ? (this.matrimonioCache.get(row.persona_sacramento1_id) ?? null)
      : null;

    const fechaMatrimonioISO =
      (matrimonio as any)?.fecha_sacramento ??
      (row as any)?.fecha_matrimonio ??
      null;

    return {
      fecha,
      fechaEmision,

      parroquiaNombre: 'María Rosa Mística',
      parroquiaDestino: (row as any).parroquia_destino ?? '',

      persona_sacramento1: row.persona_sacramento1 ?? '',
      padre1: padres.padre,
      madre1: padres.madre,

      tomo,
      acta,
      pagina,
      anio,

      fechaMatrimonio: fechaMatrimonioISO ? this.formatFechaLarga(fechaMatrimonioISO) : '',

      persona_sacramento2: row.persona_sacramento2 ?? '',

      vicarioParroquial: String((row as any).vicario_parroquial ?? ''),
      vicarioEpiscopal: String((row as any).vicario_episcopal ?? ''),
    };
  }

  verPdfRow(row: AvisoMatrimonioRow) {
    const data = this.buildDataFromRow(row);
    this.pdfService.abrirEnNuevaPestanaCertificado('AVISO_MATRIMONIO', data);
  }

  descargarPdfRow(row: AvisoMatrimonioRow) {
    const data = this.buildDataFromRow(row);
    this.pdfService.descargarCertificado(
      'AVISO_MATRIMONIO',
      data,
      `aviso-matrimonio-${row.id}.pdf`
    );
  }
}

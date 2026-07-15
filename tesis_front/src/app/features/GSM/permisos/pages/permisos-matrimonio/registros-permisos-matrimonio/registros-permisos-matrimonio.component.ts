import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { Permisos } from '../../../models/permisos';
import { PermisosService } from '../../../services/permisos.service';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { forkJoin } from 'rxjs';
import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { PdfService } from 'src/app/shared/pdf/services/pdf.service';
import { PermisoMatrimonialData } from 'src/app/shared/pdf/templates/permiso-matrimonial.template';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { PageEvent } from '@angular/material/paginator';

type PermisoMatrimonio = Omit<
  Permisos,
  'persona_sacramento1' | 'persona_sacramento2' | 'padre1' | 'madre1' | 'parroco_destino'
> & {
  persona_sacramento1: string;
  persona_sacramento1_id: number | null;

  persona_sacramento2: string | null;
  persona_sacramento2_id: number | null;

  padre1: string | null;
  padre1_id: number | null;

  madre1: string | null;
  madre1_id: number | null;

  parroco_destino: string;
  parroco_destino_id: number | null;

  parroquia_destino: string;
  parroquia_destino_codigo: string | null;
};

@Component({
  selector: 'app-registros-permisos-matrimonio',
  templateUrl: './registros-permisos-matrimonio.component.html',
  styleUrls: ['./registros-permisos-matrimonio.component.css']
})
export class RegistrosPermisosMatrimonioComponent implements OnInit {

  columnsConfig = [
    { key: 'id', label: 'ID' },
    { key: 'tipo_sacramento', label: 'Tipo' },
    { key: 'fecha_permiso', label: 'Fecha Permiso' },
    { key: 'parroquia_destino', label: 'Parroquia Destino' },
    { key: 'parroco_destino', label: 'Párroco ' },

    { key: 'persona_sacramento1', label: 'Contrayente 1' },
    // { key: 'padre1', label: 'Padre' },
    // { key: 'madre1', label: 'Madre' },
    { key: 'persona_sacramento2', label: 'Contrayente 2' },
    { key: 'vicario_parroquial', label: 'Vicario parroquial' },
    { key: 'vicario_episcopal', label: 'Vicario episcopal' },

    { key: 'observacion', label: 'Observación' },
    { key: 'acciones', label: 'Acciones' },
  ];

  get columnas(): string[] {
    return this.columnsConfig.map(c => c.key);
  }

  get columnLabels(): Record<string, string> {
    return this.columnsConfig.reduce((acc, c) => {
      acc[c.key] = c.label;
      return acc;
    }, {} as Record<string, string>);
  }

  searchTerm = '';
  loading = false;

  dataPermisos: PermisoMatrimonio[] = [];

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];


  private mapaFeligres = new Map<number, Feligres>();
  private mapaMinistro = new Map<number, Ministro>();

  private feligresCache = new Map<number, string>();
  private ministroCache = new Map<number, string>();

  constructor(
    private permisosService: PermisosService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private parametrosService: MantenimientoService,
    private alertas: AlertasService,
    private router: Router,
    private pdfService: PdfService
  ) { }

  ngOnInit(): void {
    this.cargarPermisos();
  }

  private cargarPermisos(): void {
    this.loading = true;

    const page = this.pageIndex + 1;
    const limit = this.pageSize;

    const feligres = this.searchTerm.trim() ? this.searchTerm.trim() : undefined;

    forkJoin({
      permisosResp: this.permisosService.listarPermisos({ tipo: 'Matrimonio', feligres, page, limit }),


      feligresesResp: this.feligresService.listarFeligres({ page: 1, limit: 2000 }),
      ministrosResp: this.ministroService.listarMinistros({ page: 1, limit: 2000 }),
      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 2000 }),
    }).subscribe({
      next: ({ permisosResp, feligresesResp, ministrosResp, parroquiasResp }) => {
        const permisos = permisosResp?.data ?? [];
        this.totalRecords = permisosResp?.total ?? 0;

        const feligreses = feligresesResp?.data ?? [];
        const ministros = ministrosResp?.data ?? [];
        const parroquias = parroquiasResp?.data ?? [];

        this.mapaFeligres = new Map(feligreses.map(f => [Number((f as any).id), f]));
        this.mapaMinistro = new Map(ministros.map(m => [Number((m as any).id), m]));

        const mapParroquias = new Map(parroquias.map(p => [String((p as any).codigo), String((p as any).descripcion)]));


        this.dataPermisos = this.mapearPermisos(permisos, feligreses, ministros, mapParroquias);

        const idsFeligres = this.extraerIdsFeligresDePermisos(permisos);
        const idsMinistros = this.extraerIdsMinistrosDePermisos(permisos);

        this.precargarFeligresFaltantes(idsFeligres);
        this.precargarMinistrosFaltantes(idsMinistros);

        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.alertas.toast('error', 'Error al cargar permisos de matrimonio');
        this.dataPermisos = [];
        this.totalRecords = 0;
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cargarPermisos();
  }

  nuevo(): void {
    this.router.navigate(['/sacramentos/permisos/formulario-permiso-matrimonio']);
  }

  editar(item: Permisos): void {
    this.router.navigate(['/sacramentos/permisos/editar-permiso-matrimonio', item.id]);
  }

  eliminar(item: Permisos): void {
    const mensaje = `¿Deseas eliminar el permiso de ${item.tipo_sacramento}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.permisosService.eliminarPermiso(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Permiso eliminado correctamente');

          if (this.dataPermisos.length === 1 && this.pageIndex > 0) this.pageIndex--;

          this.cargarPermisos();
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo eliminar el permiso');
        }
      });
    });
  }

  buscar(): void {
    this.pageIndex = 0;
    this.cargarPermisos();
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.pageIndex = 0;
    this.cargarPermisos();
  }


  private toNumber(v: any): number {
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  }

  private mapearPermisos(
    permisos: Permisos[],
    feligreses: Feligres[],
    ministros: Ministro[],
    mapParroquias: Map<string, string>,
  ): PermisoMatrimonio[] {

    const mapaFeligres = new Map<number, Feligres>(feligreses.map(f => [Number((f as any).id), f]));
    const mapaMinistro = new Map<number, Ministro>(ministros.map(m => [Number((m as any).id), m]));

    const nombreFeligres = (id: number | null): string | null => {
      if (!id) return null;

      if (this.feligresCache.has(id)) return this.feligresCache.get(id)!;

      const f = mapaFeligres.get(id);
      return f ? `${(f as any).nombres ?? ''} ${(f as any).apellidos ?? ''}`.trim() : String(id);
    };

    const nombreMinistro = (id: number | null): string => {
      if (!id) return '';

      if (this.ministroCache.has(id)) return this.ministroCache.get(id)!;

      const m = mapaMinistro.get(id);
      return m ? `${(m as any).nombres ?? ''} ${(m as any).apellidos ?? ''}`.trim() : String(id);
    };

    const descParroquia = (codigo: any) => {
      if (codigo === null || codigo === undefined) return '';
      const key = String(codigo).trim();
      if (!key) return '';
      return mapParroquias.get(key) ?? key;
    };

    return (permisos ?? []).map((p: any) => {
      const c1 = this.toNumber(p.persona_sacramento1) || null;
      const c2 = this.toNumber(p.persona_sacramento2) || null;

      const padre = this.toNumber(p.padre1) || null;
      const madre = this.toNumber(p.madre1) || null;

      const parroco = this.toNumber(p.parroco_destino) || null;

      const parroquiaCodigo: string | null =
        p.parroquia_destino ?? p.parroquiaDestino ?? p.parroquia ?? null;

      return {
        ...p,

        parroquia_destino_codigo: parroquiaCodigo,
        parroquia_destino: descParroquia(parroquiaCodigo),

        persona_sacramento1: nombreFeligres(c1) ?? String(c1 ?? ''),
        persona_sacramento1_id: c1,

        persona_sacramento2: c2 ? (nombreFeligres(c2) ?? String(c2)) : null,
        persona_sacramento2_id: c2,

        padre1: nombreFeligres(padre),
        padre1_id: padre,

        madre1: nombreFeligres(madre),
        madre1_id: madre,

        parroco_destino: nombreMinistro(parroco),
        parroco_destino_id: parroco,
      } as PermisoMatrimonio;
    });
  }

  private extraerIdsFeligresDePermisos(permisos: any[]): number[] {
    const ids: number[] = [];
    const push = (v: any) => {
      const n = this.toNumber(v);
      if (n) ids.push(n);
    };

    for (const p of (permisos ?? [])) {
      push(p.persona_sacramento1);
      push(p.persona_sacramento2);
      push(p.padre1);
      push(p.madre1);

    }

    return Array.from(new Set(ids));
  }

  private extraerIdsMinistrosDePermisos(permisos: any[]): number[] {
    const ids: number[] = [];
    const push = (v: any) => {
      const n = this.toNumber(v);
      if (n) ids.push(n);
    };

    for (const p of (permisos ?? [])) {
      push(p.parroco_destino);
    }

    return Array.from(new Set(ids));
  }

  private precargarFeligresFaltantes(ids: number[]) {
    const unicos = Array.from(new Set(ids))
      .filter(id => id && !this.feligresCache.has(id));

    const faltan: number[] = [];
    for (const id of unicos) {
      const local = this.mapaFeligres.get(id);
      if (local) {
        this.feligresCache.set(id, `${(local as any).nombres ?? ''} ${(local as any).apellidos ?? ''}`.trim());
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
    const unicos = Array.from(new Set(ids))
      .filter(id => id && !this.ministroCache.has(id));

    const faltan: number[] = [];
    for (const id of unicos) {
      const local = this.mapaMinistro.get(id);
      if (local) {
        this.ministroCache.set(id, `${(local as any).nombres ?? ''} ${(local as any).apellidos ?? ''}`.trim());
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
        next: (m: any) => {
          const nombre = `${m?.nombres ?? ''} ${m?.apellidos ?? ''}`.trim() || String(id);
          this.ministroCache.set(id, nombre);
          this.refrescarNombresDesdeCache();
        },
        error: () => { }
      });
    });
  }

  private refrescarNombresDesdeCache(): void {
    this.dataPermisos = (this.dataPermisos ?? []).map(row => {
      const c1 = row.persona_sacramento1_id ?? null;
      const c2 = row.persona_sacramento2_id ?? null;

      const padre = row.padre1_id ?? null;
      const madre = row.madre1_id ?? null;

      const parroco = row.parroco_destino_id ?? null;

      return {
        ...row,
        persona_sacramento1: c1 ? (this.feligresCache.get(c1) ?? row.persona_sacramento1) : row.persona_sacramento1,
        persona_sacramento2: c2 ? (this.feligresCache.get(c2) ?? row.persona_sacramento2) : row.persona_sacramento2,

        padre1: padre ? (this.feligresCache.get(padre) ?? row.padre1) : row.padre1,
        madre1: madre ? (this.feligresCache.get(madre) ?? row.madre1) : row.madre1,

        parroco_destino: parroco ? (this.ministroCache.get(parroco) ?? row.parroco_destino) : row.parroco_destino,
      };
    });
  }



  private buildDataFromRow(row: PermisoMatrimonio): PermisoMatrimonialData {
    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];

    const ciudadDestino = (row as any).ciudad_destino ?? '';
    const fechaHoy = new Date();
    const fechaEmision = `Guayaquil, ${fechaHoy.getDate()} de ${meses[fechaHoy.getMonth()]} de ${fechaHoy.getFullYear()}`;

    return {
      fechaEmision,
      parroquiaDestino: row.parroquia_destino ?? '',
      ciudadDestino,
      novio: row.persona_sacramento1 ?? '',
      novia: row.persona_sacramento2 ?? '',
      parrocoDestino: (row.parroco_destino ?? '').toString().trim() || ' ',
      vicarioParroquial: row.vicario_parroquial ?? '',
      vicarioEpiscopal: row.vicario_episcopal ?? '',
    };
  }

  verPdfRow(row: PermisoMatrimonio) {
    const data = this.buildDataFromRow(row);
    this.pdfService.abrirEnNuevaPestanaCertificado('PERMISO_MATRIMONIAL', data);
  }

  descargarPdfRow(row: PermisoMatrimonio) {
    const data = this.buildDataFromRow(row);
    this.pdfService.descargarCertificado(
      'PERMISO_MATRIMONIAL',
      data,
      `permiso-matrimonial-${row.id}.pdf`
    );
  }
}

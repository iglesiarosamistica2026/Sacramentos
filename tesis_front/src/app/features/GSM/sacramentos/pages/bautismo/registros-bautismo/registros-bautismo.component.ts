import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { forkJoin } from 'rxjs';

import { Sacramento } from '../../../models/sacramentos';
import { SacramentosService } from '../../../services/sacramentos.service';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';

import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';

import { CertificadoBautismoData } from 'src/app/shared/pdf/templates/certificadoBautismo.template';
import { PdfService } from 'src/app/shared/pdf/services/pdf.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { PageEvent } from '@angular/material/paginator';

type SacramentoBautizo = Omit<
  Sacramento,
  | 'persona_sacramento1'
  | 'padre1'
  | 'madre1'
  | 'padrino1'
  | 'padrino2'
  | 'madrina1'
  | 'madrina2'
  | 'ministro_sacramento'
> & {
  persona_sacramento1: string;
  persona_sacramento1_id: number | null;

  padre1_id: number | null;
  madre1_id: number | null;

  padre1: string | null;
  madre1: string | null;

  padrino1_id?: number | null;
  padrino2_id?: number | null;
  madrina1_id?: number | null;
  madrina2_id?: number | null;

  padrino1: string | null;
  padrino2: string | null;
  madrina1: string | null;
  madrina2: string | null;

  ministro_sacramento: string | null;
  ministro_sacramento_id: number | null;

  lugar_sacramento_codigo: string | null;
  ciudad_sacramento_codigo: string | null;
  provincia_sacramento_codigo: string | null;
};

@Component({
  selector: 'app-registros-bautismo',
  templateUrl: './registros-bautismo.component.html',
  styleUrls: ['./registros-bautismo.component.css']
})
export class RegistrosBautismoComponent implements OnInit {

  columnsConfig = [
    { key: 'id', label: 'ID' },
    { key: 'tipo_sacramento', label: 'Sacramento' },
    { key: 'fecha_sacramento', label: 'Fecha' },
    { key: 'persona_sacramento1', label: 'Feligrés' },
    { key: 'lugar_sacramento', label: 'Parroquia' },
    { key: 'ministro_sacramento', label: 'Ministro' },
    { key: 'ciudad_sacramento', label: 'Ciudad' },
    { key: 'provincia_sacramento', label: 'Provincia' },
    { key: 'padre1', label: 'Padre' },
    { key: 'madre1', label: 'Madre' },
    { key: 'padrino1', label: 'Padrino1' },
    { key: 'padrino2', label: 'Padrino2' },
    { key: 'madrina1', label: 'Madrina1' },
    { key: 'madrina2', label: 'Madrina2' },
    { key: 'numero', label: 'Número parroquial' },
    { key: 'tomo_p', label: 'Tomo parroquial' },
    { key: 'pagina_p', label: 'Página parroquial' },
    { key: 'anio', label: 'Año' },
    { key: 'tomo', label: 'Tomo' },
    { key: 'pagina', label: 'Página' },
    { key: 'acta', label: 'Acta' },
    { key: 'lugar_reg_civil', label: 'Registro civil' },
    { key: 'detalle_nm', label: 'Nota Marginal' },
    { key: 'vicario_episcopal', label: 'Pie de Firma' },
    { key: 'vicario_parroquial', label: 'Párroco' },

    { key: 'acciones', label: 'Acciones' },
  ];

  dataSacramentos: SacramentoBautizo[] = [];

  searchTerm = '';
  loading = false;

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

  private mapaFeligres = new Map<number, Feligres>();
  private mapaMinistro = new Map<number, Ministro>();
  private mapaCantones = new Map<string, string>();

  private feligresCache = new Map<number, string>();
  private ministroCache = new Map<number, string>();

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
    private sacramentoService: SacramentosService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private alertas: AlertasService,
    private router: Router,
    private pdfService: PdfService,
    private parametrosService: MantenimientoService,
  ) { }

  ngOnInit(): void {
    this.cargarSacramentos();
  }

  private cargarSacramentos(): void {
    this.loading = true;

    const page = this.pageIndex + 1;
    const limit = this.pageSize;

    const feligres = this.searchTerm.trim() ? this.searchTerm.trim() : undefined;

    forkJoin({
      sacramentosResp: this.sacramentoService.listarSacramentos({ tipo: 'Bautismo', feligres, page, limit }),

      feligresResp: this.feligresService.listarFeligres({ page: 1, limit: 2000 }),
      ministrosResp: this.ministroService.listarMinistros({ page: 1, limit: 2000 }),

      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 2000 }),
      ciudadesResp: this.parametrosService.listarParametros({ tipos: 'Cantones', page: 1, limit: 2000 }),
      provinciasResp: this.parametrosService.listarParametros({ tipos: 'Provincias', page: 1, limit: 2000 }),
    }).subscribe({
      next: ({ sacramentosResp, feligresResp, ministrosResp, parroquiasResp, ciudadesResp, provinciasResp }) => {

        const sacramentos = sacramentosResp?.data ?? [];
        this.totalRecords = sacramentosResp?.total ?? 0;

        const feligreses = feligresResp?.data ?? [];
        const ministros = ministrosResp?.data ?? [];

        this.mapaFeligres = new Map(feligreses.map(f => [Number(f.id), f]));
        this.mapaMinistro = new Map(ministros.map(m => [Number(m.id), m]));

        const parroquias = parroquiasResp?.data ?? [];
        const ciudades = ciudadesResp?.data ?? [];
        const provincias = provinciasResp?.data ?? [];

        const mapParroquias = new Map(parroquias.map(p => [p.codigo, p.descripcion]));
        const mapCiudades = new Map(ciudades.map(p => [p.codigo, p.descripcion]));
        const mapProvincias = new Map(provincias.map(p => [p.codigo, p.descripcion]));
        this.mapaCantones = mapCiudades;

        this.dataSacramentos = this.mapearSacramentos(
          sacramentos,
          feligreses,
          ministros,
          mapParroquias,
          mapCiudades,
          mapProvincias
        );
        const idsFeligres = this.extraerIdsFeligresDeSacramentos(sacramentos);
        const idsMinistros = this.extraerIdsMinistrosDeSacramentos(sacramentos);

        this.precargarFeligresFaltantes(idsFeligres);
        this.precargarMinistrosFaltantes(idsMinistros);

        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.alertas.toast('error', 'Error al cargar bautizos');
        this.dataSacramentos = [];
        this.totalRecords = 0;
      }
    });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cargarSacramentos();
  }

  buscar(): void {
    this.pageIndex = 0;
    this.cargarSacramentos();
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.pageIndex = 0;
    this.cargarSacramentos();
  }

  private toNumber(v: any): number {
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  }

  private mapearSacramentos(
    sacramentos: Sacramento[],
    feligreses: Feligres[],
    ministros: Ministro[],
    mapParroquias: Map<string, string>,
    mapCiudades: Map<string, string>,
    mapProvincias: Map<string, string>,
  ): SacramentoBautizo[] {

    const mapaFeligres = new Map<number, Feligres>(feligreses.map(f => [Number(f.id), f]));
    const mapaMinistro = new Map<number, Ministro>(ministros.map(m => [Number(m.id), m]));

    const nombreFeligres = (id: number | null) => {
      if (!id) return null;

      if (this.feligresCache.has(id)) return this.feligresCache.get(id)!;
      const f = mapaFeligres.get(id);
      return f ? `${f.nombres} ${f.apellidos}` : String(id);
    };

    const nombreMinistro = (id: number | null) => {
      if (!id) return null;

      if (this.ministroCache.has(id)) return this.ministroCache.get(id)!;

      const m = mapaMinistro.get(id);
      return m ? `${m.nombres} ${m.apellidos}` : String(id);
    };

    const desc = (codigo: string | null, mapa: Map<string, string>) =>
      codigo ? (mapa.get(codigo) ?? codigo) : '';

    return (sacramentos ?? []).map((s: any) => {
      const p1 = this.toNumber(s.persona_sacramento1) || null;
      const padre = this.toNumber(s.padre1) || null;
      const madre = this.toNumber(s.madre1) || null;

      const padrino1 = this.toNumber(s.padrino1) || null;
      const padrino2 = this.toNumber(s.padrino2) || null;
      const madrina1 = this.toNumber(s.madrina1) || null;
      const madrina2 = this.toNumber(s.madrina2) || null;

      const ministro = this.toNumber(s.ministro_sacramento) || null;

      return {
        ...s,

        persona_sacramento1: nombreFeligres(p1) ?? String(p1),
        persona_sacramento1_id: p1,

        padre1_id: padre,
        madre1_id: madre,

        padre1: nombreFeligres(padre),
        madre1: nombreFeligres(madre),

        padrino1_id: padrino1,
        padrino2_id: padrino2,
        madrina1_id: madrina1,
        madrina2_id: madrina2,

        padrino1: nombreFeligres(padrino1),
        padrino2: nombreFeligres(padrino2),
        madrina1: nombreFeligres(madrina1),
        madrina2: nombreFeligres(madrina2),

        ministro_sacramento: nombreMinistro(ministro),
        ministro_sacramento_id: ministro,

        lugar_sacramento_codigo: s.lugar_sacramento ?? null,
        ciudad_sacramento_codigo: s.ciudad_sacramento ?? null,
        provincia_sacramento_codigo: s.provincia_sacramento ?? null,

        lugar_sacramento: desc(s.lugar_sacramento, mapParroquias),
        ciudad_sacramento: desc(s.ciudad_sacramento, mapCiudades),
        provincia_sacramento: desc(s.provincia_sacramento, mapProvincias),
      } as SacramentoBautizo;
    });
  }


  private extraerIdsFeligresDeSacramentos(sacramentos: any[]): number[] {
    const ids: number[] = [];
    const push = (v: any) => {
      const n = this.toNumber(v);
      if (n) ids.push(n);
    };

    for (const s of (sacramentos ?? [])) {
      push(s.persona_sacramento1);
      push(s.padre1);
      push(s.madre1);
      push(s.padrino1);
      push(s.padrino2);
      push(s.madrina1);
      push(s.madrina2);
    }

    return Array.from(new Set(ids));
  }

  private extraerIdsMinistrosDeSacramentos(sacramentos: any[]): number[] {
    const ids: number[] = [];
    for (const s of (sacramentos ?? [])) {
      const n = this.toNumber(s.ministro_sacramento);
      if (n) ids.push(n);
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
        this.feligresCache.set(id, `${local.nombres} ${local.apellidos}`.trim());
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
          const f: Feligres = resp?.data ?? resp;
          const nombre = `${f?.nombres ?? ''} ${f?.apellidos ?? ''}`.trim() || String(id);
          this.feligresCache.set(id, nombre);
          this.mapaFeligres.set(Number(f.id ?? id), f);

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
        this.ministroCache.set(id, `${local.nombres} ${local.apellidos}`.trim());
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
    this.dataSacramentos = (this.dataSacramentos ?? []).map(row => {
      const p1 = row.persona_sacramento1_id ?? null;
      const padre = (row as any).padre1_id ?? null;
      const madre = (row as any).madre1_id ?? null;

      const pad1 = (row as any).padrino1_id ?? null;
      const pad2 = (row as any).padrino2_id ?? null;
      const mad1 = (row as any).madrina1_id ?? null;
      const mad2 = (row as any).madrina2_id ?? null;

      const min = row.ministro_sacramento_id ?? null;

      return {
        ...row,
        persona_sacramento1: p1 ? (this.feligresCache.get(p1) ?? row.persona_sacramento1) : row.persona_sacramento1,
        padre1: padre ? (this.feligresCache.get(padre) ?? row.padre1) : row.padre1,
        madre1: madre ? (this.feligresCache.get(madre) ?? row.madre1) : row.madre1,

        padrino1: pad1 ? (this.feligresCache.get(pad1) ?? row.padrino1) : row.padrino1,
        padrino2: pad2 ? (this.feligresCache.get(pad2) ?? row.padrino2) : row.padrino2,
        madrina1: mad1 ? (this.feligresCache.get(mad1) ?? row.madrina1) : row.madrina1,
        madrina2: mad2 ? (this.feligresCache.get(mad2) ?? row.madrina2) : row.madrina2,

        ministro_sacramento: min ? (this.ministroCache.get(min) ?? row.ministro_sacramento) : row.ministro_sacramento,
      };
    });
  }

  nuevo(): void {
    this.router.navigate(['/sacramentos/sacramento/formulario-bautizo']);
  }

  editar(item: Sacramento): void {
    this.router.navigate(['/sacramentos/sacramento/editar-bautizo', item.id]);
  }

  eliminar(item: Sacramento): void {
    const mensaje = `¿Deseas eliminar el sacramento ${item.tipo_sacramento}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.sacramentoService.eliminarSacramento(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Registro eliminado correctamente');

          if (this.dataSacramentos.length === 1 && this.pageIndex > 0) {
            this.pageIndex--;
          }

          this.cargarSacramentos();
        },
        error: err => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo eliminar el registro');
        }
      });
    });
  }


  private descCodigo(codigo: any, mapa: Map<string, string>): string {
    if (codigo === null || codigo === undefined) return '';
    const key = String(codigo).trim();
    if (!key) return '';
    return mapa.get(key) ?? key;
  }

  private formatFechaLarga(fechaISO: string): string {
    if (!fechaISO) return '';
    const [y, m, d] = fechaISO.split('-').map(Number);
    const date = new Date(y, (m ?? 1) - 1, d ?? 1);

    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];
    return `${date.getDate()} de ${meses[date.getMonth()]} de ${date.getFullYear()}`;
  }

  private padrinosDe(row: SacramentoBautizo): string[] {
    return [
      row.padrino1,
      row.padrino2,
      row.madrina1,
      row.madrina2
    ].filter((x): x is string => !!x && x.trim().length > 0);
  }

  verPdfRow(row: SacramentoBautizo) {
    const data = this.buildDataBautismoFromRow(row);
    this.pdfService.abrirEnNuevaPestanaCertificado('CERTIFICADO_BAUTISMO', data);
  }

  descargarPdfRow(row: SacramentoBautizo) {
    const data = this.buildDataBautismoFromRow(row);
    this.pdfService.descargarCertificado(
      'CERTIFICADO_BAUTISMO',
      data,
      `certificado-bautismo-${row.id}.pdf`
    );
  }

  private buildDataBautismoFromRow(row: SacramentoBautizo): CertificadoBautismoData {
    const fel = row.persona_sacramento1_id ? this.mapaFeligres.get(row.persona_sacramento1_id) : undefined;
    const cedula =
      (fel as any)?.cedula ??
      (fel as any)?.cedula_identidad ??
      (fel as any)?.identificacion ??
      '';

    const fechaNacISO =
      (fel as any)?.fecha_nacimiento ??
      (fel as any)?.fechaNacimiento ??
      '';

    const ciudadNac =
      (fel as any)?.ciudad_nacimiento ??
      (fel as any)?.lugar_nacimiento ??
      '';

    const fechaHoy = new Date();
    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];
    const fechaEmision = `Guayaquil, ${fechaHoy.getDate()} de ${meses[fechaHoy.getMonth()]} de ${fechaHoy.getFullYear()}`;

    return {
      fechaEmision,
      parroquiaNombre: row.lugar_sacramento ?? '',
      feligres: row.persona_sacramento1 ?? '',
      registroParroquial: {
        numero: String((row as any).numero ?? ''),
        tomo: String((row as any).tomo_p ?? ''),
        pagina: String((row as any).pagina_p ?? ''),
      },

      registroCivil: {
        anio: String((row as any).anio ?? ''),
        tomo: String((row as any).tomo ?? ''),
        pagina: String((row as any).pagina ?? ''),
        acta: String((row as any).acta ?? ''),
        lugar: String((row as any).lugar_reg_civil ?? ''),
      },


      notaMarginal: row.detalle_nm ?? '',

      fechaBautismo: this.formatFechaLarga(row.fecha_sacramento),
      sacerdoteBautiza: row.ministro_sacramento ?? '',

      nacimiento: {
        lugar: this.descCodigo(ciudadNac, this.mapaCantones),
        fecha: fechaNacISO ? this.formatFechaLarga(String(fechaNacISO).slice(0, 10)) : '',
        cedula: cedula
      },

      padres: {
        padre: row.padre1 ?? '',
        madre: row.madre1 ?? ''
      },

      padrinos: this.padrinosDe(row),

      vicarioParroquial: String((row as any).vicario_parroquial ?? ''),
      vicarioEpiscopal: String((row as any).vicario_episcopal ?? ''),
    };
  }
}

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { catchError, forkJoin, map, of, tap } from 'rxjs';

import { SacramentosService } from '../../../services/sacramentos.service';
import { Sacramento } from '../../../models/sacramentos';
import { AlertasService } from 'src/app/core/services/alertas.service';

import { CertificadoMatrimonioData } from 'src/app/shared/pdf/templates/certificado-matrimonio.template';
import { PdfService } from 'src/app/shared/pdf/services/pdf.service';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';

type SacramentoMatrimonioRow = Omit<
  Sacramento,
  | 'persona_sacramento1'
  | 'persona_sacramento2'
  | 'padre1'
  | 'madre1'
  | 'padre2'
  | 'madre2'
  | 'padrino1'
  | 'padrino2'
  | 'madrina1'
  | 'madrina2'
  | 'testigo1'
  | 'testigo2'
  | 'ministro_sacramento'
> & {
  persona_sacramento1: string;
  persona_sacramento1_id: number | null;

  persona_sacramento2: string;
  persona_sacramento2_id: number | null;

  padre1: string | null;
  padre1_id: number | null;
  madre1: string | null;
  madre1_id: number | null;

  padre2: string | null;
  padre2_id: number | null;
  madre2: string | null;
  madre2_id: number | null;

  padrino1: string | null;
  padrino1_id: number | null;
  padrino2: string | null;
  padrino2_id: number | null;

  madrina1: string | null;
  madrina1_id: number | null;
  madrina2: string | null;
  madrina2_id: number | null;

  testigo1: string | null;
  testigo1_id: number | null;
  testigo2: string | null;
  testigo2_id: number | null;

  ministro_sacramento: string | null;
  ministro_sacramento_id: number | null;

  lugar_sacramento_codigo: string | null;
  ciudad_sacramento_codigo: string | null;
  provincia_sacramento_codigo: string | null;
};

@Component({
  selector: 'app-registros-matrimonio',
  templateUrl: './registros-matrimonio.component.html',
  styleUrls: ['./registros-matrimonio.component.css']
})
export class RegistrosMatrimonioComponent implements OnInit {

  columnsConfig = [
    { key: 'id', label: 'ID' },
    { key: 'tipo_sacramento', label: 'Sacramento' },
    { key: 'fecha_sacramento', label: 'Fecha' },
    { key: 'lugar_sacramento', label: 'Parroquia' },
    { key: 'ministro_sacramento', label: 'Ministro' },
    { key: 'ciudad_sacramento', label: 'Ciudad' },
    { key: 'provincia_sacramento', label: 'Provincia' },

    { key: 'persona_sacramento1', label: 'Novio' },
    { key: 'padre1', label: 'Padre Novio' },
    { key: 'madre1', label: 'Madre Novio' },

    { key: 'persona_sacramento2', label: 'Novia' },
    { key: 'padre2', label: 'Padre Novia' },
    { key: 'madre2', label: 'Madre Novia' },

    { key: 'padrino1', label: 'Padrino 1' },
    { key: 'padrino2', label: 'Padrino 2' },
    { key: 'madrina1', label: 'Madrina 1' },
    { key: 'madrina2', label: 'Madrina 2' },

    { key: 'testigo1', label: 'Testigo 1' },
    { key: 'testigo2', label: 'Testigo 2' },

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
    { key: 'fecha_nm', label: 'Fecha' },
    { key: 'lugar_nm', label: 'Lugar' },

    { key: 'acciones', label: 'Acciones' },
  ];

  dataSacramentos: SacramentoMatrimonioRow[] = [];
  searchTerm = '';
  loading = false;

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

  private mapaFeligres = new Map<number, Feligres>();
  private mapaMinistro = new Map<number, Ministro>();

  private feligresCache = new Map<number, string>();
  private ministroCache = new Map<number, string>();

  private mapParroquias = new Map<string, string>();
  private mapCiudades = new Map<string, string>();
  private mapProvincias = new Map<string, string>();

  private mapaBautismoPorPersona = new Map<number, { parroquia: string; fecha: string }>();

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
    private alertas: AlertasService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private parametrosService: MantenimientoService,
    private router: Router,
    private pdfService: PdfService
  ) { }

  ngOnInit(): void {
    this.cargarSacramentos();
  }

  private toNumber(v: any): number {
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  }

  cargarSacramentos(): void {
    this.loading = true;

    const page = this.pageIndex + 1;
    const limit = this.pageSize;
    const feligres = this.searchTerm.trim() ? this.searchTerm.trim() : undefined;

    forkJoin({
      matrimoniosResp: this.sacramentoService.listarSacramentos({ tipo: 'Matrimonio', feligres, page, limit }),

      feligresResp: this.feligresService.listarFeligres({ page: 1, limit: 2000 }),
      ministrosResp: this.ministroService.listarMinistros({ page: 1, limit: 2000 }),

      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 2000 }),
      ciudadesResp: this.parametrosService.listarParametros({ tipos: 'Cantones', page: 1, limit: 2000 }),
      provinciasResp: this.parametrosService.listarParametros({ tipos: 'Provincias', page: 1, limit: 2000 }),
    }).subscribe({
      next: ({ matrimoniosResp, feligresResp, ministrosResp, parroquiasResp, ciudadesResp, provinciasResp }) => {

        const matrimonios = matrimoniosResp?.data ?? [];
        this.totalRecords = matrimoniosResp?.total ?? 0;

        const feligreses = feligresResp?.data ?? [];
        const ministros = ministrosResp?.data ?? [];

        this.mapaFeligres = new Map(feligreses.map(f => [Number(f.id), f]));
        this.mapaMinistro = new Map(ministros.map(m => [Number(m.id), m]));

        const parroquias = parroquiasResp?.data ?? [];
        const ciudades = ciudadesResp?.data ?? [];
        const provincias = provinciasResp?.data ?? [];

        this.mapParroquias = new Map(parroquias.map(p => [String(p.codigo).trim(), p.descripcion]));
        this.mapCiudades = new Map(ciudades.map(p => [String(p.codigo).trim(), p.descripcion]));
        this.mapProvincias = new Map(provincias.map(p => [String(p.codigo).trim(), p.descripcion]));

        this.dataSacramentos = this.mapearSacramentos(
          matrimonios,
          feligreses,
          ministros,
          this.mapParroquias,
          this.mapCiudades,
          this.mapProvincias
        );

        const idsFel = this.extraerIdsFeligres(matrimonios);
        const idsMin = this.extraerIdsMinistros(matrimonios);

        this.precargarFeligresFaltantes(idsFel);
        this.precargarMinistrosFaltantes(idsMin);


        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.alertas.toast('error', 'Error al cargar registros de matrimonio');
        this.dataSacramentos = [];
        this.totalRecords = 0;
      }
    });
  }

  private mapearSacramentos(
    sacramentos: Sacramento[],
    feligreses: Feligres[],
    ministros: Ministro[],
    mapParroquias: Map<string, string>,
    mapCiudades: Map<string, string>,
    mapProvincias: Map<string, string>,
  ): SacramentoMatrimonioRow[] {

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
      codigo ? (mapa.get(String(codigo).trim()) ?? codigo) : '';

    return (sacramentos ?? []).map((s: any) => {
      const novio = this.toNumber(s.persona_sacramento1) || null;
      const novia = this.toNumber(s.persona_sacramento2) || null;

      const padre1 = this.toNumber(s.padre1) || null;
      const madre1 = this.toNumber(s.madre1) || null;
      const padre2 = this.toNumber(s.padre2) || null;
      const madre2 = this.toNumber(s.madre2) || null;

      const padrino1 = this.toNumber(s.padrino1) || null;
      const padrino2 = this.toNumber(s.padrino2) || null;
      const madrina1 = this.toNumber(s.madrina1) || null;
      const madrina2 = this.toNumber(s.madrina2) || null;

      const testigo1 = this.toNumber(s.testigo1) || null;
      const testigo2 = this.toNumber(s.testigo2) || null;

      const ministro = this.toNumber(s.ministro_sacramento) || null;

      return {
        ...s,

        persona_sacramento1: nombreFeligres(novio) ?? String(novio),
        persona_sacramento1_id: novio,

        persona_sacramento2: nombreFeligres(novia) ?? String(novia),
        persona_sacramento2_id: novia,

        padre1: nombreFeligres(padre1),
        padre1_id: padre1,

        madre1: nombreFeligres(madre1),
        madre1_id: madre1,

        padre2: nombreFeligres(padre2),
        padre2_id: padre2,

        madre2: nombreFeligres(madre2),
        madre2_id: madre2,

        padrino1: nombreFeligres(padrino1),
        padrino1_id: padrino1,

        padrino2: nombreFeligres(padrino2),
        padrino2_id: padrino2,

        madrina1: nombreFeligres(madrina1),
        madrina1_id: madrina1,

        madrina2: nombreFeligres(madrina2),
        madrina2_id: madrina2,

        testigo1: nombreFeligres(testigo1),
        testigo1_id: testigo1,

        testigo2: nombreFeligres(testigo2),
        testigo2_id: testigo2,

        ministro_sacramento: nombreMinistro(ministro),
        ministro_sacramento_id: ministro,

        lugar_sacramento_codigo: s.lugar_sacramento ?? null,
        ciudad_sacramento_codigo: s.ciudad_sacramento ?? null,
        provincia_sacramento_codigo: s.provincia_sacramento ?? null,

        lugar_sacramento: desc(s.lugar_sacramento, mapParroquias),
        ciudad_sacramento: desc(s.ciudad_sacramento, mapCiudades),
        provincia_sacramento: desc(s.provincia_sacramento, mapProvincias),
      } as SacramentoMatrimonioRow;
    });
  }

  private extraerIdsFeligres(rows: any[]): number[] {
    const ids: number[] = [];
    const push = (v: any) => {
      const n = this.toNumber(v);
      if (n) ids.push(n);
    };

    for (const s of (rows ?? [])) {
      push(s.persona_sacramento1);
      push(s.persona_sacramento2);

      push(s.padre1); push(s.madre1);
      push(s.padre2); push(s.madre2);

      push(s.padrino1); push(s.padrino2);
      push(s.madrina1); push(s.madrina2);

      push(s.testigo1); push(s.testigo2);
    }

    return Array.from(new Set(ids));
  }

  private extraerIdsMinistros(rows: any[]): number[] {
    const ids: number[] = [];
    for (const s of (rows ?? [])) {
      const n = this.toNumber(s.ministro_sacramento);
      if (n) ids.push(n);
    }
    return Array.from(new Set(ids));
  }

  private precargarFeligresFaltantes(ids: number[]) {
    const unicos = Array.from(new Set(ids)).filter(id => id && !this.feligresCache.has(id));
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
          const f: any = resp?.data ?? resp;
          const nombre = `${f?.nombres ?? ''} ${f?.apellidos ?? ''}`.trim() || String(id);
          this.feligresCache.set(id, nombre);

          const fid = Number(f?.id ?? id);
          this.mapaFeligres.set(fid, f);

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
      const novio = row.persona_sacramento1_id ?? null;
      const novia = row.persona_sacramento2_id ?? null;

      const padre1 = (row as any).padre1_id ?? null;
      const madre1 = (row as any).madre1_id ?? null;
      const padre2 = (row as any).padre2_id ?? null;
      const madre2 = (row as any).madre2_id ?? null;

      const pad1 = (row as any).padrino1_id ?? null;
      const pad2 = (row as any).padrino2_id ?? null;
      const mad1 = (row as any).madrina1_id ?? null;
      const mad2 = (row as any).madrina2_id ?? null;

      const t1 = (row as any).testigo1_id ?? null;
      const t2 = (row as any).testigo2_id ?? null;

      const min = row.ministro_sacramento_id ?? null;

      return {
        ...row,

        persona_sacramento1: novio ? (this.feligresCache.get(novio) ?? row.persona_sacramento1) : row.persona_sacramento1,
        persona_sacramento2: novia ? (this.feligresCache.get(novia) ?? row.persona_sacramento2) : row.persona_sacramento2,

        padre1: padre1 ? (this.feligresCache.get(padre1) ?? row.padre1) : row.padre1,
        madre1: madre1 ? (this.feligresCache.get(madre1) ?? row.madre1) : row.madre1,

        padre2: padre2 ? (this.feligresCache.get(padre2) ?? row.padre2) : row.padre2,
        madre2: madre2 ? (this.feligresCache.get(madre2) ?? row.madre2) : row.madre2,

        padrino1: pad1 ? (this.feligresCache.get(pad1) ?? row.padrino1) : row.padrino1,
        padrino2: pad2 ? (this.feligresCache.get(pad2) ?? row.padrino2) : row.padrino2,
        madrina1: mad1 ? (this.feligresCache.get(mad1) ?? row.madrina1) : row.madrina1,
        madrina2: mad2 ? (this.feligresCache.get(mad2) ?? row.madrina2) : row.madrina2,

        testigo1: t1 ? (this.feligresCache.get(t1) ?? row.testigo1) : row.testigo1,
        testigo2: t2 ? (this.feligresCache.get(t2) ?? row.testigo2) : row.testigo2,

        ministro_sacramento: min ? (this.ministroCache.get(min) ?? row.ministro_sacramento) : row.ministro_sacramento,
      };
    });
  }


  private getBautismoPorPersona$(personaId: number) {
    if (!personaId) return of({ parroquia: '—', fecha: '' });

    const cached = this.mapaBautismoPorPersona.get(personaId);
    if (cached) return of(cached);

    const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

    const formatFecha = (iso?: string | null) => {
      if (!iso) return '';
      const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
      return `${d} de ${meses[(m ?? 1) - 1]} de ${y}`;
    };

    return this.sacramentoService.listarSacramentos({
      tipo: 'Bautismo',
      personaId,
      page: 1,
      limit: 1
    }).pipe(
      map((resp: any) => (resp?.data ?? []) as any[]),
      map((lista: any[]) => {
        if (lista.length === 0) return { parroquia: '—', fecha: '' };

        const b = lista[0];

        const parroquia = b.lugar_sacramento
          ? (this.mapParroquias.get(String(b.lugar_sacramento).trim()) ?? b.lugar_sacramento)
          : '—';

        return { parroquia, fecha: formatFecha(b.fecha_sacramento) };
      }),
      tap(res => this.mapaBautismoPorPersona.set(personaId, res)),
      catchError(() => of({ parroquia: '—', fecha: '' }))
    );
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

  nuevo() {
    this.router.navigate(['/sacramentos/sacramento/formulario-matrimonio']);
  }

  editar(item: Sacramento) {
    this.router.navigate(['/sacramentos/sacramento/editar-matrimonio', item.id]);
  }

  eliminar(item: Sacramento) {
    const mensaje = `¿Deseas eliminar el sacramento ${item.tipo_sacramento}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.sacramentoService.eliminarSacramento(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Registro eliminado correctamente');
          if (this.dataSacramentos.length === 1 && this.pageIndex > 0) this.pageIndex--;
          this.cargarSacramentos();
        },
        error: err => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo eliminar el registro');
        }
      });
    });
  }

  private buildDataMatrimonioFromRow(
    row: SacramentoMatrimonioRow,
    bautNovio?: { parroquia: string; fecha: string },
    bautNovia?: { parroquia: string; fecha: string },
  ): CertificadoMatrimonioData {
    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];

    const formatFecha = (iso?: string | null): string => {
      if (!iso) return '';
      const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
      return `${d} de ${meses[(m ?? 1) - 1]} de ${y}`;
    };

    const testigos = [row.testigo1, row.testigo2]
      .filter((x): x is string => !!x && x.trim().length > 0);

    const padrinosBoda =
      [row.padrino1, row.padrino2, row.madrina1, row.madrina2]
        .filter((x): x is string => !!x && x.trim().length > 0)
        .join(', ') || '—';

    const fechaHoy = new Date();
    const fechaEmision = `Guayaquil, ${fechaHoy.getDate()} de ${meses[fechaHoy.getMonth()]} de ${fechaHoy.getFullYear()}`;

    const bNovio = bautNovio ?? { parroquia: '—', fecha: '' };
    const bNovia = bautNovia ?? { parroquia: '—', fecha: '' };

    return {
      parroquiaNombre: row.lugar_sacramento ?? '',
      fechaEmision,
      fechaexpedicion: `Se expide en Guayaquil, a ${formatFecha(row.fecha_sacramento)}`,

      registroMatrimonio: {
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

      observacion: String((row as any).detalle_nm ?? ''),

      fechaMatrimonio: formatFecha(row.fecha_sacramento),
      sacerdoteAsiste: row.ministro_sacramento ?? '',

      novio: {
        nombre: row.persona_sacramento1,
        parroquiaBautizo: bNovio.parroquia ?? '—',
        padre: row.padre1 ?? '',
        madre: row.madre1 ?? ''
      },

      novia: {
        nombre: row.persona_sacramento2,
        parroquiaBautizo: bNovia.parroquia ?? '—',
        padre: row.padre2 ?? '',
        madre: row.madre2 ?? ''
      },

      testigos,
      padrinosBoda,

      vicarioParroquial: String((row as any).vicario_parroquial ?? ''),
      vicarioEpiscopal: String((row as any).vicario_episcopal ?? ''),
    };
  }

  verPdfRow(row: SacramentoMatrimonioRow) {
    const novioId = row.persona_sacramento1_id ?? 0;
    const noviaId = row.persona_sacramento2_id ?? 0;

    forkJoin({
      bautNovio: this.getBautismoPorPersona$(novioId),
      bautNovia: this.getBautismoPorPersona$(noviaId),

    }).subscribe(({ bautNovio, bautNovia }) => {
      if (novioId) this.mapaBautismoPorPersona.set(novioId, bautNovio);
      if (noviaId) this.mapaBautismoPorPersona.set(noviaId, bautNovia);

      const data = this.buildDataMatrimonioFromRow(row, bautNovio, bautNovia);
      this.pdfService.abrirEnNuevaPestanaCertificado('CERTIFICADO_MATRIMONIO', data);
    });
  }

  descargarPdfRow(row: SacramentoMatrimonioRow) {
    const novioId = row.persona_sacramento1_id ?? 0;
    const noviaId = row.persona_sacramento2_id ?? 0;

    forkJoin({
      bautNovio: this.getBautismoPorPersona$(novioId),
      bautNovia: this.getBautismoPorPersona$(noviaId),

    }).subscribe(({ bautNovio, bautNovia }) => {
      if (novioId) this.mapaBautismoPorPersona.set(novioId, bautNovio);
      if (noviaId) this.mapaBautismoPorPersona.set(noviaId, bautNovia);

      const data = this.buildDataMatrimonioFromRow(row, bautNovio, bautNovia);
      this.pdfService.descargarCertificado(
        'CERTIFICADO_MATRIMONIO',
        data,
        `certificado-matrimonio-${row.id}.pdf`
      );
    });
  }
}

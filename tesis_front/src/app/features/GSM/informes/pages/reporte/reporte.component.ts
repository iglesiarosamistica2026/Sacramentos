import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import * as XLSX from 'xlsx';

import { AlertasService } from 'src/app/core/services/alertas.service';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';

import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';

import { SacramentosService } from 'src/app/features/GSM/sacramentos/services/sacramentos.service';
import { Sacramento } from 'src/app/features/GSM/sacramentos/models/sacramentos';

import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';

type ColConfig = { key: string; label: string };
type TipoSacramento = 'Bautismo' | 'Comunion' | 'Confirmacion' | 'Matrimonio';

const COLUMNAS_BASE: ColConfig[] = [
  { key: 'id', label: 'ID' },
  { key: 'tipo_sacramento', label: 'Sacramento' },
  { key: 'fecha_sacramento', label: 'Fecha' },
  { key: 'lugar_sacramento', label: 'Parroquia' },
  { key: 'ministro_sacramento', label: 'Ministro' },
  { key: 'ciudad_sacramento', label: 'Ciudad' },
  { key: 'provincia_sacramento', label: 'Provincia' },
];

const COLUMNAS_REGISTRO: ColConfig[] = [
  { key: 'anio', label: 'Año' },
  { key: 'tomo', label: 'Tomo' },
  { key: 'pagina', label: 'Página' },
  { key: 'acta', label: 'Acta' },
  { key: 'numero', label: 'Número' },
  { key: 'lugar_reg_civil', label: 'Registro Civil' },
];

const COLUMNAS_MATRIMONIO_EXTRA: ColConfig[] = [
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
];

const COLUMNAS_POR_TIPO: Record<TipoSacramento, ColConfig[]> = {
  Bautismo: [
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
    ...COLUMNAS_REGISTRO,
  ],
  Comunion: [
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
    ...COLUMNAS_REGISTRO,
    { key: 'lugar_reg_civil', label: 'Registro Civil' },
  ],
  Confirmacion: [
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
    ...COLUMNAS_REGISTRO,
    { key: 'lugar_reg_civil', label: 'Registro Civil' },
  ],
  Matrimonio: [
    ...COLUMNAS_BASE,
    ...COLUMNAS_MATRIMONIO_EXTRA,
    ...COLUMNAS_REGISTRO,
  ],
};

type SacramentoReporte = Omit<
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
  ministro_sacramento: string | null;

  persona_sacramento1: string | null;
  persona_sacramento2: string | null;

  padre1: string | null;
  madre1: string | null;
  padre2: string | null;
  madre2: string | null;

  padrino1: string | null;
  padrino2: string | null;
  madrina1: string | null;
  madrina2: string | null;

  testigo1: string | null;
  testigo2: string | null;

  ministro_sacramento_id: number | null;
  persona_sacramento1_id: number | null;
  persona_sacramento2_id: number | null;
};

function rangoFechasValidator(group: AbstractControl): ValidationErrors | null {
  const fi = group.get('fechaInicio')?.value;
  const ff = group.get('fechaFin')?.value;

  if (!fi || !ff) return null;
  if (fi > ff) return { rangoInvalido: true };
  return null;
}

@Component({
  selector: 'app-reporte',
  templateUrl: './reporte.component.html',
  styleUrls: ['./reporte.component.css']
})
export class ReporteComponent implements OnInit {

  form: FormGroup;
  loading = false;

  tipos = [
    { value: 'Bautismo', label: 'Listado de Bautismo' },
    { value: 'Comunion', label: 'Listado de Comuniones' },
    { value: 'Confirmacion', label: 'Listado de Confirmaciones' },
    { value: 'Matrimonio', label: 'Listado de Matrimonios' },
  ];

  private mapaFeligres = new Map<number, Feligres>();
  private mapaMinistro = new Map<number, Ministro>();

  private mapaParroquias = new Map<string, string>();
  private mapaCantones = new Map<string, string>();
  private mapaProvincias = new Map<string, string>();

  constructor(
    private fb: FormBuilder,
    private sacramentosService: SacramentosService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private parametrosService: MantenimientoService,
    private alertas: AlertasService,
  ) {
    this.form = this.fb.group({
      tipo: ['', Validators.required],
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required],
    }, { validators: rangoFechasValidator });
  }

  ngOnInit(): void {
    this.cargarCatalogos();
  }

  private cargarCatalogos(): void {
    forkJoin({
      feligreses: (this.feligresService as any).listarFeligres({ page: 1, limit: 100000 }),
      ministros: (this.ministroService as any).listarMinistros({ page: 1, limit: 100000 }),

      parroquias: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 100000 }),
      cantones: this.parametrosService.listarParametros({ tipos: 'Cantones', page: 1, limit: 100000 }),
      provincias: this.parametrosService.listarParametros({ tipos: 'Provincias', page: 1, limit: 100000 }),
    }).subscribe({
      next: ({ feligreses, ministros, parroquias, cantones, provincias }) => {
        const feligresData: Feligres[] = (feligreses as any)?.data ?? [];
        const ministrosData: Ministro[] = (ministros as any)?.data ?? [];

        const parroquiasData: Parametros[] = (parroquias as any)?.data ?? [];
        const cantonesData: Parametros[] = (cantones as any)?.data ?? [];
        const provinciasData: Parametros[] = (provincias as any)?.data ?? [];

        this.mapaFeligres = new Map(feligresData.map((f: any) => [Number(f.id), f]));
        this.mapaMinistro = new Map(ministrosData.map((m: any) => [Number(m.id), m]));

        this.mapaParroquias = new Map(parroquiasData.map(p => [String(p.codigo), p.descripcion]));
        this.mapaCantones = new Map(cantonesData.map(c => [String(c.codigo), c.descripcion]));
        this.mapaProvincias = new Map(provinciasData.map(p => [String(p.codigo), p.descripcion]));
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudieron cargar feligreses/ministros/parámetros');
      }
    });
  }

  private getColumnsForTipo(tipo: string): ColConfig[] {
    const t = (tipo as TipoSacramento);
    return COLUMNAS_POR_TIPO[t] ?? COLUMNAS_POR_TIPO.Bautismo;
  }

  private descCodigo(codigo: any, mapa: Map<string, string>): string {
    if (codigo === null || codigo === undefined) return '';
    const key = String(codigo).trim();
    if (!key) return '';
    return mapa.get(key) ?? key;
  }

  exportarExcel(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      if (this.form.errors?.['rangoInvalido']) {
        this.alertas.toast('warning', 'La fecha inicio no puede ser mayor a la fecha final');
      } else {
        this.alertas.toast('warning', 'Completa el tipo y el rango de fechas');
      }
      return;
    }

    const { tipo, fechaInicio, fechaFin } = this.form.value;
    const params: any = { tipo, fechaInicio, fechaFin, page: 1, limit: 100000 };

    const columnsConfig = this.getColumnsForTipo(tipo);

    this.loading = true;

    this.sacramentosService.listarSacramentos(params).subscribe({
      next: (resp: any) => {
        const sacramentos: Sacramento[] = resp?.data ?? [];

        const rowsMap = this.mapearSacramentosReporte(sacramentos);

        rowsMap.sort((a, b) => String(a.fecha_sacramento).localeCompare(String(b.fecha_sacramento)));

        this.generarExcel(rowsMap, { tipo, fechaInicio, fechaFin }, columnsConfig);
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.alertas.toast('error', 'No se pudo generar el reporte');
      }
    });
  }

  private mapearSacramentosReporte(sacramentos: Sacramento[]): SacramentoReporte[] {
    const nombreFeligres = (id: number | null) => {
      if (!id) return null;
      const f = this.mapaFeligres.get(Number(id));
      return f ? `${(f as any).nombres} ${(f as any).apellidos}` : String(id);
    };

    const nombreMinistro = (id: number | null) => {
      if (!id) return null;
      const m = this.mapaMinistro.get(Number(id));
      return m ? `${(m as any).nombres} ${(m as any).apellidos}` : String(id);
    };

    return (sacramentos ?? []).map((s: any) => ({
      ...s,

      ministro_sacramento: nombreMinistro(s.ministro_sacramento),
      ministro_sacramento_id: s.ministro_sacramento ?? null,

      persona_sacramento1: nombreFeligres(s.persona_sacramento1),
      persona_sacramento1_id: s.persona_sacramento1 ?? null,

      persona_sacramento2: nombreFeligres(s.persona_sacramento2),
      persona_sacramento2_id: s.persona_sacramento2 ?? null,

      padre1: nombreFeligres(s.padre1),
      madre1: nombreFeligres(s.madre1),
      padre2: nombreFeligres(s.padre2),
      madre2: nombreFeligres(s.madre2),

      padrino1: nombreFeligres(s.padrino1),
      padrino2: nombreFeligres(s.padrino2),
      madrina1: nombreFeligres(s.madrina1),
      madrina2: nombreFeligres(s.madrina2),

      testigo1: nombreFeligres(s.testigo1),
      testigo2: nombreFeligres(s.testigo2),
    }));
  }

  private buildExcelRow(r: SacramentoReporte): Record<string, any> {
    return {
      id: r.id,
      tipo_sacramento: (r as any).tipo_sacramento ?? '',
      fecha_sacramento: (r as any).fecha_sacramento ?? '',

      lugar_sacramento: this.descCodigo((r as any).lugar_sacramento, this.mapaParroquias),
      ciudad_sacramento: this.descCodigo((r as any).ciudad_sacramento, this.mapaCantones),
      provincia_sacramento: this.descCodigo((r as any).provincia_sacramento, this.mapaProvincias),

      ministro_sacramento: r.ministro_sacramento ?? '',

      persona_sacramento1: r.persona_sacramento1 ?? '',
      padre1: r.padre1 ?? '',
      madre1: r.madre1 ?? '',

      padrino1: r.padrino1 ?? '',
      padrino2: r.padrino2 ?? '',
      madrina1: r.madrina1 ?? '',
      madrina2: r.madrina2 ?? '',

      testigo1: r.testigo1 ?? '',
      testigo2: r.testigo2 ?? '',

      persona_sacramento2: r.persona_sacramento2 ?? '',
      padre2: r.padre2 ?? '',
      madre2: r.madre2 ?? '',

      anio: (r as any).anio ?? '',
      tomo: (r as any).tomo ?? '',
      pagina: (r as any).pagina ?? '',
      acta: (r as any).acta ?? '',
      numero: (r as any).numero ?? '',
      lugar_reg_civil: (r as any).lugar_reg_civil ?? '',
    };
  }

  private generarExcel(
    rows: SacramentoReporte[],
    meta: { tipo: string; fechaInicio: string; fechaFin: string },
    columnsConfig: ColConfig[]
  ): void {

    const labels = columnsConfig.reduce((acc, c) => {
      acc[c.key] = c.label;
      return acc;
    }, {} as Record<string, string>);

    const excelRowsConLabels = (rows ?? []).map((r) => {
      const base = this.buildExcelRow(r);
      const out: any = {};
      for (const col of columnsConfig) {
        out[labels[col.key]] = base[col.key] ?? '';
      }
      return out;
    });

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelRowsConLabels);

    XLSX.utils.book_append_sheet(wb, ws, 'Reporte');

    const fileName = `reporte-${meta.tipo}-${meta.fechaInicio}-${meta.fechaFin}.xlsx`;
    XLSX.writeFile(wb, fileName);
  }
}

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { finalize, map, catchError } from 'rxjs/operators';
import { PageEvent } from '@angular/material/paginator';
import { AlertasService } from 'src/app/core/services/alertas.service';

import { CharlaPrebautismalService } from '../../../services/charla-prebautismal.service';
import { CertificadoCharlaBautizo } from '../../../models/charla-prebautismal';

import { PdfService } from 'src/app/shared/pdf/services/pdf.service';
import {
  CertificadoCharlaPreBautismalData,
  TipoCharlaPreBautismal
} from 'src/app/shared/pdf/templates/certificado-charla-prebautismal.template';

import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';

import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';

import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';

@Component({
  selector: 'app-registros-charla-prebautismal',
  templateUrl: './registros-charla-prebautismal.component.html',
  styleUrls: ['./registros-charla-prebautismal.component.css']
})
export class RegistrosCharlaPrebautismalComponent implements OnInit {

  private columnsBase = [
    { key: 'id', label: 'ID' },
    { key: 'fecha', label: 'Fecha' },
    { key: 'parroquia', label: 'Parroquia' },
    { key: 'certificado_tipo', label: 'Tipo' },
    { key: 'feligres_bautizar', label: 'Bautizado' },
    { key: 'parroco', label: 'Parroco' },
    { key: 'vicario_parroquial', label: 'Vicario parroquial' },
    { key: 'vicario_episcopal', label: 'Vicario episcopal' },
    { key: 'observacion', label: 'Observación' },
  ];

  private columnsPadres = [
    { key: 'padre', label: 'Padre' },
    { key: 'madre', label: 'Madre' },
  ];

  private columnsPadrinos = [
    { key: 'padrino', label: 'Padrino' },
    { key: 'madrina', label: 'Madrina' },
  ];

  get columnsConfig() {
    return [
      ...this.columnsBase,
      ...(this.tipo === 'PADRES' ? this.columnsPadres : this.columnsPadrinos),
      { key: 'acciones', label: 'Acciones' }
    ];
  }

  get columnas(): string[] {
    return this.columnsConfig.map(c => c.key);
  }

  get columnLabels(): Record<string, string> {
    return this.columnsConfig.reduce((acc, c) => {
      acc[c.key] = c.label;
      return acc;
    }, {} as Record<string, string>);
  }

  tipo: TipoCharlaPreBautismal = 'PADRES';

  tiposCharla: { label: string; value: TipoCharlaPreBautismal }[] = [
    { label: 'PADRES', value: 'PADRES' },
    { label: 'PADRINOS', value: 'PADRINOS' },
  ];

  dataCertificados: any[] = [];

  private mapaFeligres = new Map<number, Feligres>();
  private mapaMinistro = new Map<number, Ministro>();

  searchTerm: string = '';
  loading: boolean = false;

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

  constructor(
    private charlaService: CharlaPrebautismalService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private parametrosService: MantenimientoService,
    private alertas: AlertasService,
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

  private recargar(): void {
    const params: any = { certificado_tipo: this.tipo };
    if (this.searchTerm.trim()) params.feligres = this.searchTerm.trim();
    this.cargarCertificados(params);
  }

  aplicarFiltroTipo(): void {
    this.pageIndex = 0;
    this.recargar();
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


  private cargarCertificados(params?: any): void {
    this.loading = true;

    const safeParams = {
      ...(params ?? {}),
      certificado_tipo: (params?.certificado_tipo ?? this.tipo),
      ...(this.searchTerm.trim() ? { feligres: this.searchTerm.trim() } : {}),
      page: this.pageIndex + 1,
      limit: this.pageSize
    };


    forkJoin({
      certificadosResp: this.charlaService.listarCertificados(safeParams),
      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 2000 } as any),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ certificadosResp, parroquiasResp }) => {
          this.totalRecords = certificadosResp?.total ?? 0;

          const certificados: any[] = certificadosResp?.data ?? [];
          const parroquias = parroquiasResp?.data ?? parroquiasResp ?? [];

          const mapParroquias: Map<string, string> = new Map(
            (parroquias ?? []).map((p: Parametros) => [String(p.codigo), String(p.descripcion)])
          );


          const tipo = (this.tipo || 'PADRES').toString().trim().toUpperCase();

          const idsFeligres = new Set<number>();
          const idsMinistros = new Set<number>();

          for (const c of (certificados ?? [])) {
            const baut = this.toNumber(c?.feligres_bautizar);
            if (baut) idsFeligres.add(baut);

            const parroco = this.toNumber(c?.parroco);
            if (parroco) idsMinistros.add(parroco);

            if (tipo === 'PADRES') {
              const padre = this.toNumber(c?.padre);
              const madre = this.toNumber(c?.madre);
              if (padre) idsFeligres.add(padre);
              if (madre) idsFeligres.add(madre);
            } else {
              const padrino = this.toNumber(c?.padrino);
              const madrina = this.toNumber(c?.madrina);
              if (padrino) idsFeligres.add(padrino);
              if (madrina) idsFeligres.add(madrina);
            }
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

              this.mapaFeligres = new Map<number, Feligres>(felOk.map(f => [Number((f as any).id), f]));
              this.mapaMinistro = new Map<number, Ministro>(minOk.map(m => [Number((m as any).id), m]));

              const conPersonas = this.mapearCertificados(certificados ?? []);
              this.dataCertificados = this.mapearParroquias(conPersonas, mapParroquias);
            },
            error: (err) => {
              console.error(err);

              const conPersonas = this.mapearCertificados(certificados ?? []);
              this.dataCertificados = this.mapearParroquias(conPersonas, mapParroquias);
            }
          });
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo cargar los certificados');
          this.dataCertificados = [];
          this.totalRecords = 0;
        }
      });
  }

  private mapearCertificados(certificados: any[]): any[] {
    const nombreFeligres = (id: any): string | null => {
      const nid = this.toNumber(id);
      if (!nid) return null;
      const fel = this.mapaFeligres.get(nid);
      return fel ? this.nombreCompletoPersona(fel) : String(nid);
    };

    const nombreMinistro = (id: any): string | null => {
      const nid = this.toNumber(id);
      if (!nid) return null;
      const min = this.mapaMinistro.get(nid);
      return min ? this.nombreCompletoPersona(min) : String(nid);
    };

    const tipo = (this.tipo || 'PADRES').toString().trim().toUpperCase();

    return (certificados ?? []).map(c => {
      const base = {
        ...c,
        feligres_bautizar: nombreFeligres(c.feligres_bautizar),
        parroco: nombreMinistro(c.parroco),
        parroco_id: this.toNumber(c.parroco),
      };

      if (tipo === 'PADRES') {
        return {
          ...base,
          padre: nombreFeligres(c.padre),
          madre: nombreFeligres(c.madre),
          padrino: null,
          madrina: null,
        };
      }

      return {
        ...base,
        padrino: nombreFeligres(c.padrino),
        madrina: nombreFeligres(c.madrina),
        padre: null,
        madre: null,
      };
    });
  }

  private mapearParroquias(certificados: any[], mapParroquias: Map<string, string>): any[] {
    return (certificados ?? []).map(c => {
      const codigo = c.parroquia ?? null;
      const descripcion = codigo ? (mapParroquias.get(String(codigo)) ?? String(codigo)) : '';
      return { ...c, parroquia: descripcion };
    });
  }


  nuevo(): void {
    this.router.navigate(['/sacramentos/tramites/formulario-charla-prebautismal']);
  }

  editar(item: any): void {
    this.router.navigate(['/sacramentos/tramites/editar-charla-prebautismal', item.id]);
  }

  eliminar(item: any): void {
    const mensaje = `¿Deseas eliminar el certificado #${item.id}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.charlaService.eliminarCertificado(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Certificado eliminado correctamente');

          if (this.dataCertificados.length === 1 && this.pageIndex > 0) this.pageIndex--;

          this.recargar();
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo eliminar el certificado');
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
    return `${d} de ${meses[m - 1]} de ${y}`;
  }

  private buildDataFromRow(row: any): CertificadoCharlaPreBautismalData {
    const tipo = String(row.certificado_tipo).trim().toUpperCase() as TipoCharlaPreBautismal;
    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];
    const fechaHoy = new Date();
    const fecha = `Guayaquil, ${fechaHoy.getDate()} de ${meses[fechaHoy.getMonth()]} de ${fechaHoy.getFullYear()}`;

    const participantes =
      tipo === 'PADRES'
        ? [row.padre, row.madre]
        : [row.padrino, row.madrina];

    const data: CertificadoCharlaPreBautismalData = {
      fecha,
      fechaEmision: `Guayaquil, ${this.formatFechaLarga(row.fecha)}`,
      parroquiaNombre: row.parroquia,
      parroco: row.vicario_parroquial ?? '',
      participantes: participantes.filter(Boolean),
      tipoCharla: tipo,
      vicarioParroquial: row.vicario_parroquial ?? '',
      vicarioEpiscopal: row.vicario_episcopal ?? '',
    };

    if (tipo === 'PADRES') {
      data.frasePadresDe = `Padres de ${row.feligres_bautizar ?? ''}`;
    }

    if (tipo === 'PADRINOS') {
      data.nombreBautizado = row.feligres_bautizar ?? '';
    }

    return data;
  }

  verPdfRow(row: any): void {
    this.pdfService.abrirEnNuevaPestanaCertificado(
      'CERTIFICADO_CHARLA_PREBAUTISMAL',
      this.buildDataFromRow(row)
    );
  }

  descargarPdfRow(row: any): void {
    this.pdfService.descargarCertificado(
      'CERTIFICADO_CHARLA_PREBAUTISMAL',
      this.buildDataFromRow(row),
      `certificado-charla-prebautismal-${row.id}.pdf`
    );
  }
}

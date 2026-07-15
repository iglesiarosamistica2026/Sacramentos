import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { finalize, map, catchError } from 'rxjs/operators';
import { PageEvent } from '@angular/material/paginator';
import { AlertasService } from 'src/app/core/services/alertas.service';

import { CartaConfirmacion } from '../../../models/carta-confirmacion';
import { CartaConfirmacionService } from '../../../services/carta-confirmacion.service';

import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';

import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';

import { PdfService } from 'src/app/shared/pdf/services/pdf.service';
import { CartaPresentacionConfirmacionData } from 'src/app/shared/pdf/templates/carta-presentacion-confirmacion.template';

type CartaConfirmacionTabla = Omit<CartaConfirmacion, 'persona_sacramento' | 'vicario_parroquial'> & {
  persona_sacramento: string;
  persona_sacramento_id: number | null;

  vicario_parroquial: string;
  vicario_parroquial_id: number | null;
};

@Component({
  selector: 'app-registros-carta-confirmacion',
  templateUrl: './registros-carta-confirmacion.component.html',
  styleUrls: ['./registros-carta-confirmacion.component.css']
})
export class RegistrosCartaConfirmacionComponent implements OnInit {

  columnsConfig = [
    { key: 'id', label: 'ID' },
    { key: 'tipo_sacramento', label: 'Sacramento' },
    { key: 'fecha', label: 'Fecha' },
    { key: 'persona_sacramento', label: 'Feligrés' },
    { key: 'vicario_parroquial', label: 'Vicario Parroquial' },
    { key: 'vicario_episcopal', label: 'Vicario Episcopal' },
    { key: 'acciones', label: 'Acciones' },
  ];

  dataCarta: CartaConfirmacionTabla[] = [];

  searchTerm = '';
  tipo = '';
  loading = false;
  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

  private mapaFeligres = new Map<number, Feligres>();
  private mapaMinistro = new Map<number, Ministro>();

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
    private cartaService: CartaConfirmacionService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private alertas: AlertasService,
    private router: Router,
    private pdfService: PdfService
  ) { }

  ngOnInit(): void {
    this.cargarCartas();
  }

  private toNumber(v: any): number | null {
    if (v === null || v === undefined) return null;
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  private nombreCompletoPersona(p: any): string {
    return `${p?.nombres ?? ''} ${p?.apellidos ?? ''}`.trim();
  }

  private cargarCartas(params?: any): void {
    this.loading = true;

    const safeParams = {
      ...(params ?? {}),
      page: this.pageIndex + 1,
      limit: this.pageSize
    };

    this.cartaService.listarCartaConfirmacion(safeParams)
      .pipe(
        finalize(() => (this.loading = false))
      )
      .subscribe({
        next: (cartasResp: any) => {
          this.totalRecords = cartasResp?.total ?? 0;

          const cartas: CartaConfirmacion[] = cartasResp?.data ?? [];


          const felIds = Array.from(new Set(
            (cartas ?? [])
              .map(c => this.toNumber((c as any).persona_sacramento))
              .filter((x): x is number => !!x)
          ));

          const minIds = Array.from(new Set(
            (cartas ?? [])
              .map(c => this.toNumber((c as any).vicario_parroquial))
              .filter((x): x is number => !!x)
          ));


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
              // const minOk = (ministros ?? []).filter(Boolean) as Ministro[];

              this.mapaFeligres = new Map<number, Feligres>(felOk.map(f => [Number((f as any).id), f]));
              // this.mapaMinistro = new Map<number, Ministro>(minOk.map(m => [Number((m as any).id), m]));

              this.dataCarta = this.mapearCartas(cartas ?? []);
            },
            error: (err) => {
              console.error(err);
              this.dataCarta = this.mapearCartas(cartas ?? []);
            }
          });
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'Error al cargar cartas');
          this.dataCarta = [];
          this.totalRecords = 0;
        }
      });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;

    const params: any = {};
    if (this.tipo.trim()) params.tipo = this.tipo.trim();
    if (this.searchTerm.trim()) params.feligres = this.searchTerm.trim();

    this.cargarCartas(params);
  }

  private mapearCartas(cartas: CartaConfirmacion[]): CartaConfirmacionTabla[] {
    return (cartas ?? []).map((c: any) => {
      const felId = this.toNumber(c?.persona_sacramento);
      const vicId = this.toNumber(c?.vicario_parroquial);

      const fel = felId ? this.mapaFeligres.get(felId) : undefined;
      // const vic = vicId ? this.mapaMinistro.get(vicId) : undefined;

      return {
        ...c,

        persona_sacramento: fel ? this.nombreCompletoPersona(fel) : (felId ? String(felId) : ''),
        persona_sacramento_id: felId ?? null,

        // vicario_parroquial: vic ? this.nombreCompletoPersona(vic) : (vicId ? String(vicId) : ''),
        // vicario_parroquial_id: vicId ?? null,
      };
    });
  }

  buscar(): void {
    this.pageIndex = 0;

    const params: any = {};
    if (this.tipo.trim()) params.tipo = this.tipo.trim();
    if (this.searchTerm.trim()) params.feligres = this.searchTerm.trim();

    this.cargarCartas(params);
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.tipo = '';
    this.pageIndex = 0;
    this.cargarCartas();
  }

  nuevo(): void {
    this.router.navigate(['/sacramentos/tramites/formulario-carta-confirmacion']);
  }

  editar(item: any): void {
    this.router.navigate(['/sacramentos/tramites/editar-carta-confirmacion', item.id]);
  }

  eliminar(item: any): void {
    const mensaje = `¿Deseas eliminar la carta de confirmación #${item.id}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.cartaService.eliminarCartaConfirmacion(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Carta eliminada correctamente');

          if (this.dataCarta.length === 1 && this.pageIndex > 0) this.pageIndex--;

          this.buscar();
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo eliminar la carta');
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

  private buildDataCartaPresentacionFromRow(row: CartaConfirmacionTabla): CartaPresentacionConfirmacionData {
    const vicario = (row.vicario_parroquial ?? '').toString().trim();
    const fechaHoy = new Date();
    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];
    const fecha = `Guayaquil, ${fechaHoy.getDate()} de ${meses[fechaHoy.getMonth()]} de ${fechaHoy.getFullYear()}`;
    return {
      fecha,
      fechaEmision: `Guayaquil, ${this.formatFechaLarga((row as any).fecha ?? null)}`,

      parroquiaNombre: 'María Rosa Mística',
      vicaria: 'Vicaría San Juan Pablo II (Norte)',

      nombreFeligres: row.persona_sacramento ?? '',

      tipoSacramento: String((row as any).tipo_sacramento ?? ''),
      fechaSacramento: this.formatFechaLarga((row as any).fecha ?? null),

      vicarioParroquial: row.vicario_parroquial,
      vicarioEpiscopal: row.vicario_episcopal
    };
  }

  verPdfRow(row: CartaConfirmacionTabla) {
    const data = this.buildDataCartaPresentacionFromRow(row);
    this.pdfService.abrirEnNuevaPestanaCertificado('CARTA_PRESENTACION_CONFIRMACION', data);
  }

  descargarPdfRow(row: CartaConfirmacionTabla) {
    const data = this.buildDataCartaPresentacionFromRow(row);
    this.pdfService.descargarCertificado(
      'CARTA_PRESENTACION_CONFIRMACION',
      data,
      `carta-presentacion-confirmacion-${row.id}.pdf`
    );
  }
}

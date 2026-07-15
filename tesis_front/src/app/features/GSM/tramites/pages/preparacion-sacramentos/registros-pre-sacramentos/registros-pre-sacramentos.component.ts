import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { finalize, map, catchError } from 'rxjs/operators';
import { PageEvent } from '@angular/material/paginator';

import { preSacramentos } from '../../../models/pre-sacramentos';
import { PreSacramentosService } from '../../../services/pre-sacramentos.service';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { AlertasService } from 'src/app/core/services/alertas.service';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { PdfService } from '../../../../../../shared/pdf/services/pdf.service';
import { CertificadoPreparacionSacramentosData } from 'src/app/shared/pdf/templates/certificadoPreparacionSacramentos.template';

type PreparacionSacramental = Omit<preSacramentos, 'persona_sacramento' | 'vicario_parroquial'> & {
  persona_sacramento: string;
  persona_sacramento_id: number | null;

  vicario_parroquial: string;
  vicario_parroquial_id: number | null;
};

@Component({
  selector: 'app-registros-pre-sacramentos',
  templateUrl: './registros-pre-sacramentos.component.html',
  styleUrls: ['./registros-pre-sacramentos.component.css']
})
export class RegistrosPreSacramentosComponent implements OnInit {

  columnsConfig = [
    { key: 'id', label: 'ID' },
    { key: 'tipo_sacramento', label: 'Sacramento' },
    { key: 'fecha', label: 'Fecha' },
    { key: 'persona_sacramento', label: 'Feligrés' },
    { key: 'vicario_parroquial', label: 'Vicario Parroquial' },
    { key: 'vicario_episcopal', label: 'Vicario episcopal' },

    { key: 'acciones', label: 'Acciones' },
  ];

  dataPreSacramentos: PreparacionSacramental[] = [];
  searchTerm: string = '';
  loading: boolean = false;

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
    private preSacramentosService: PreSacramentosService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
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
    const term = this.searchTerm.trim();
    this.cargarPreSacramentos(term ? { feligres: term } : undefined);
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


  private cargarPreSacramentos(extra?: { feligres?: string; tipo?: string }): void {
    this.loading = true;

    const page = this.pageIndex + 1;
    const limit = this.pageSize;


    forkJoin({
      presacramentosResp: this.preSacramentosService.listarPreSacramentos({ page, limit, ...(extra ?? {}) }),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ presacramentosResp }) => {
          this.totalRecords = presacramentosResp?.total ?? 0;

          const presacramentos: any[] = presacramentosResp?.data ?? [];


          const idsFeligres = new Set<number>();
          const idsMinistros = new Set<number>();

          for (const p of (presacramentos ?? [])) {
            const felId = this.toNumber((p as any)?.persona_sacramento);
            // const vicId = this.toNumber((p as any)?.vicario_parroquial);

            if (felId) idsFeligres.add(felId);
            // if (vicId) idsMinistros.add(vicId);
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

              // this.mapaMinistro = new Map<number, Ministro>(
              //   minOk.map(m => [Number((m as any).id), m])
              // );

              this.dataPreSacramentos = this.mapearPreSacramentos(presacramentos ?? []);
            },
            error: (err) => {
              console.error(err);

              this.mapaFeligres = new Map<number, Feligres>();
              // this.mapaMinistro = new Map<number, Ministro>();
              this.dataPreSacramentos = this.mapearPreSacramentos(presacramentos ?? []);
            }
          });
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'Error al cargar registros');
          this.dataPreSacramentos = [];
          this.totalRecords = 0;
        }
      });
  }

  private mapearPreSacramentos(presacramentos: any[]): PreparacionSacramental[] {
    const nombreFeligres = (id: any) => {
      const nid = this.toNumber(id);
      if (!nid) return '';
      const f = this.mapaFeligres.get(nid);
      return f ? this.nombreCompletoPersona(f) : String(nid);
    };

    // const nombreMinistro = (id: any) => {
    //   const nid = this.toNumber(id);
    //   if (!nid) return '';
    //   const m = this.mapaMinistro.get(nid);
    //   return m ? this.nombreCompletoPersona(m) : String(nid);
    // };

    return (presacramentos ?? []).map((p: any) => ({
      ...p,

      persona_sacramento_id: this.toNumber(p?.persona_sacramento),
      persona_sacramento: nombreFeligres(p?.persona_sacramento),

      vicario_parroquial_id: p?.vicario_parroquial,
      vicario_parroquial: p?.vicario_parroquial,
    })) as any;
  }


  nuevo(): void {
    this.router.navigate(['/sacramentos/tramites/formulario-preparacion-sacramentos']);
  }

  editar(item: preSacramentos): void {
    this.router.navigate(['/sacramentos/tramites/editar-preparacion-sacramentos', item.id]);
  }

  eliminar(item: preSacramentos): void {
    const mensaje = `¿Deseas eliminar el certificado de ${item.tipo_sacramento}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.preSacramentosService.eliminarPreSacramento(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Registro eliminado correctamente');

          if (this.dataPreSacramentos.length === 1 && this.pageIndex > 0) this.pageIndex--;

          this.recargar();
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo eliminar el registro');
        }
      });
    });
  }


  private buildDataPreparacionFromRow(row: PreparacionSacramental): CertificadoPreparacionSacramentosData {
    const meses = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];

    const formatFecha = (iso?: string | null): string => {
      if (!iso) return '';
      const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
      return `${d} de ${meses[m - 1]} de ${y}`;
    };

    const fechaEmision = `Guayaquil, ${formatFecha((row as any).fecha ?? null)}`;

    const sacramento = (() => {
      const t = String((row as any).tipo_sacramento ?? '').trim();
      if (!t) return '';
      if (t.toLowerCase().includes('comun')) return 'Primera Comunión';
      if (t.toLowerCase().includes('confirm')) return 'Confirmación';
      if (t.toLowerCase().includes('baut')) return 'Bautismo';
      return t;
    })();

    const fechaHoy = new Date();
    const fecha = `Guayaquil, ${fechaHoy.getDate()} de ${meses[fechaHoy.getMonth()]} de ${fechaHoy.getFullYear()}`;

    return {
      fecha,
      fechaEmision,
      parroquiaNombre: 'María Rosa Mística',
      nombrePersona: row.persona_sacramento ?? '',
      sacramento,
      vicarioParroquial: row.vicario_parroquial,
      vicarioEpiscopal: row.vicario_episcopal
    };
  }

  verPdfRow(row: PreparacionSacramental) {
    const data = this.buildDataPreparacionFromRow(row);
    this.pdfService.abrirEnNuevaPestanaCertificado('CERTIFICADO_PREPARACION_SACRAMENTOS', data);
  }

  descargarPdfRow(row: PreparacionSacramental) {
    const data = this.buildDataPreparacionFromRow(row);
    this.pdfService.descargarCertificado(
      'CERTIFICADO_PREPARACION_SACRAMENTOS',
      data,
      `certificado-preparacion-${row.id}.pdf`
    );
  }
}

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { forkJoin } from 'rxjs';

import { AlertasService } from 'src/app/core/services/alertas.service';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Ministro } from '../../models/ministro';

type MinistroRow = Omit<Ministro, 'tipo_ministro' | 'parroquia'> & {
  tipo_ministro: string;
  tipo_ministro_codigo: string | null;
  parroquia: string;
  parroquia_codigo: string | null;
};

@Component({
  selector: 'app-registros-ministro',
  templateUrl: './registros-ministro.component.html',
  styleUrls: ['./registros-ministro.component.css']
})
export class RegistrosMinistroComponent implements OnInit {

  columnas: string[] = [
    'id',
    'nombres',
    'apellidos',
    'tipo_ministro',
    'fecha_nacimiento',
    'telefono',
    'correo',
    'parroquia',
    'acciones'
  ];

  loading = false;
  searchTerm = '';

  dataMinistro: MinistroRow[] = [];

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

  private mapaCargos = new Map<string, string>();
  private mapaParroquias = new Map<string, string>();

  constructor(
    private router: Router,
    private ministroService: MinistroService,
    private alertas: AlertasService,
    private parametrosService: MantenimientoService,
  ) { }

  ngOnInit(): void {
    this.cargarCatalogosYPrimeraPagina();
  }

  private cargarCatalogosYPrimeraPagina(): void {
    this.loading = true;

    forkJoin({
      cargosResp: this.parametrosService.listarParametros({ tipos: 'Cargo Ministro', page: 1, limit: 1000 }),
      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 1000 }),
    }).subscribe({
      next: ({ cargosResp, parroquiasResp }) => {
        const cargos = cargosResp?.data ?? [];
        const parroquias = parroquiasResp?.data ?? [];

        this.mapaCargos = new Map(cargos.map(p => [p.codigo, p.descripcion]));
        this.mapaParroquias = new Map(parroquias.map(p => [p.codigo, p.descripcion]));

        this.cargarMinistros();
      },
      error: (err) => {
        console.error(err);
        this.cargarMinistros();
      }
    });
  }

  cargarMinistros(nombreCompleto?: string): void {
    this.loading = true;

    const page = this.pageIndex + 1;
    const limit = this.pageSize;

    const term = nombreCompleto?.trim();
    const filtro = term && term.length > 0 ? term : undefined;

    this.ministroService.listarMinistros({ nombreCompleto: filtro, page, limit })
      .subscribe({
        next: (resp) => {
          this.totalRecords = resp.total ?? 0;

          const lista = resp.data ?? [];

          this.dataMinistro = lista.map(m => ({
            ...m,

            tipo_ministro_codigo: m.tipo_ministro ?? null,
            tipo_ministro: m.tipo_ministro
              ? (this.mapaCargos.get(m.tipo_ministro) ?? m.tipo_ministro)
              : '',

            parroquia_codigo: m.parroquia ?? null,
            parroquia: m.parroquia
              ? (this.mapaParroquias.get(m.parroquia) ?? m.parroquia)
              : '',
          }));

          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.loading = false;
          this.alertas.toast('error', 'Error al cargar ministros');
          this.dataMinistro = [];
          this.totalRecords = 0;
        }
      });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;

    const term = this.searchTerm?.trim();
    this.cargarMinistros(term && term.length > 0 ? term : undefined);
  }

  buscar(): void {
    this.pageIndex = 0;
    const term = this.searchTerm?.trim();
    this.cargarMinistros(term && term.length > 0 ? term : undefined);
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.pageIndex = 0;
    this.cargarMinistros();
  }

  nuevoMinistro(): void {
    this.router.navigate(['/sacramentos/ministro/formulario']);
  }

  editar(item: Ministro): void {
    this.router.navigate(['/sacramentos/ministro/editar', item.id]);
  }

  eliminar(item: Ministro): void {
    const mensaje = `¿Deseas eliminar al ministro ${item.nombres} ${item.apellidos}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.ministroService.eliminarMinistro(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Ministro eliminado correctamente');

          if (this.dataMinistro.length === 1 && this.pageIndex > 0) this.pageIndex--;

          const term = this.searchTerm?.trim();
          this.cargarMinistros(term && term.length > 0 ? term : undefined);
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'Error al eliminar el ministro');
        }
      });
    });
  }
}

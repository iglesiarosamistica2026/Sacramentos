import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { forkJoin } from 'rxjs';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';

type FeligresRow = Omit<Feligres, 'ciudad_nacimiento' | 'nacionalidad'> & {
  ciudad_nacimiento: string;
  ciudad_nacimiento_codigo: string | null;
  nacionalidad: string;
  nacionalidad_codigo: string | null;
};

@Component({
  selector: 'app-registros-feligres',
  templateUrl: './registros-feligres.component.html',
  styleUrls: ['./registros-feligres.component.css']
})
export class RegistrosFeligresComponent implements OnInit {

  columnas = [
    'id',
    'cedula',
    'nombres',
    'apellidos',
    'fecha_nacimiento',
    'ciudad_nacimiento',
    'domicilio',
    'correo',
    'localidad_Nacimiento',
    'sexo',
    'nacionalidad',
    'acciones'
  ];

  searchTerm = '';
  dataFeligres: FeligresRow[] = [];
  loading = false;
  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

  private mapaCantones = new Map<string, string>();
  private mapaNacionalidades = new Map<string, string>();

  constructor(
    private router: Router,
    private feligresService: FeligresService,
    private alertas: AlertasService,
    private parametrosService: MantenimientoService,
  ) { }

  ngOnInit(): void {
    this.cargarCatalogosYPrimeraPagina();
  }

  private cargarCatalogosYPrimeraPagina(): void {
    this.loading = true;
    forkJoin({
      cantonesResp: this.parametrosService.listarParametros({ tipos: 'Cantones', page: 1, limit: 1000 }),
      nacResp: this.parametrosService.listarParametros({ tipos: 'Nacionalidad', page: 1, limit: 1000 }),
    }).subscribe({
      next: ({ cantonesResp, nacResp }) => {
        const cantones = cantonesResp?.data ?? [];
        const nacionalidades = nacResp?.data ?? [];

        this.mapaCantones = new Map(cantones.map(p => [p.codigo, p.descripcion]));
        this.mapaNacionalidades = new Map(nacionalidades.map(p => [p.codigo, p.descripcion]));

        this.cargarFeligreses();
      },
      error: (err) => {
        console.error(err);
        this.cargarFeligreses();
      }
    });
  }

  cargarFeligreses(nombreCompleto?: string): void {
    this.loading = true;

    const page = this.pageIndex + 1;
    const limit = this.pageSize;

    const term = nombreCompleto?.trim();
    const filtro = term && term.length > 0 ? term : undefined;

    this.feligresService.listarFeligres({ nombreCompleto: filtro, page, limit })
      .subscribe({
        next: (resp) => {
          this.totalRecords = resp.total ?? 0;

          const lista = resp.data ?? [];

          this.dataFeligres = lista.map((f) => {
            const ciudadCod = f.ciudad_nacimiento ?? null;
            const nacCod = f.nacionalidad ?? null;

            return {
              ...f,
              ciudad_nacimiento_codigo: ciudadCod,
              ciudad_nacimiento: ciudadCod ? (this.mapaCantones.get(ciudadCod) ?? ciudadCod) : '',
              nacionalidad_codigo: nacCod,
              nacionalidad: nacCod ? (this.mapaNacionalidades.get(nacCod) ?? nacCod) : '',
            };
          });

          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.loading = false;
          this.alertas.toast('error', 'Error al cargar feligreses');
          this.dataFeligres = [];
          this.totalRecords = 0;
        }
      });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;

    const term = this.searchTerm?.trim();
    this.cargarFeligreses(term && term.length > 0 ? term : undefined);
  }

  buscar(): void {
    this.pageIndex = 0;
    const term = this.searchTerm?.trim();
    this.cargarFeligreses(term && term.length > 0 ? term : undefined);
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.pageIndex = 0;
    this.cargarFeligreses();
  }

  nuevoFeligres() {
    this.router.navigate(['/sacramentos/feligres/formulario']);
  }

  editar(item: Feligres) {
    this.router.navigate(['/sacramentos/feligres/editar', item.id]);
  }

  eliminar(item: Feligres) {
    const mensaje = `¿Deseas eliminar al feligrés ${item.nombres} ${item.apellidos}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.feligresService.eliminarFeligres(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Feligrés eliminado correctamente');

          if (this.dataFeligres.length === 1 && this.pageIndex > 0) this.pageIndex--;

          const term = this.searchTerm?.trim();
          this.cargarFeligreses(term && term.length > 0 ? term : undefined);
        },
        error: err => {
          console.error(err);
          this.alertas.toast('error', 'Error al eliminar el feligrés');
        }
      });
    });
  }
}

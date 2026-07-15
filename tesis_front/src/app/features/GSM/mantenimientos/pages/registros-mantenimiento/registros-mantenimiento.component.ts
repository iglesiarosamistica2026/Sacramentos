import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { Parametros } from '../../models/parametros';
import { MantenimientoService } from '../../services/mantenimiento.service';

@Component({
  selector: 'app-registros-mantenimiento',
  templateUrl: './registros-mantenimiento.component.html',
  styleUrls: ['./registros-mantenimiento.component.css']
})
export class RegistrosMantenimientoComponent implements OnInit {

  columnas = ['id', 'tipos', 'codigo', 'descripcion', 'acciones'];

  dataParametros: Parametros[] = [];
  loading = false;

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50];

  tiposOpciones: string[] = [
    'Sacramentos',
    'Cargo Ministro',
    'Parroquias',
    'Cantones',
    'Provincias',
    'Nacionalidad',
    'Motivos de Misa',
    'Horarios de Misa',
    'Tipo de Evento',
  ];

  tipoSeleccionado = 'Sacramentos';

  constructor(
    private router: Router,
    private mantenimientoService: MantenimientoService,
    private alertas: AlertasService
  ) { }

  ngOnInit(): void {
    this.cargarParametros();
  }

  cargarParametros(): void {
    this.loading = true;

    const page = this.pageIndex + 1;
    const limit = this.pageSize;

    this.mantenimientoService.listarParametros({
      tipos: this.tipoSeleccionado,
      page,
      limit
    }).subscribe({
      next: (resp) => {
        this.dataParametros = resp.data ?? [];
        this.totalRecords = resp.total ?? 0;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.alertas.toast('error', 'Error al cargar parámetros');
        this.dataParametros = [];
        this.totalRecords = 0;
      }
    });
  }

  onTipoChange() {
    this.pageIndex = 0;
    this.cargarParametros();
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cargarParametros();
  }

  nuevoParametro() {
    this.router.navigate(['/sacramentos/mantenimiento/formulario-mantenimiento']);
  }

  editar(item: Parametros) {
    this.router.navigate(['/sacramentos/mantenimiento/editar-mantenimiento', item.id]);
  }

  eliminar(item: Parametros) {
    const mensaje = `¿Deseas eliminar el parámetro ${item.codigo} - ${item.descripcion}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.mantenimientoService.eliminarParametro(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Parámetro eliminado correctamente');

          if (this.dataParametros.length === 1 && this.pageIndex > 0) this.pageIndex--;

          this.cargarParametros();
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'Error al eliminar el parámetro');
        }
      });
    });
  }
}

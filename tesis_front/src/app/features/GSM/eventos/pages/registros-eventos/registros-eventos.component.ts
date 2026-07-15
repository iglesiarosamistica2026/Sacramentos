import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PageEvent } from '@angular/material/paginator';

import { AlertasService } from 'src/app/core/services/alertas.service';
import { Eventos } from '../../models/eventos';
import { EventosService } from '../../services/eventos.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';

type EventoRow = Omit<Eventos, 'tipo_evento'> & {
  tipo_evento: string;
  tipo_evento_codigo: string | null;
};

@Component({
  selector: 'app-registros-eventos',
  templateUrl: './registros-eventos.component.html',
  styleUrls: ['./registros-eventos.component.css']
})
export class RegistrosEventosComponent implements OnInit {

  columnsConfig = [
    { key: 'id', label: 'ID' },
    { key: 'tipo_evento', label: 'Tipo de evento' },
    { key: 'fecha_evento', label: 'Fecha' },
    { key: 'hora_evento', label: 'Hora' },
    { key: 'estado', label: 'Estado' },
    { key: 'grupo', label: 'Grupo' },
    { key: 'acciones', label: 'Acciones' },
  ];

  dataEventos: EventoRow[] = [];
  searchTerm = '';
  loading = false;

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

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
    private eventosService: EventosService,
    private parametrosService: MantenimientoService,
    private alertas: AlertasService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cargarEventos();
  }

  private cargarEventos(extraFilters?: { tipo_evento?: string; fechaInicio?: string; fechaFin?: string; }): void {
    this.loading = true;

    const page = this.pageIndex + 1;
    const limit = this.pageSize;

    forkJoin({
      eventosResp: this.eventosService.listarEventos({ page, limit, ...extraFilters }),
      tiposResp: this.parametrosService.listarParametros({ tipos: 'Tipo de Evento', page: 1, limit: 1000 }),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ eventosResp, tiposResp }) => {
          this.totalRecords = eventosResp.total ?? 0;

          const eventos = eventosResp.data ?? [];
          const tipos = tiposResp.data ?? [];

          const mapTipos = new Map(tipos.map(t => [t.codigo, t.descripcion]));

          this.dataEventos = eventos.map(e => {
            const codigo = e.tipo_evento ?? null;
            return {
              ...e,
              tipo_evento_codigo: codigo,
              tipo_evento: codigo ? (mapTipos.get(codigo) ?? codigo) : '',
            };
          });
        },
        error: (err) => {
          console.error(err);
          this.dataEventos = [];
          this.totalRecords = 0;
          this.alertas.toast('error', 'Error al cargar eventos');
        }
      });
  }

  buscar(): void {
    this.pageIndex = 0;
    const term = this.searchTerm.trim();
    this.cargarEventos(term ? { tipo_evento: term } : undefined);
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.pageIndex = 0;
    this.cargarEventos();
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;

    const term = this.searchTerm.trim();
    this.cargarEventos(term ? { tipo_evento: term } : undefined);
  }

  nuevo(): void {
    this.router.navigate(['/sacramentos/eventos/formulario-eventos']);
  }

  editar(item: EventoRow): void {
    this.router.navigate(['/sacramentos/eventos/editar-evento', item.id]);
  }

  eliminar(item: EventoRow): void {
    const mensaje = `¿Deseas eliminar el evento ${item.tipo_evento}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.eventosService.eliminarEvento(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Evento eliminado correctamente');

          //  si borras el último de la página, retrocede
          if (this.dataEventos.length === 1 && this.pageIndex > 0) this.pageIndex--;

          const term = this.searchTerm.trim();
          this.cargarEventos(term ? { tipo_evento: term } : undefined);
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo eliminar el evento');
        }
      });
    });
  }
}

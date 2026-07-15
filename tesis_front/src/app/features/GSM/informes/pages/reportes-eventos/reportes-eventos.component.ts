import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import * as XLSX from 'xlsx';

import { AlertasService } from 'src/app/core/services/alertas.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';
import { EventosService } from 'src/app/features/GSM/eventos/services/eventos.service';
import { Eventos } from 'src/app/features/GSM/eventos/models/eventos';

function rangoFechasValidator(group: AbstractControl): ValidationErrors | null {
  const fi = group.get('fechaInicio')?.value;
  const ff = group.get('fechaFin')?.value;

  if (!fi || !ff) return null;

  const ini = new Date(fi).getTime();
  const fin = new Date(ff).getTime();

  return ini > fin ? { rangoInvalido: true } : null;
}

@Component({
  selector: 'app-reportes-eventos',
  templateUrl: './reportes-eventos.component.html',
  styleUrls: ['./reportes-eventos.component.css']
})
export class ReportesEventosComponent implements OnInit {

  form: FormGroup;
  loading = false;

  tiposEvento: Parametros[] = [];

  private mapaTiposEvento = new Map<string, string>();

  constructor(
    private fb: FormBuilder,
    private eventosService: EventosService,
    private mantenimientoService: MantenimientoService,
    private alertas: AlertasService,
  ) {
    this.form = this.fb.group({
      tipoEvento: ['', Validators.required],
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required],
    }, { validators: rangoFechasValidator });
  }

  ngOnInit(): void {
    this.cargarTiposEvento();
  }

  private cargarTiposEvento(): void {

    this.mantenimientoService.listarParametros({ page: 1, limit: 10000 })
      .subscribe({
        next: (resp: any) => {
          const params: Parametros[] = resp?.data ?? [];

          this.tiposEvento = params.filter(p => p.tipos === 'Tipo de Evento');

          this.mapaTiposEvento.clear();
          this.tiposEvento.forEach(t => this.mapaTiposEvento.set(t.codigo, t.descripcion));
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudieron cargar los tipos de evento');
        }
      });
  }

  generar(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      if (this.form.errors?.['rangoInvalido']) {
        this.alertas.toast('warning', 'La fecha inicio no puede ser mayor a la fecha final');
      } else {
        this.alertas.toast('warning', 'Completa el tipo de evento y el rango de fechas');
      }
      return;
    }

    const { tipoEvento, fechaInicio, fechaFin } = this.form.value;

    const params: any = {
      tipo_evento: tipoEvento,
      fechaInicio,
      fechaFin,
      page: 1,
      limit: 10000,
    };

    this.loading = true;

    this.eventosService.listarEventos(params)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (resp: any) => {
          const eventos: Eventos[] = resp?.data ?? [];

          eventos.sort((a, b) => {
            const fa = String((a as any).fecha_evento).localeCompare(String((b as any).fecha_evento));
            if (fa !== 0) return fa;
            return String((a as any).hora_evento).localeCompare(String((b as any).hora_evento));
          });

          this.exportarExcel(eventos, { tipoEvento, fechaInicio, fechaFin });
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo generar el reporte de eventos');
        }
      });
  }

  private exportarExcel(eventos: Eventos[], meta: { tipoEvento: string; fechaInicio: string; fechaFin: string }): void {
    const tipoDesc = this.mapaTiposEvento.get(meta.tipoEvento) ?? meta.tipoEvento;

    const rows = eventos.map(e => ({
      'ID': e.id,
      'Tipo evento': this.mapaTiposEvento.get((e as any).tipo_evento) ?? (e as any).tipo_evento,
      'Fecha evento': (e as any).fecha_evento,
      'Hora evento': (e as any).hora_evento,
      'Estado': (e as any).estado,
      'Grupo': (e as any).grupo,
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Reporte');

    const fileName = `reporte-eventos-${tipoDesc}-${meta.fechaInicio}-${meta.fechaFin}.xlsx`;
    XLSX.writeFile(wb, fileName);
  }
}

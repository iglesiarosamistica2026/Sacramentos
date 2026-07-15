import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { Intencion } from 'src/app/features/GSM/intenciones/models/intenciones';
import { IntencionesService } from 'src/app/features/GSM/intenciones/services/intenciones.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-reporte-misas',
  templateUrl: './reporte-misas.component.html',
  styleUrls: ['./reporte-misas.component.css']
})
export class ReporteMisasComponent implements OnInit {

  form: FormGroup;
  loading = false;

  motivos: Parametros[] = [];
  horarios: Parametros[] = [];

  private mapaMotivos = new Map<string, string>();
  private mapaHorarios = new Map<string, string>();

  constructor(
    private fb: FormBuilder,
    private intencionesService: IntencionesService,
    private mantenimientoService: MantenimientoService,
    private alertas: AlertasService
  ) {
    this.form = this.fb.group({
      motivo: ['', Validators.required],
      horario: ['', Validators.required],
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.cargarCatalogos();
  }

  private cargarCatalogos(): void {
    this.mantenimientoService.listarParametros({ page: 1, limit: 10000 })
      .subscribe({
        next: (resp: any) => {
          const params: Parametros[] = resp?.data ?? [];

          this.motivos = params.filter(p => p.tipos === 'Motivos de Misa');
          this.horarios = params.filter(p => p.tipos === 'Horarios de Misa');

          this.mapaMotivos.clear();
          this.mapaHorarios.clear();

          this.motivos.forEach(m => this.mapaMotivos.set(m.codigo, m.descripcion));
          this.horarios.forEach(h => this.mapaHorarios.set(h.codigo, h.descripcion));
        },
        error: () => {
          this.alertas.toast('error', 'No se pudieron cargar los parámetros');
        }
      });
  }

  generar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const v = this.form.value;

    const params = {
      page: 1,
      limit: 10000,
      motivo_misa: v.motivo,
      horario_misa: v.horario,
      fechaInicio: v.fechaInicio,
      fechaFin: v.fechaFin,
    };

    this.loading = true;

    this.intencionesService.listarIntenciones(params)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (resp: any) => this.generarExcel(resp?.data ?? []),
        error: () => this.alertas.toast('error', 'No se pudo generar el reporte')
      });
  }

  private generarExcel(data: Intencion[]): void {
    const rows = data.map(i => ({
      'ID': i.id,
      'Fecha emisión': i.fecha_emision,
      'Fecha misa': i.fecha_misa,
      'Motivo misa': this.mapaMotivos.get(i.motivo_misa) ?? i.motivo_misa,
      'Horario misa': this.mapaHorarios.get(i.horario_misa) ?? i.horario_misa,
      'Persona ofrece': i.persona_ofrece,
      'Detalle': i.detalle_misa,
      'Valor': i.valor,
      'Estado': i.estado
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Reporte de Misas');

    XLSX.writeFile(wb, 'reporte-misas.xlsx');
  }
}

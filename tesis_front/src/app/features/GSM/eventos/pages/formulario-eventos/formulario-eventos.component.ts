import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';

import { AlertasService } from 'src/app/core/services/alertas.service';
import { EventosService } from '../../services/eventos.service';

import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';

@Component({
  selector: 'app-formulario-eventos',
  templateUrl: './formulario-eventos.component.html',
  styleUrls: ['./formulario-eventos.component.css']
})
export class FormularioEventosComponent implements OnInit {

  idEvento = 0;
  loading = false;

  tiposEvento: Parametros[] = [];

  formularioEvento: FormGroup = this.fb.group({
    tipo_evento: [''],
    fecha_evento: [''],
    hora_evento: [''],
    estado: [''],
    grupo: [''],
  });

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private eventosService: EventosService,
    private parametrosService: MantenimientoService,
    private alertas: AlertasService
  ) { }

  ngOnInit(): void {
    this.idEvento = Number(this.route.snapshot.params['id'] || 0);

    this.cargarTiposEvento(() => {
      if (this.idEvento) this.cargarEvento(this.idEvento);
    });
  }

  esEdicion(): boolean {
    return this.idEvento > 0;
  }

  private cargarTiposEvento(onDone?: () => void): void {
    this.loading = true;

    this.parametrosService.listarParametros({ tipos: 'Tipo de Evento', page: 1, limit: 1000 })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (resp) => {
          this.tiposEvento = resp?.data ?? [];
          onDone?.();
        },
        error: (err) => {
          console.error(err);
          this.tiposEvento = [];
          this.alertas.toast('error', 'No se pudieron cargar los Tipos de Evento');
          onDone?.();
        }
      });
  }

  private dateToNoShift(dateStr: any): string | null {
    const d = String(dateStr || '').slice(0, 10);
    if (!d) return null;
    return `${d}T12:00:00`;
  }

  agregar(): void {
    if (this.loading) return;

    this.loading = true;

    const raw = this.formularioEvento.value;

    const payload: any = {
      ...raw,
      fecha_evento: this.dateToNoShift(raw.fecha_evento),
      hora_evento: raw.hora_evento ? `${raw.hora_evento}:00` : null,
      grupo: raw.grupo?.trim() || null,
      tipo_evento: raw.tipo_evento || null,
      estado: raw.estado || 'PROGRAMADO',
    };

    const request$ = this.esEdicion()
      ? this.eventosService.actualizarEvento(this.idEvento, payload)
      : this.eventosService.crearEvento(payload);

    request$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast('success', this.esEdicion() ? 'Evento actualizado correctamente' : 'Evento creado correctamente');
          this.router.navigate(['/sacramentos/eventos/registros-eventos']);
        },
        error: (err) => {

        }
      });
  }

  cargarEvento(id: number): void {
    this.loading = true;

    this.eventosService.obtenerEventoPorId(id)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (data: any) => {
          const fecha = String(data?.fecha_evento || '').slice(0, 10);


          const hora = typeof data?.hora_evento === 'string'
            ? data.hora_evento.slice(0, 5)
            : '';

          this.formularioEvento.patchValue({
            ...data,
            fecha_evento: fecha || '',
            hora_evento: hora,
            tipo_evento: data?.tipo_evento ?? '',
          });
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudo cargar el evento');
        }
      });
  }

  regresar(): void {
    this.router.navigate(['/sacramentos/eventos/registros-eventos']);
  }
}

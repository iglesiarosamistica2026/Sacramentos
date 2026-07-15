import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { AlertasService } from 'src/app/core/services/alertas.service';
import { IntencionesService } from '../../services/intenciones.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';

@Component({
  selector: 'app-formulario-intencion',
  templateUrl: './formulario-intencion.component.html',
  styleUrls: ['./formulario-intencion.component.css']
})
export class FormularioIntencionComponent implements OnInit {

  idIntencion = 0;
  loading = false;

  motivosMisa: Parametros[] = [];
  horariosMisa: Parametros[] = [];

  formularioIntencion: FormGroup = this.fb.group({
    fecha_emision: [''],
    estado: [''],
    fecha_misa: [''],
    motivo_misa: [''],
    persona_ofrece: [''],
    horario_misa: [''],
    detalle_misa: [''],
    valor: [0]
  });

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private intencionesService: IntencionesService,
    private parametrosService: MantenimientoService,
    private alertas: AlertasService
  ) { }

  ngOnInit(): void {
    this.idIntencion = Number(this.route.snapshot.params['id'] || 0);

    this.cargarCombos(() => {
      if (this.idIntencion) this.cargarIntencion(this.idIntencion);
    });
  }

  esEdicion(): boolean {
    return this.idIntencion > 0;
  }

  private cargarCombos(onDone?: () => void): void {
    this.loading = true;

    forkJoin({
      motivosResp: this.parametrosService.listarParametros({ tipos: 'Motivos de Misa', page: 1, limit: 1000 }),
      horariosResp: this.parametrosService.listarParametros({ tipos: 'Horarios de Misa', page: 1, limit: 1000 }),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ motivosResp, horariosResp }) => {
          this.motivosMisa = motivosResp?.data ?? [];
          this.horariosMisa = horariosResp?.data ?? [];
          onDone?.();
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'No se pudieron cargar Motivos/Horarios');
          this.motivosMisa = [];
          this.horariosMisa = [];
          onDone?.();
        }
      });
  }

  private dateToNoShift(dateStr: any): string | null {
    const d = String(dateStr || '').slice(0, 10);
    if (!d) return null;
    return `${d}T12:00:00`;
  }

  private getDescripcionByCodigo(list: Parametros[], codigoOrDesc: any): string {
    const val = String(codigoOrDesc ?? '').trim();
    if (!val) return '';
    const found = list.find(x => String(x.codigo).trim() === val);
    return found?.descripcion ?? val;
  }

  private getCodigoByCodigoOrDescripcion(list: Parametros[], codigoOrDesc: any): string {
    const val = String(codigoOrDesc ?? '').trim();
    if (!val) return '';

    const byCode = list.find(x => String(x.codigo).trim() === val);
    if (byCode) return String(byCode.codigo);

    const byDesc = list.find(x => String(x.descripcion).trim() === val);
    if (byDesc) return String(byDesc.codigo);

    return val;
  }

  agregar() {
    if (this.loading) return;

    this.loading = true;

    const datos: any = { ...this.formularioIntencion.value };

    datos.valor = Number(datos.valor);
    datos.fecha_misa = this.dateToNoShift(datos.fecha_misa);
    datos.fecha_emision = this.dateToNoShift(datos.fecha_emision);

    datos.motivo_misa = this.getDescripcionByCodigo(this.motivosMisa, datos.motivo_misa);
    datos.horario_misa = this.getDescripcionByCodigo(this.horariosMisa, datos.horario_misa);

    const request$ = this.idIntencion
      ? this.intencionesService.actualizarIntencion(this.idIntencion, datos)
      : this.intencionesService.crearIntencion(datos);

    request$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast('success', this.idIntencion ? 'Intención actualizada correctamente' : 'Intención creada correctamente');
          this.router.navigate(['/sacramentos/intencion/registros-intencion']);
        },
        error: (err) => {

        }
      });
  }

  cargarIntencion(id: number) {
    this.intencionesService.obtenerIntencionPorId(id).subscribe({
      next: (data: any) => {
        const patch = { ...data };
        patch.motivo_misa = this.getCodigoByCodigoOrDescripcion(this.motivosMisa, data?.motivo_misa);
        patch.horario_misa = this.getCodigoByCodigoOrDescripcion(this.horariosMisa, data?.horario_misa);

        this.formularioIntencion.patchValue(patch);
      },
      error: err => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar la intención');
      }
    });
  }

  regresar() {
    this.router.navigate(['/sacramentos/intencion/registros-intencion']);
  }
}
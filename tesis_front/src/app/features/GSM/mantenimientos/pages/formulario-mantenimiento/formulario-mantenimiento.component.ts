import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { MantenimientoService } from '../../services/mantenimiento.service';

@Component({
  selector: 'app-formulario-mantenimiento',
  templateUrl: './formulario-mantenimiento.component.html',
  styleUrls: ['./formulario-mantenimiento.component.css']
})
export class FormularioMantenimientoComponent implements OnInit {

  idParametro!: number;
  loading = false;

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

  formulario: FormGroup = this.fb.group({
    tipos: ['', Validators.required],
    codigo: ['',],
    descripcion: ['', Validators.required],
  });

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private mantenimientoService: MantenimientoService,
    private alertas: AlertasService
  ) { }

  ngOnInit(): void {
    this.idParametro = this.route.snapshot.params['id'];
    if (this.idParametro) this.cargarParametro(this.idParametro);
  }

  esEdicion(): boolean {
    return !!this.idParametro;
  }

  guardar() {
    if (this.loading) return;

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.alertas.toast('warning', 'Completa los campos obligatorios');
      return;
    }

    this.loading = true;

    const datos = {
      ...this.formulario.value,
      gcp: null,
      gsm: 1,
      cupo: null
    };

    const request$ = this.idParametro
      ? this.mantenimientoService.actualizarParametro(this.idParametro, datos)
      : this.mantenimientoService.crearParametro(datos);

    request$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast(
            'success',
            this.idParametro ? 'Parámetro actualizado correctamente' : 'Parámetro creado correctamente'
          );
          this.router.navigate(['/sacramentos/mantenimiento/registros-mantenimiento']);
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast(
            'error',
            this.idParametro ? 'Error al actualizar el parámetro' : 'Error al crear el parámetro'
          );
        }
      });
  }

  cargarParametro(id: number) {
    this.mantenimientoService.obtenerParametroPorId(id).subscribe({
      next: (data: any) => {
        this.formulario.patchValue({
          tipos: data.tipos,
          codigo: data.codigo,
          descripcion: data.descripcion
        });
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar el parámetro');
      }
    });
  }

  regresar() {
    this.router.navigate(['/sacramentos/mantenimiento/registros-mantenimiento']);
  }

  get f() { return this.formulario.controls; }



}

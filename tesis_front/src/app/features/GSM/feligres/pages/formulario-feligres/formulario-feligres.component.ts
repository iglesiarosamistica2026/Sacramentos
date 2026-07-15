import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { AlertasService } from 'src/app/core/services/alertas.service';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';



@Component({
  selector: 'app-formulario-feligres',
  templateUrl: './formulario-feligres.component.html',
  styleUrls: ['./formulario-feligres.component.css']
})
export class FormularioFeligresComponent implements OnInit {

  idFeligres!: number;
  loading = false;

  cantones: Parametros[] = [];
  nacionalidades: Parametros[] = [];

  formularioFeligres: FormGroup = this.fb.group({
    cedula: [''],
    nombres: [''],
    apellidos: [''],
    fecha_nacimiento: [''],
    ciudad_nacimiento: [''],
    domicilio: [''],
    correo: [''],
    localidad_Nacimiento: [''],
    sexo: [''],
    nacionalidad: ['']
  });

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private feligresService: FeligresService,
    private parametrosService: MantenimientoService,
    private alertas: AlertasService
  ) { }

  ngOnInit(): void {
    this.idFeligres = this.route.snapshot.params['id'];

    this.cargarCombos();

    if (this.idFeligres) {
      this.cargarFeligres(this.idFeligres);
    }
  }

  private cargarCombos(): void {
    forkJoin({
      cantonesResp: this.parametrosService.listarParametros({ tipos: 'Cantones', page: 1, limit: 1000 }),
      nacionalidadesResp: this.parametrosService.listarParametros({ tipos: 'Nacionalidad', page: 1, limit: 1000 }),
    }).subscribe({
      next: ({ cantonesResp, nacionalidadesResp }) => {
        this.cantones = cantonesResp?.data ?? [];
        this.nacionalidades = nacionalidadesResp?.data ?? [];
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudieron cargar Cantones/Nacionalidad');
        this.cantones = [];
        this.nacionalidades = [];
      }
    });
  }

  esEdicion(): boolean {
    return !!this.idFeligres;
  }

  agregar() {
    if (this.loading) return;

    this.loading = true;

    const datos = this.formularioFeligres.value;

    const request$ = this.idFeligres
      ? this.feligresService.actualizarFeligres(this.idFeligres, datos)
      : this.feligresService.crearFeligres(datos);

    request$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast(
            'success',
            this.idFeligres ? 'Feligrés actualizado correctamente' : 'Feligrés creado correctamente'
          );
          this.router.navigate(['/sacramentos/feligres/registros']);
        },
        error: () => {

        }
      });
  }

  cargarFeligres(id: number) {
    this.feligresService.obtenerFeligresPorId(id).subscribe({
      next: (data: any) => this.formularioFeligres.patchValue(data),
      error: err => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar el feligrés');
      }
    });
  }

  regresar() {
    this.router.navigate(['/sacramentos/feligres/registros']);
  }
}

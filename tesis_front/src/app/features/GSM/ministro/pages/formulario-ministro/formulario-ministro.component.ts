import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';

@Component({
  selector: 'app-formulario-ministro',
  templateUrl: './formulario-ministro.component.html',
  styleUrls: ['./formulario-ministro.component.css']
})
export class FormularioMinistroComponent implements OnInit {

  idMinistro!: number;
  cargosMinistro: Parametros[] = [];
  parroquias: Parametros[] = [];
  loading = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private ministroService: MinistroService,
    private alertas: AlertasService,
    private parametrosService: MantenimientoService,
  ) { }

  formularioMinistro: FormGroup = this.fb.group({
    nombres: [''],
    apellidos: [''],
    tipo_ministro: [''],
    fecha_nacimiento: [''],
    telefono: [''],
    correo: [''],
    parroquia: [''],
    firma: ['']
  });

  ngOnInit(): void {
    this.idMinistro = this.route.snapshot.params['id'];

    this.cargarCombos();

    if (this.idMinistro) {
      this.cargarMinistro(this.idMinistro);
    }
  }


  esEdicion(): boolean {
    return !!this.idMinistro;
  }

  private cargarCombos(): void {
    forkJoin({
      cargosResp: this.parametrosService.listarParametros({ tipos: 'Cargo Ministro', page: 1, limit: 1000 }),
      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 1000 }),
    }).subscribe({
      next: ({ cargosResp, parroquiasResp }) => {
        this.cargosMinistro = cargosResp?.data ?? [];
        this.parroquias = parroquiasResp?.data ?? [];
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudieron cargar cargos/parroquias');
        this.cargosMinistro = [];
        this.parroquias = [];
      }
    });
  }


  agregar() {
    if (this.loading) return;

    this.loading = true;

    if (this.formularioMinistro.invalid) {
      this.loading = false;
      this.formularioMinistro.markAllAsTouched();
      return;
    }

    const datos = this.formularioMinistro.value;

    const request$ = this.idMinistro
      ? this.ministroService.actualizarMinistro(this.idMinistro, datos)
      : this.ministroService.crearMinistro(datos);

    request$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast(
            'success',
            this.idMinistro ? 'Ministro actualizado correctamente' : 'Ministro creado correctamente'
          );
          this.router.navigate(['/sacramentos/ministro/registros']);
        },
        error: (err) => {
          console.error(err);
        }
      });
  }

  cargarMinistro(id: number) {
    this.ministroService.obtenerMinistroPorId(id).subscribe({
      next: (data: any) => {
        this.formularioMinistro.patchValue(data);
      },
      error: err => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar el ministro');
      }
    });
  }

  regresar() {
    this.router.navigate(['/sacramentos/ministro/registros']);
  }

}

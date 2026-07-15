import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { UsuariosService } from 'src/app/features/GSM/usuarios/services/usuarios.service';
import { AuthService } from 'src/app/auth/services/auth.service';

@Component({
  selector: 'app-formulario-usuario',
  templateUrl: './formulario-usuario.component.html',
  styleUrls: ['./formulario-usuario.component.css']
})
export class FormularioUsuarioComponent implements OnInit {

  idUsuario!: number;
  loading = false;

  roles: string[] = ['ADMIN', 'SECRETARIA', 'COORDINADOR'];
  mostrarPass = false;
  mostrarConfirm = false;

  formularioUsuario: FormGroup = this.fb.group({
    nombre: ['', Validators.required],
    correo: ['', [Validators.required, Validators.email]],
    rol: [null, Validators.required],
    contrasena: [''],
    confirmarContrasena: [''],
  });

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private usuariosService: UsuariosService,
    private authService: AuthService,
    private alertas: AlertasService
  ) { }

  ngOnInit(): void {
    this.idUsuario = Number(this.route.snapshot.paramMap.get('id')) || 0;

    if (this.esEdicion()) {
      this.cargarDatosEdicion();
      this.hacerPasswordOpcional();
    } else {
      this.hacerPasswordObligatoria();
    }
  }

  esEdicion(): boolean {
    return !!this.idUsuario;
  }

  private hacerPasswordObligatoria(): void {
    this.formularioUsuario.get('contrasena')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.formularioUsuario.get('confirmarContrasena')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.formularioUsuario.get('contrasena')?.updateValueAndValidity();
    this.formularioUsuario.get('confirmarContrasena')?.updateValueAndValidity();
  }

  private hacerPasswordOpcional(): void {
    this.formularioUsuario.get('contrasena')?.setValidators([Validators.minLength(6)]);
    this.formularioUsuario.get('confirmarContrasena')?.setValidators([Validators.minLength(6)]);
    this.formularioUsuario.get('contrasena')?.updateValueAndValidity();
    this.formularioUsuario.get('confirmarContrasena')?.updateValueAndValidity();
  }

  cargarDatosEdicion(): void {
    this.loading = true;

    this.usuariosService.obtenerUsuarioPorId(this.idUsuario)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (data: any) => {
          this.formularioUsuario.patchValue({
            nombre: data.nombre ?? '',
            correo: data.correo ?? '',
            rol: data.rol ?? null,
            contrasena: '',
            confirmarContrasena: ''
          });
        },
        error: () => this.alertas.toast('error', 'No se pudo cargar el usuario')
      });
  }

  guardar(): void {
    if (this.loading) return;

    const pass = String(this.formularioUsuario.value.contrasena || '').trim();
    const confirm = String(this.formularioUsuario.value.confirmarContrasena || '').trim();

    if (!this.esEdicion()) {
      if (pass !== confirm) {
        this.alertas.toast('error', 'Las contraseñas no coinciden');
        return;
      }
    } else {
      if (pass.length > 0 && pass !== confirm) {
        this.alertas.toast('error', 'Las contraseñas no coinciden');
        return;
      }
    }

    this.loading = true;

    const payload: any = {
      nombre: this.formularioUsuario.value.nombre,
      correo: this.formularioUsuario.value.correo,
      rol: this.formularioUsuario.value.rol,
    };

    if (pass.length > 0) {
      payload.contrasena = pass;
    }

    const request$ = this.esEdicion()
      ? this.usuariosService.actualizarUsuario(this.idUsuario, payload)
      : this.authService.registrar({ ...payload, contrasena: pass });

    request$
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: () => {
          this.alertas.toast('success', this.esEdicion() ? 'Usuario actualizado' : 'Usuario creado');
          this.regresar();
        },
        error: (err) => {
          if (err?.status === 400) return;

          this.alertas.toast('error', this.esEdicion() ? 'Error al actualizar' : 'Error al crear');
        }

      });
  }

  regresar(): void {
    this.router.navigate(['/sacramentos/usuarios/registros']);
  }
}

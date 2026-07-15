import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  verContrasena = false;
  errorAutenticacion = '';
  cargando = false;

  formularioLogin: FormGroup = this.fb.group({
    usuario: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private authService: AuthService
  ) { }

  iniciarSesion() {

    if (this.formularioLogin.invalid) {
      this.formularioLogin.markAllAsTouched();
      this.errorAutenticacion = 'Por favor complete todos los campos.';
      return;
    }

    this.errorAutenticacion = '';
    this.cargando = true;

    const body = {
      username: this.formularioLogin.value.usuario,
      contrasena: this.formularioLogin.value.password
    };

    this.authService.iniciarSesion(body).subscribe({
      next: () => {
        this.authService.me().subscribe({
          next: (resp) => {
            this.cargando = false;
            this.authService.setUser(resp.user);
            this.router.navigate(['/main']);
          },
          error: () => {
            this.cargando = false;
            this.errorAutenticacion = 'No se pudo validar la sesión.';
          }
        });
      },
      error: () => {
        this.cargando = false;
        this.errorAutenticacion = 'Usuario o contraseña incorrectos.';
      }
    });
  }

  alternarVisibilidadContrasena(): void {
    this.verContrasena = !this.verContrasena;
  }

}

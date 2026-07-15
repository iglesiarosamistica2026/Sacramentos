import { Component } from '@angular/core';
import { AuthService } from '../../../auth/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css']
})
export class MainComponent {

  usuario = 'Usuario';
  rolUsuario = '';

  constructor(
    private router: Router,
    private authService: AuthService) { }

  ngOnInit(): void {
    this.authService.me().subscribe({
      next: ({ user }) => {
        this.usuario = user?.nombre ?? 'Usuario';
        this.rolUsuario = user?.rol ?? '';
      },
      error: () => {
        this.usuario = 'Usuario';
        this.rolUsuario = '';
      }
    });
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion().subscribe({
      next: () => this.router.navigate(['/auth/login']),
      error: () => this.router.navigate(['/auth/login']),
    });
  }

  irCatequesis() { window.location.href = '/catequesis/'; }

  // irCatequesis() {  //   // this.router.navigate(['http://localhost:4200/'])
  //   window.location.href = 'http://localhost:4200';
  // }

  irChatbot() { window.location.href = '/chatbot/'; }
  irDashboard() {
    // window.open('http://192.168.100.76:8088/', '_blank', 'noopener,noreferrer');    
    window.open('http://parroquiarosamistica.cloud:8088/', '_blank', 'noopener,noreferrer');
  }

}

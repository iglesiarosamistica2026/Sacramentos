import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/auth/services/auth.service';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.component.html',
  styleUrls: ['./inicio.component.css']
})
export class InicioComponent implements OnInit {

  nombreUsuario = 'Usuario';

  constructor(private authService: AuthService) { }

  ngOnInit(): void {
    this.authService.me().subscribe({
      next: ({ user }) => {
        this.nombreUsuario = user?.nombre ?? 'Usuario';
      },
      error: () => {
        this.nombreUsuario = 'Usuario';
      }
    });
  }
}
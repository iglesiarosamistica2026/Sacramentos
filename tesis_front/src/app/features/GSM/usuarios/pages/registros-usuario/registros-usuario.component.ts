import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { UsuariosService } from 'src/app/features/GSM/usuarios/services/usuarios.service';
import { Usuario } from '../../models/usuarios';

@Component({
  selector: 'app-registros-usuario',
  templateUrl: './registros-usuario.component.html',
  styleUrls: ['./registros-usuario.component.css']
})
export class RegistrosUsuarioComponent implements OnInit {

  columnas = ['id', 'nombre', 'correo', 'rol', 'acciones'];

  dataUsuarios: Usuario[] = [];
  loading: boolean = false;

  totalRecords = 0;
  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50, 100];

  constructor(
    private router: Router,
    private usuariosService: UsuariosService,
    private alertas: AlertasService
  ) { }

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.loading = true;

    const page = this.pageIndex + 1;
    const limit = this.pageSize;

    this.usuariosService.listarUsuarios({ page, limit }).subscribe({
      next: (resp) => {
        this.dataUsuarios = resp.data ?? [];
        this.totalRecords = resp.total ?? 0;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar los usuarios', err);
        this.dataUsuarios = [];
        this.totalRecords = 0;
        this.loading = false;
      }
    });
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cargarUsuarios();
  }

  nuevoUsuario() {
    this.router.navigate(['/sacramentos/usuarios/formulario']);
  }

  editar(item: Usuario) {
    this.router.navigate(['/sacramentos/usuarios/editar', item.id]);
  }

  eliminar(item: Usuario) {
    const mensaje = `¿Deseas eliminar al usuario ${item.nombre}?`;

    this.alertas.confirmar(mensaje).then(confirmado => {
      if (!confirmado) return;

      this.usuariosService.eliminarUsuario(item.id).subscribe({
        next: () => {
          this.alertas.toast('success', 'Usuario eliminado correctamente');

          // ✅ si borras el último de la página, retrocede (igual que en feligres)
          if (this.dataUsuarios.length === 1 && this.pageIndex > 0) this.pageIndex--;

          this.cargarUsuarios();
        },
        error: (err) => {
          console.error(err);
          this.alertas.toast('error', 'Error al eliminar el usuario');
        }
      });
    });
  }
}

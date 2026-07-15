import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';

type Modulo = 'GCP' | 'GSM' | 'CHAT' | 'DASHBOARD';

interface MenuItem {
  texto: string;
  icon?: string;
  ruta?: string;
  alias?: string[];
  children?: MenuItem[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  menuAbierto = true;
  usuario = '';
  rolUsuario = '';
  menuActivo: string | null = null;
  moduloActivo: Modulo = 'GSM';

  modulos = [
    // { key: 'GCP' as Modulo, label: 'GCP' },
    { key: 'GSM' as Modulo, label: '' },
    // { key: 'CHAT' as Modulo, label: 'Chat' },
    // { key: 'DASHBOARD' as Modulo, label: 'Dashboard' },
  ];

  menusPorModulo: Record<Modulo, MenuItem[]> = {
    GCP: [
      // {
      //   texto: 'Cursos',
      //   children: [
      //     { texto: 'Página 1', ruta: 'gcp/pagina1' },
      //     { texto: 'Página 2', ruta: 'gcp/pagina2' },
      //   ],
      // },
    ],

    GSM: [
      {
        texto: 'Perfiles',
        icon: 'bi-people',
        children: [
          { texto: 'Usuarios', ruta: 'usuarios/registros' },
          { texto: 'Feligrés', ruta: 'feligres/registros' },
          { texto: 'Ministro', ruta: 'ministro/registros' },
        ]
      },
      {
        texto: 'Sacramentos',
        icon: 'bi-journal-text',
        children: [
          { texto: 'Bautizo', ruta: 'sacramento/registros-bautizo' },
          { texto: 'Comunión', ruta: 'sacramento/registros-comunion' },
          { texto: 'Confirmación', ruta: 'sacramento/registros-confirmacion' },
          { texto: 'Matrimonio', ruta: 'sacramento/registros-matrimonio' }
        ]
      },
      {
        texto: 'Permisos',
        icon: 'bi-shield-check',
        children: [
          { texto: 'Permiso de bautizo', ruta: 'permisos/registros-permiso-bautizo' },
          { texto: 'Permiso de comunión', ruta: 'permisos/registros-permiso-comunion' },
          { texto: 'Permiso de confirmación', ruta: 'permisos/registros-permiso-confirmacion' },
          { texto: 'Permiso de matrimonio', ruta: 'permisos/registros-permiso-matrimonio' },
        ]
      },
      {
        texto: 'Avisos',
        icon: 'bi-bell',
        children: [
          { texto: 'Aviso de comunión', ruta: 'avisos/registros-aviso-comunion' },
          { texto: 'Aviso de confirmación', ruta: 'avisos/registros-aviso-confirmacion' },
          { texto: 'Aviso de matrimonio', ruta: 'avisos/registros-aviso-matrimonio' },
        ]
      },
      {
        texto: 'Trámites',
        icon: 'bi-file-earmark-text',
        children: [
          { texto: 'Preparación a sacramentos', ruta: 'tramites/registros-preparacion-sacramentos' },
          { texto: 'Dispensa proclamas', ruta: 'tramites/registros-solicitud-proclamas' },
          { texto: 'Carta de confirmación', ruta: 'tramites/registros-carta-confirmacion' },
          { texto: 'Charla Prebautismal', ruta: 'tramites/registros-charla-prebautismal' },
        ]
      },
      {
        texto: 'Intenciones',
        icon: 'bi-calendar-heart',
        children: [
          { texto: 'Listado de Misas', ruta: 'intencion/registros-intencion' },
        ]
      },
      {
        texto: 'Eventos',
        icon: 'bi-calendar-event',
        children: [
          { texto: 'Eventos Programados', ruta: 'eventos/registros-eventos' },
        ]
      },
      {
        texto: 'Reportes',
        icon: 'bi-bar-chart',
        children: [
          { texto: 'Reportes de sacramentos', ruta: 'informe/reporte-sacrametos' },
          { texto: 'Reportes de intenciones de misa', ruta: 'informe/reporte-misas' },
          { texto: 'Reportes de eventos', ruta: 'informe/reporte-eventos' },
        ]
      },
      {
        texto: 'Mantenimientos',
        icon: 'bi-gear',
        children: [
          { texto: 'Tipo mantenimiento', ruta: 'mantenimiento/registros-mantenimiento' },
        ]
      },
      {
        texto: 'Firmar Certificados',
        icon: 'bi-pen',
        children: [
          { texto: 'Firmar PDF', ruta: 'pdf/fimar-documentos' },
        ]
      }
    ],
    CHAT: [
      // {
      //   texto: 'Chat',
      //   children: [
      //     { texto: 'Nuevo chat', ruta: '...' },
      //   ]
      // }
    ],

    DASHBOARD: [
      // {
      //   texto: 'Reportes',
      //   children: [
      //     { texto: 'Indicadores', ruta: '...' },
      //   ]
      // }
    ]
  };

  constructor(
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const datos = this.authService.obtenerDatosUsuario();

    this.cargarUsuario();

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {

      });

    this.sincronizarMenuConRuta();
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.sincronizarMenuConRuta());
  }

  private cargarUsuario(): void {
    this.authService.me().subscribe({
      next: ({ user }) => {
        this.usuario = user?.nombre ?? '';
        this.rolUsuario = user?.rol ?? '';
        // this.authService.setUser(user);
      },
      error: () => {
        this.usuario = '';
        this.rolUsuario = '';
        this.authService.setUser(null);
      }
    });
  }

  private sincronizarMenuConRuta(): void {
    const rutaActual = this.getRutaActualSinModulo();
    const padre = this.menuActual.find((item) =>
      item.children?.some((sub) => this.estaActivoSubmenu(sub))
    );
    this.menuActivo = padre?.texto ?? null;
  }


  get menuActual(): MenuItem[] {
    return this.filtrarMenuPorRol(
      this.menusPorModulo[this.moduloActivo]
    );
  }

  esAdmin(): boolean {
    return this.rolUsuario === 'ADMIN';
  }

  private filtrarMenuPorRol(menus: MenuItem[]): MenuItem[] {
    if (this.esAdmin()) {
      return menus;
    }

    return menus.map(menu => ({
      ...menu,
      children: menu.children?.filter(child => child.ruta !== 'usuarios/registros')
    }));
  }

  irAlMain() {
    this.router.navigate(['/main']);
  }

  cambiarModulo(modulo: Modulo) {
    this.moduloActivo = modulo;
    this.menuActivo = null;

    if (this.router.url.startsWith('/sacramentos/')) {
      this.router.navigateByUrl('/sacramentos', { replaceUrl: true });
    }
  }

  alternarSubmenu(menu: string) {
    this.menuActivo = this.menuActivo === menu ? null : menu;
  }

  alternarMenuLateral() {
    this.menuAbierto = !this.menuAbierto;
  }

  estaActivoSubmenu(sub: MenuItem): boolean {
    const rutaObjetivo = sub.ruta;
    if (!rutaObjetivo) return false;

    const rutaActual = this.getRutaActualSinModulo();
    if (rutaActual.startsWith(rutaObjetivo)) return true;

    const seccion = rutaObjetivo.split('/')[0];

    switch (seccion) {
      case 'sacramento': {
        const clave = this.extraerClaveDesdeRuta(rutaActual);
        return !!clave && rutaObjetivo === `sacramento/registros-${clave}`;
      }

      case 'permisos': {
        const clave = this.extraerClaveDesdeRuta(rutaActual);
        return !!clave && rutaObjetivo === `permisos/registros-${clave}`;
      }

      case 'avisos': {
        const clave = this.extraerClaveDesdeRuta(rutaActual);
        return !!clave && rutaObjetivo === `avisos/registros-${clave}`;
      }

      case 'tramites': {
        const clave = this.extraerClaveDesdeRuta(rutaActual);
        return !!clave && rutaObjetivo === `tramites/registros-${clave}`;
      }

      case 'intencion': {
        const clave = this.extraerClaveDesdeRuta(rutaActual);
        return !!clave && rutaObjetivo === `intencion/registros-${clave}`;
      }

      case 'informe': {
        const clave = this.extraerClaveDesdeRuta(rutaActual);
        return !!clave && rutaObjetivo === `informes/reporte-${clave}`;
      }

      case 'eventos': {
        const clave = this.extraerClaveDesdeRuta(rutaActual);
        return !!clave && rutaObjetivo === `eventos/registros-${clave}`;
      }


      case 'mantenimiento': {
        const clave = this.extraerClaveDesdeRuta(rutaActual);
        return !!clave && rutaObjetivo === `mantenimiento/registros-${clave}`;
      }

      default:
        if (rutaObjetivo.endsWith('/registros')) {
          return rutaActual.startsWith(`${seccion}/`);
        }

        return false;
    }
  }

  private getRutaActualSinModulo(): string {
    return this.router.url.replace('/sacramentos/', '').split('?')[0];
  }

  private extraerClaveDesdeRuta(rutaActual: string): string | null {
    const parte = rutaActual.split('/')[1] ?? '';
    const match = parte.match(/^(?:formulario|editar|registros)-([^/]+)(?:\/.*)?$/);
    return match ? match[1] : null;
  }


  cerrarSesion() {
    this.authService.cerrarSesion().subscribe({
      next: () => {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        this.router.navigate(['/auth/login']);
      },
      error: () => {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        this.router.navigate(['/auth/login']);
      }
    });
  }
}

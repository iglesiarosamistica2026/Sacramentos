import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RoleGuard } from 'src/app/core/guards/role.guard';

const routes: Routes = [

  {
    path: '',
    loadChildren: () => import('./inicio/inicio.module').then(m => m.InicioModule),
  },

  {
    path: 'usuarios',
    canActivate: [RoleGuard],
    data: { roles: ['ADMIN'] },
    loadChildren: () => import('./usuarios/usuarios.module').then(m => m.UsuariosModule),
  },
  {
    path: 'feligres',
    loadChildren: () => import('./feligres/feligres.module').then(m => m.FeligresModule),
  },
  {
    path: 'ministro',
    loadChildren: () => import('.//ministro/ministro.module').then(m => m.MinistroModule),
  },
  {
    path: 'sacramento',
    loadChildren: () => import('./sacramentos/sacramentos.module').then(m => m.SacramentosModule),
  },
  {
    path: 'permisos',
    loadChildren: () => import('./permisos/permisos.module').then(m => m.PermisosModule),
  },
  {
    path: 'avisos',
    loadChildren: () => import('./avisos/avisos.module').then(m => m.AvisosModule),
  },
  {
    path: 'tramites',
    loadChildren: () => import('./tramites/tramites.module').then(m => m.TramitesModule),
  },
  {
    path: 'informe',
    loadChildren: () => import('./informes/informes.module').then(m => m.InformesModule),
  },
  {
    path: 'intencion',
    loadChildren: () => import('./intenciones/intenciones.module').then(m => m.IntencionesModule),
  },
  {
    path: 'eventos',
    loadChildren: () => import('./eventos/eventos.module').then(m => m.EventosModule),
  },
  {
    path: 'mantenimiento',
    loadChildren: () => import('./mantenimientos/mantenimientos.module').then(m => m.MantenimientosModule),
  },
  {
    path: 'pdf',
    loadChildren: () => import('./firmar-pdf/firmar-pdf.module').then(m => m.FirmarPdfModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GSMRoutingModule { }

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FormularioPreSacramentosComponent } from './pages/preparacion-sacramentos/formulario-pre-sacramentos/formulario-pre-sacramentos.component';
import { RegistrosPreSacramentosComponent } from './pages/preparacion-sacramentos/registros-pre-sacramentos/registros-pre-sacramentos.component';
import { FormularioProclamasComponent } from './pages/solicitud-proclamas/formulario-proclamas/formulario-proclamas.component';
import { RegistrosProclamasComponent } from './pages/solicitud-proclamas/registros-proclamas/registros-proclamas.component';
import { FormularioCartaConfirmacionComponent } from './pages/carta-confirmacion/formulario-carta-confirmacion/formulario-carta-confirmacion.component';
import { RegistrosCartaConfirmacionComponent } from './pages/carta-confirmacion/registros-carta-confirmacion/registros-carta-confirmacion.component';
import { FormularioCharlaPrebautismalComponent } from './pages/charla-prebautismal/formulario-charla-prebautismal/formulario-charla-prebautismal.component';
import { RegistrosCharlaPrebautismalComponent } from './pages/charla-prebautismal/registros-charla-prebautismal/registros-charla-prebautismal.component';

const routes: Routes = [
  { path: 'formulario-preparacion-sacramentos', component: FormularioPreSacramentosComponent },
  { path: 'editar-preparacion-sacramentos/:id', component: FormularioPreSacramentosComponent },
  { path: 'registros-preparacion-sacramentos', component: RegistrosPreSacramentosComponent },

  { path: 'formulario-solicitud-proclamas', component: FormularioProclamasComponent },
  { path: 'editar-solicitud-proclamas/:id', component: FormularioProclamasComponent },
  { path: 'registros-solicitud-proclamas', component: RegistrosProclamasComponent },

  { path: 'formulario-carta-confirmacion', component: FormularioCartaConfirmacionComponent },
  { path: 'editar-carta-confirmacion/:id', component: FormularioCartaConfirmacionComponent },
  { path: 'registros-carta-confirmacion', component: RegistrosCartaConfirmacionComponent },

  { path: 'formulario-charla-prebautismal', component: FormularioCharlaPrebautismalComponent },
  { path: 'editar-charla-prebautismal/:id', component: FormularioCharlaPrebautismalComponent },
  { path: 'registros-charla-prebautismal', component: RegistrosCharlaPrebautismalComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TramitesRoutingModule { }

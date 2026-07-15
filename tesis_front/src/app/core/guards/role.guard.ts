import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { AuthService } from 'src/app/auth/services/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) { }

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const rolesPermitidos = route.data['roles'] as string[] | undefined;
    const rol = this.auth.getRol();

    if (!rol) return this.router.parseUrl('/auth/login');
    if (!rolesPermitidos || rolesPermitidos.length === 0) return true;

    if (rolesPermitidos.includes(rol)) return true;

    if (rol === 'ADMIN') return this.router.parseUrl('/sacramentos/usuarios');
    return this.router.parseUrl('/sacramentos/feligres');
  }
}

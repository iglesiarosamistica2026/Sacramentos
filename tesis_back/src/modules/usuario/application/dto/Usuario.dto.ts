import { Usuario } from '../../domain/entities/Usuario';

export class UsuarioDto {
  id: number;
  nombre: string;
  correo: string;
  rol: string;

  static fromDomain(u: Usuario): UsuarioDto {
    const dto = new UsuarioDto();
    dto.id = u.id;
    dto.nombre = u.nombre;
    dto.correo = u.correo;
    dto.rol = u.rol;

    return dto;
  }
}
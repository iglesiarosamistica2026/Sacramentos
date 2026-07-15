import { Usuario } from '../entities/Usuario';

export interface UsuarioRepository {
  crear(usuario: Usuario): Promise<Usuario>;
  buscarPorId(id: number): Promise<Usuario | null>;
  buscarPorCorreo(correo: string): Promise<Usuario | null>;

  buscarPorLogin(login: string): Promise<Usuario | null>;

  listar(page?: number, limit?: number): Promise<{ data: Usuario[]; total: number }>;
  actualizar(usuario: Usuario): Promise<void>;
  eliminar(id: number): Promise<void>;
}

export const USUARIO_REPOSITORY = Symbol('USUARIO_REPOSITORY');

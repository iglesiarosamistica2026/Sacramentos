import { Permiso } from "../entities/Permiso";
import { PermisosFilters } from "../entities/PermisosFilters";

export interface PermisoRepository {
  crear(permiso: Permiso): Promise<Permiso>;
  buscarPorId(id: number): Promise<Permiso | null>;

  listar(
    filtros?: PermisosFilters,
    page?: number,
    limit?: number
  ): Promise<{ data: Permiso[]; total: number }>;

  actualizar(permiso: Permiso): Promise<void>;
  eliminar(id: number): Promise<void>;
}

export const PERMISO_REPOSITORY = Symbol('PERMISO_REPOSITORY');

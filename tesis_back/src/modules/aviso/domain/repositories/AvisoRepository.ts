import { Aviso } from "../entities/Aviso";
import { AvisosFilters } from "../entities/AvisosFilters";

export interface AvisoRepository {
  crear(aviso: Aviso): Promise<Aviso>;
  buscarPorId(id: number): Promise<Aviso | null>;

  listar(
    filtros?: AvisosFilters,
    page?: number,
    limit?: number
  ): Promise<{ data: Aviso[]; total: number }>;

  actualizar(aviso: Aviso): Promise<void>;
  eliminar(id: number): Promise<void>;
}

export const AVISO_REPOSITORY = Symbol('AVISO_REPOSITORY');

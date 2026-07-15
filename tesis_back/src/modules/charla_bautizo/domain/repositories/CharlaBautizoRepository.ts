import { CharlaBautizo } from "../entities/CharlaBautizo";
import { CharlaBautizoFilters } from "../entities/CharlaBautizoFilters";

export interface CharlaBautizoRepository {
  crear(charla: CharlaBautizo): Promise<CharlaBautizo>;
  buscarPorId(id: number): Promise<CharlaBautizo | null>;

  listar(
    filtros?: CharlaBautizoFilters,
    page?: number,
    limit?: number
  ): Promise<{ data: CharlaBautizo[]; total: number }>;

  actualizar(charla: CharlaBautizo): Promise<void>;
  eliminar(id: number): Promise<void>;
}

export const CHARLA_BAUTIZO_REPOSITORY = Symbol('CHARLA_BAUTIZO_REPOSITORY');

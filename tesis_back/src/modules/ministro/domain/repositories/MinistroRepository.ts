import { Ministro } from "../entities/Ministro";
import { MinistroFilters } from "../entities/MinistroFilters";

export interface MinistroRepository {
  crear(ministro: Ministro): Promise<Ministro>;
  buscarPorId(id: number): Promise<Ministro | null>;
  listar(
    filtros?: MinistroFilters,
    page?: number,
    limit?: number
  ): Promise<{ data: Ministro[]; total: number }>;

  actualizar(ministro: Ministro): Promise<void>;
  eliminar(id: number): Promise<void>;
}

export const MINISTRO_REPOSITORY = Symbol('MINISTRO_REPOSITORY');

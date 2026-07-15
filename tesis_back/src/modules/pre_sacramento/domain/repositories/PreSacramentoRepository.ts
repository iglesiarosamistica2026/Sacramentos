import { PreSacramento } from "../entities/PreSacramento";
import { PreSacramentoFilters } from "../entities/PreSacramentoFilters";

export interface PreSacramentoRepository {
  crear(preSacramento: PreSacramento): Promise<PreSacramento>;
  buscarPorId(id: number): Promise<PreSacramento | null>;

  listar(
    filtros?: PreSacramentoFilters,
    page?: number,
    limit?: number
  ): Promise<{ data: PreSacramento[]; total: number }>;

  actualizar(preSacramento: PreSacramento): Promise<void>;
  eliminar(id: number): Promise<void>;
}

export const PRE_SACRAMENTO_REPOSITORY = Symbol('PRE_SACRAMENTO_REPOSITORY');

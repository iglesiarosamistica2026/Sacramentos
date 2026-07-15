import { Feligres } from "../entities/Feligres";
import { FeligresFilters } from "../entities/FeligresFilters";

export interface FeligresRepository {
  crear(feligres: Feligres): Promise<Feligres>;
  buscarPorId(id: number): Promise<Feligres | null>;
  buscarPorCedula(cedula: string): Promise<Feligres | null>;

  listar(
    filtros?: FeligresFilters,
    page?: number,
    limit?: number
  ): Promise<{ data: Feligres[]; total: number }>;

  actualizar(feligres: Feligres): Promise<void>;
  eliminar(id: number): Promise<void>;
}

export const FELIGRES_REPOSITORY = Symbol('FELIGRES_REPOSITORY');

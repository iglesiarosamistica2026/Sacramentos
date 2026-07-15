import { Parametro } from "../entities/Parametro";
import { ParametroFilters } from "../entities/ParametroFilters";

export interface ParametroRepository {
  crear(parametro: Parametro): Promise<Parametro>;
  buscarPorId(id: number): Promise<Parametro | null>;
  listar(
    filtros?: ParametroFilters,
    page?: number,
    limit?: number
  ): Promise<{ data: Parametro[]; total: number }>;

  actualizar(parametro: Parametro): Promise<void>;
  eliminar(id: number): Promise<void>;
  obtenerSiguienteCodigo(prefijo: string, tipos: string): Promise<string>;
}

export const PARAMETRO_REPOSITORY = Symbol('PARAMETRO_REPOSITORY');

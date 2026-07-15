import { HistorialSacramental } from "../entities/HistorialSacramental";
import { HistorialSacramentalFilters } from "../entities/HistorialSacramentalFilters";

export interface HistorialSacramentalRepository {
  crear(historial: HistorialSacramental): Promise<HistorialSacramental>;
  buscarPorId(id: number): Promise<HistorialSacramental | null>;
  listar(
    filtros?: HistorialSacramentalFilters,
    page?: number,
    limit?: number
  ): Promise<{ data: HistorialSacramental[]; total: number }>;
  actualizar(historial: HistorialSacramental): Promise<void>;
  eliminar(id: number): Promise<void>;
}

export const HISTORIAL_SACRAMENTAL_REPOSITORY = Symbol('HISTORIAL_SACRAMENTAL_REPOSITORY');

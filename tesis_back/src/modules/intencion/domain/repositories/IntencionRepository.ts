import { IntencionFilters } from "../entities/IntencionFilters";
import { Intencion } from "../entities/Intencion";

export interface IntencionRepository {
  crear(intencion: Intencion): Promise<Intencion>;
  buscarPorId(id: number): Promise<Intencion | null>;

  listar(
    filtros?: IntencionFilters,
    page?: number,
    limit?: number
  ): Promise<{ data: Intencion[]; total: number }>;

  actualizar(intencion: Intencion): Promise<void>;
  eliminar(id: number): Promise<void>;
}

export const INTENCION_REPOSITORY = Symbol('INTENCION_REPOSITORY');

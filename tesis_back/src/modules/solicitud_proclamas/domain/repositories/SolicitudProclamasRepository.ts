import { SolicitudProclamas } from "../entities/SolicitudProclamas";
import { SolicitudProclamasFilters } from "../entities/SolicitudProclamasFilters";

export interface SolicitudProclamasRepository {
  crear(solicitud: SolicitudProclamas): Promise<SolicitudProclamas>;
  buscarPorId(id: number): Promise<SolicitudProclamas | null>;

  listar(
    filtros?: SolicitudProclamasFilters,
    page?: number,
    limit?: number
  ): Promise<{ data: SolicitudProclamas[]; total: number }>;

  actualizar(solicitud: SolicitudProclamas): Promise<void>;
  eliminar(id: number): Promise<void>;
}

export const SOLICITUD_PROCLAMAS_REPOSITORY = Symbol('SOLICITUD_PROCLAMAS_REPOSITORY');

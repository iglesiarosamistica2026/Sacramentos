import { EventoFilters } from "../entities/EventoFilters";
import { Eventos } from "../entities/Eventos";

export interface EventosRepository {
    crear(eventos: Eventos): Promise<Eventos>;
    buscarPorId(id: number): Promise<Eventos | null>;

    listar(
        filtros?: EventoFilters,
        page?: number,
        limit?: number
    ): Promise<{ data: Eventos[]; total: number }>;

    actualizar(eventos: Eventos): Promise<void>;
    eliminar(id: number): Promise<void>;
}

export const EVENTOS_REPOSITORY = Symbol('EVENTOS_REPOSITORY');

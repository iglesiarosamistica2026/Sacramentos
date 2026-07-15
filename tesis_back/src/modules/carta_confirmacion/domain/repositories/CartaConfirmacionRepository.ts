import { CartaConfirmacion } from "../entities/CartaConfirmacion";
import { CartaConfirmacionFilters } from "../entities/CartaConfirmacionFilters";

export interface CartaConfirmacionRepository {
    crear(carta_confirmacion: CartaConfirmacion): Promise<CartaConfirmacion>;
    buscarPorId(id: number): Promise<CartaConfirmacion | null>;

    listar(
        filtros?: CartaConfirmacionFilters,
        page?: number,
        limit?: number
    ): Promise<{ data: CartaConfirmacion[]; total: number }>;

    actualizar(carta_confirmacion: CartaConfirmacion): Promise<void>;
    eliminar(id: number): Promise<void>;
}

export const CARTA_CONFIRMACION_REPOSITORY = Symbol('CARTA_CONFIRMACION_REPOSITORY');

import { SelectQueryBuilder } from "typeorm";
import { CartaConfirmacionEntity } from "../persistence/entities/cartaConfirmacion.entity";
import { CartaConfirmacionFilters } from "../../domain/entities/CartaConfirmacionFilters";

export function applyCartaConfirmacionFilters(
    qb: SelectQueryBuilder<CartaConfirmacionEntity>,
    filtros: CartaConfirmacionFilters,
) {
    if (filtros.tipo) {
        qb.andWhere('LOWER(c.tipo_sacramento) = LOWER(:tipo)', {
            tipo: filtros.tipo,
        });
    }

    if (filtros.feligres && filtros.feligres.trim() !== '') {
        const term = `%${filtros.feligres.trim().toLowerCase()}%`;

        qb.leftJoin('feligres', 'f1', 'f1.id = c.persona_sacramento');

        qb.andWhere(
            `LOWER(CONCAT(f1.nombres, ' ', f1.apellidos)) LIKE :term`,
            { term }
        );
    }

    return qb;
}

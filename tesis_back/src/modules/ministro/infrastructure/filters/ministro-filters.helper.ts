import { SelectQueryBuilder } from "typeorm";
import { MinistroEntity } from "../persistence/entities/ministro.entity";
import { MinistroFilters } from "../../domain/entities/MinistroFilters";

export function applyMinistroFilters(
    qb: SelectQueryBuilder<MinistroEntity>,
    filtros: MinistroFilters,
) {
    if (filtros.nombreCompleto && filtros.nombreCompleto.trim() !== '') {
        const q = filtros.nombreCompleto.trim().toLowerCase().replace(/\s+/g, ' ');

        qb.andWhere(
            `
      (
        LOWER(CONCAT(m.nombres, ' ', m.apellidos)) LIKE :q
        OR LOWER(CONCAT(m.apellidos, ' ', m.nombres)) LIKE :q
      )
      `,
            { q: `%${q}%` },
        );
    }

    return qb;
}

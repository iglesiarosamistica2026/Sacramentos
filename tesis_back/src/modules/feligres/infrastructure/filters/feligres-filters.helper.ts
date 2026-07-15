import { SelectQueryBuilder } from "typeorm";
import { FeligresEntity } from "../persistence/entities/feligres.entity";
import { FeligresFilters } from "../../domain/entities/FeligresFilters";

export function applyFeligresFilters(
    qb: SelectQueryBuilder<FeligresEntity>,
    filtros: FeligresFilters,
) {
    if (filtros.nombreCompleto && filtros.nombreCompleto.trim() !== '') {
        const q = filtros.nombreCompleto.trim().toLowerCase().replace(/\s+/g, ' ');

        qb.andWhere(
            `
      (
        LOWER(CONCAT(f.nombres, ' ', f.apellidos)) LIKE :q
        OR LOWER(CONCAT(f.apellidos, ' ', f.nombres)) LIKE :q
      )
      `,
            { q: `%${q}%` },
        );
    }

    return qb;
}

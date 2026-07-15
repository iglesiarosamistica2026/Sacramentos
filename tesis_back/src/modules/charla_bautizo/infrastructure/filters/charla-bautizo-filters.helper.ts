import { SelectQueryBuilder } from "typeorm";
import { CharlaBautizoEntity } from "../persistence/entities/charla_bautizo.entity";
import { CharlaBautizoFilters } from "../../domain/entities/CharlaBautizoFilters";

export function applyCharlaBautizoFilters(
    qb: SelectQueryBuilder<CharlaBautizoEntity>,
    filtros: CharlaBautizoFilters,
) {
    if (filtros.certificado_tipo) {
        qb.andWhere('LOWER(c.certificado_tipo) = LOWER(:certificado_tipo)', {
            certificado_tipo: filtros.certificado_tipo,
        });
    }

    if (filtros.feligres) {
        const term = `%${filtros.feligres.toLowerCase()}%`;

        qb.leftJoin('feligres', 'f', 'f.id = c.feligres_bautizar')
            .andWhere(
                `(LOWER(CONCAT(f.nombres, ' ', f.apellidos)) LIKE :term
          OR LOWER(f.nombres) LIKE :term
          OR LOWER(f.apellidos) LIKE :term)`,
                { term }
            );
    }

    return qb;
}

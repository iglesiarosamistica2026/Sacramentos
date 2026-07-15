import { SelectQueryBuilder } from "typeorm";
import { AvisoEntity } from "../persistence/entities/aviso.entity";
import { AvisosFilters } from "../../domain/entities/AvisosFilters";

export function applyAvisosFilters(
    qb: SelectQueryBuilder<AvisoEntity>,
    filtros: AvisosFilters,
) {
    if (filtros.tipo) {
        qb.andWhere('LOWER(a.tipo_sacramento) = LOWER(:tipo)', {
            tipo: filtros.tipo,
        });
    }

    if (filtros.personaId) {
        qb.andWhere('h.persona_sacramento1 = :personaId', { personaId: filtros.personaId });
    }

    if (filtros.feligres && filtros.feligres.trim() !== '') {
        const term = `%${filtros.feligres.trim().toLowerCase()}%`;

        qb.leftJoin('feligres', 'f1', 'f1.id = a.persona_sacramento1');
        qb.leftJoin('feligres', 'f2', 'f2.id = a.persona_sacramento2');

        qb.andWhere(
            `(
        LOWER(CONCAT(f1.nombres, ' ', f1.apellidos)) LIKE :term
        OR LOWER(CONCAT(f2.nombres, ' ', f2.apellidos)) LIKE :term
      )`,
            { term }
        );
    }

    return qb;
}

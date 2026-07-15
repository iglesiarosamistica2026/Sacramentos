import { SelectQueryBuilder } from "typeorm";
import { PermisoEntity } from "../persistence/entities/permiso.entity";
import { PermisosFilters } from "../../domain/entities/PermisosFilters";

export function applyPermisoFilters(
    qb: SelectQueryBuilder<PermisoEntity>,
    filtros: PermisosFilters,
) {
    if (filtros.tipo) {
        qb.andWhere('LOWER(h.tipo_sacramento) = LOWER(:tipo)', {
            tipo: filtros.tipo,
        });
    }

    if (filtros.personaId) {
        qb.andWhere('h.persona_sacramento1 = :personaId', { personaId: filtros.personaId });
    }

    if (filtros.feligres && filtros.feligres.trim()) {
        const term = `%${filtros.feligres.trim().toLowerCase()}%`;
        qb.leftJoin('feligres', 'f1', 'f1.id = h.persona_sacramento1');
        qb.leftJoin('feligres', 'f2', 'f2.id = h.persona_sacramento2');
        qb.andWhere(
            `
      (
        LOWER(CONCAT(f1.nombres, ' ', f1.apellidos)) LIKE :term
        OR LOWER(CONCAT(f2.nombres, ' ', f2.apellidos)) LIKE :term
      )
      `,
            { term },
        );
    }

    return qb;
}

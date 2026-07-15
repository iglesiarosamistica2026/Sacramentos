import { SelectQueryBuilder } from "typeorm";
import { SolicitudProclamasEntity } from "../persistence/entities/solicitud_proclamas.entity";
import { SolicitudProclamasFilters } from "../../domain/entities/SolicitudProclamasFilters";

export function applySolicitudProclamasFilters(
    qb: SelectQueryBuilder<SolicitudProclamasEntity>,
    filtros: SolicitudProclamasFilters,
) {
    if (filtros.feligres && filtros.feligres.trim() !== '') {
        const term = `%${filtros.feligres.trim().toLowerCase()}%`;

        qb.leftJoin('feligres', 'fn', 'fn.id = sp.novio');
        qb.leftJoin('feligres', 'fv', 'fv.id = sp.novia');

        qb.andWhere(
            `(
        LOWER(CONCAT(fn.nombres, ' ', fn.apellidos)) LIKE :term
        OR LOWER(CONCAT(fv.nombres, ' ', fv.apellidos)) LIKE :term
      )`,
            { term }
        );
    }

    return qb;
}

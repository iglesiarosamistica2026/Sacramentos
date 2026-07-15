import { SelectQueryBuilder } from "typeorm";
import { HistorialSacramentalEntity } from "../persistence/entities/historial_sacramental.entity";
import { HistorialSacramentalFilters } from "../../domain/entities/HistorialSacramentalFilters";

export function applyHistorialFilters(
    qb: SelectQueryBuilder<HistorialSacramentalEntity>,
    filtros: HistorialSacramentalFilters,
) {
    if (filtros.tipo) {
        qb.andWhere('LOWER(h.tipo_sacramento) = LOWER(:tipo)', { tipo: filtros.tipo });
    }

    if (filtros.personaId) {
        qb.andWhere('h.persona_sacramento1 = :personaId', { personaId: filtros.personaId });
    }

    const { fechaInicio, fechaFin } = filtros;

    if (fechaInicio && fechaFin) {
        qb.andWhere('h.fecha_sacramento BETWEEN :fechaInicio AND :fechaFin', { fechaInicio, fechaFin });
    } else if (fechaInicio) {
        qb.andWhere('h.fecha_sacramento >= :fechaInicio', { fechaInicio });
    } else if (fechaFin) {
        qb.andWhere('h.fecha_sacramento <= :fechaFin', { fechaFin });
    }

    if (filtros.feligres && filtros.feligres.trim() !== '') {
        const q = filtros.feligres.trim().toLowerCase().replace(/\s+/g, ' ');
        qb.leftJoin('feligres', 'f', 'f.id = h.persona_sacramento1');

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

import { SelectQueryBuilder } from 'typeorm';
import { IntencionEntity } from '../persistence/entities/intencion.entity';
import { IntencionFilters } from '../../domain/entities/IntencionFilters';

export function applyIntencionFilters(
    qb: SelectQueryBuilder<IntencionEntity>,
    filtros: IntencionFilters,
) {

    if (filtros.motivo_misa) {
        qb.andWhere('i.motivo_misa = :motivo', {
            motivo: filtros.motivo_misa,
        });
    }

    if (filtros.horario_misa) {
        qb.andWhere('i.horario_misa = :horario', {
            horario: filtros.horario_misa,
        });
    }

    if (filtros.persona_ofrece && filtros.persona_ofrece.trim() !== '') {
        const term = `%${filtros.persona_ofrece.trim().toLowerCase()}%`;
        qb.andWhere('LOWER(i.persona_ofrece) LIKE :term', { term });
    }

    const { fechaInicio, fechaFin } = filtros;

    if (fechaInicio && fechaFin) {
        qb.andWhere('i.fecha_misa BETWEEN :fechaInicio AND :fechaFin', {
            fechaInicio,
            fechaFin,
        });
    } else if (fechaInicio) {
        qb.andWhere('i.fecha_misa >= :fechaInicio', { fechaInicio });
    } else if (fechaFin) {
        qb.andWhere('i.fecha_misa <= :fechaFin', { fechaFin });
    }

    return qb;
}

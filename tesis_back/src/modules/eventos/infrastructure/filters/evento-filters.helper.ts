import { SelectQueryBuilder } from 'typeorm';
import { EventosEntity } from '../persistence/entities/eventos.entity';
import { EventoFilters } from '../../domain/entities/EventoFilters';

export function applyEventoFilters(
    qb: SelectQueryBuilder<EventosEntity>,
    filtros: EventoFilters,
) {
    if (filtros.tipo_evento) {
        qb.andWhere('LOWER(e.tipo_evento) = LOWER(:tipo_evento)', {
            tipo_evento: filtros.tipo_evento,
        });
    }

    const { fechaInicio, fechaFin } = filtros;

    if (fechaInicio && fechaFin) {
        qb.andWhere('e.fecha_evento BETWEEN :fechaInicio AND :fechaFin', {
            fechaInicio,
            fechaFin,
        });
    } else if (fechaInicio) {
        qb.andWhere('e.fecha_evento >= :fechaInicio', { fechaInicio });
    } else if (fechaFin) {
        qb.andWhere('e.fecha_evento <= :fechaFin', { fechaFin });
    }

    return qb;
}

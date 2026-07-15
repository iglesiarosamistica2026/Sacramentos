import { ParametroFilters } from "src/modules/parametro/domain/entities/ParametroFilters";
import { ParametroEntity } from "src/modules/parametro/infrastructure/persistence/entities/parametro.entity";
import { SelectQueryBuilder } from "typeorm";


export function applyParametroFilters(
    qb: SelectQueryBuilder<ParametroEntity>,
    filtros: ParametroFilters,
) {
    if (filtros.tipos) {
        qb.andWhere('LOWER(p.tipos) = LOWER(:tipos)', { tipos: filtros.tipos });
    }

    if (filtros.codigo) {
        qb.andWhere('LOWER(p.codigo) LIKE LOWER(:codigo)', { codigo: `%${filtros.codigo}%` });
    }

    if (filtros.descripcion) {
        qb.andWhere('LOWER(p.descripcion) LIKE LOWER(:descripcion)', { descripcion: `%${filtros.descripcion}%` });
    }

    if (filtros.gsm !== undefined) {
        qb.andWhere('p.gsm = :gsm', { gsm: filtros.gsm });
    }

    return qb;
}

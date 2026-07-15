import { SelectQueryBuilder } from 'typeorm';
import { PreSacramentoEntity } from '../persistence/entities/pre_sacramento.entity';
import { PreSacramentoFilters } from '../../domain/entities/PreSacramentoFilters';

export function applyPreSacramentoFilters(
    qb: SelectQueryBuilder<PreSacramentoEntity>,
    filtros: PreSacramentoFilters,
) {
    if (filtros.tipo && filtros.tipo.trim() !== '') {
        qb.andWhere('LOWER(p.tipo_sacramento) = LOWER(:tipo)', {
            tipo: filtros.tipo.trim(),
        });
    }

    if (filtros.feligres && filtros.feligres.trim() !== '') {
        const term = `%${filtros.feligres.trim().toLowerCase()}%`;

        qb.leftJoin('feligres', 'f', 'f.id = p.persona_sacramento');

        qb.andWhere(
            `LOWER(CONCAT(f.nombres, ' ', f.apellidos)) LIKE :term`,
            { term }
        );
    }

    return qb;
}

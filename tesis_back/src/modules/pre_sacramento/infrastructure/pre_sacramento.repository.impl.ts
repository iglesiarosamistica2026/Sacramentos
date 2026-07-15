import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { PreSacramento } from "../domain/entities/PreSacramento";
import { PreSacramentoRepository } from "../domain/repositories/PreSacramentoRepository";
import { PreSacramentoEntity } from "./persistence/entities/pre_sacramento.entity";
import { PreSacramentoFilters } from "../domain/entities/PreSacramentoFilters";
import { applyPreSacramentoFilters } from "./filters/pre-sacramento-filters.helper";

@Injectable()
export class PreSacramentoRepositoryImpl implements PreSacramentoRepository {
    constructor(
        @InjectRepository(PreSacramentoEntity)
        private readonly ormRepo: Repository<PreSacramentoEntity>,
    ) { }

    async crear(pre: PreSacramento): Promise<PreSacramento> {
        const nuevo = new PreSacramentoEntity();

        nuevo.fecha = pre.fecha;
        nuevo.tipo_sacramento = pre.tipo_sacramento;
        nuevo.persona_sacramento = pre.persona_sacramento;
        nuevo.vicario_parroquial = pre.vicario_parroquial;
        nuevo.vicario_episcopal = pre.vicario_episcopal;

        const guardado = await this.ormRepo.save(nuevo);

        return new PreSacramento(
            guardado.id,
            guardado.fecha,
            guardado.tipo_sacramento,
            guardado.persona_sacramento,
            guardado.vicario_parroquial,
            guardado.vicario_episcopal,
        );
    }

    async buscarPorId(id: number): Promise<PreSacramento | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new PreSacramento(
            encontrado.id,
            encontrado.fecha,
            encontrado.tipo_sacramento,
            encontrado.persona_sacramento,
            encontrado.vicario_parroquial,
            encontrado.vicario_episcopal,
        );
    }

    async listar(
        filtros?: PreSacramentoFilters,
        page = 1,
        limit = 10
    ): Promise<{ data: PreSacramento[]; total: number }> {

        const qb = this.ormRepo.createQueryBuilder('p');

        if (filtros) applyPreSacramentoFilters(qb, filtros);

        qb.skip((page - 1) * limit).take(limit);
        qb.orderBy('p.id', 'DESC');
        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(
                (p) =>
                    new PreSacramento(
                        p.id,
                        p.fecha,
                        p.tipo_sacramento,
                        p.persona_sacramento,
                        p.vicario_parroquial,
                        p.vicario_episcopal,
                    )
            ),
            total
        };
    }

    async actualizar(pre: PreSacramento): Promise<void> {
        const existente = await this.ormRepo.findOne({ where: { id: pre.id } });
        if (!existente) throw new Error('PreSacramento no encontrado');

        existente.fecha = pre.fecha;
        existente.tipo_sacramento = pre.tipo_sacramento;
        existente.persona_sacramento = pre.persona_sacramento;
        existente.vicario_parroquial = pre.vicario_parroquial;
        existente.vicario_episcopal = pre.vicario_episcopal;

        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

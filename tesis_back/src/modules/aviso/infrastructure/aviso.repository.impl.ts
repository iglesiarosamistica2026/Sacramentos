import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { AvisoRepository } from "../domain/repositories/AvisoRepository";
import { AvisoEntity } from "./persistence/entities/aviso.entity";
import { Aviso } from "../domain/entities/Aviso";
import { AvisosFilters } from "../domain/entities/AvisosFilters";
import { applyAvisosFilters } from "./filters/avisos-filters.helper";

@Injectable()
export class AvisoRepositoryImpl implements AvisoRepository {
    constructor(
        @InjectRepository(AvisoEntity)
        private readonly ormRepo: Repository<AvisoEntity>,
    ) { }

    async crear(aviso: Aviso): Promise<Aviso> {
        const nuevo = new AvisoEntity();

        nuevo.tipo_sacramento = aviso.tipo_sacramento;
        nuevo.fecha_aviso = aviso.fecha_aviso;
        nuevo.parroquia_destino = aviso.parroquia_destino;
        nuevo.persona_sacramento1 = aviso.persona_sacramento1;
        nuevo.padre1 = aviso.padre1;
        nuevo.madre1 = aviso.madre1;
        nuevo.persona_sacramento2 = aviso.persona_sacramento2;
        nuevo.vicario_parroquial = aviso.vicario_parroquial;
        nuevo.vicario_episcopal = aviso.vicario_episcopal;

        const guardado = await this.ormRepo.save(nuevo);

        return new Aviso(
            guardado.id,
            guardado.tipo_sacramento,
            guardado.fecha_aviso,
            guardado.parroquia_destino,
            guardado.persona_sacramento1,
            guardado.padre1,
            guardado.madre1,
            guardado.persona_sacramento2,
            guardado.vicario_parroquial,
            guardado.vicario_episcopal,
        );
    }

    async buscarPorId(id: number): Promise<Aviso | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new Aviso(
            encontrado.id,
            encontrado.tipo_sacramento,
            encontrado.fecha_aviso,
            encontrado.parroquia_destino,
            encontrado.persona_sacramento1,
            encontrado.padre1,
            encontrado.madre1,
            encontrado.persona_sacramento2,
            encontrado.vicario_parroquial,
            encontrado.vicario_episcopal,
        );
    }

    async listar(
        filtros?: AvisosFilters,
        page = 1,
        limit = 10
    ): Promise<{ data: Aviso[]; total: number }> {

        const qb = this.ormRepo.createQueryBuilder('a');

        if (filtros) applyAvisosFilters(qb, filtros);

        qb.skip((page - 1) * limit).take(limit);
        qb.orderBy('a.id', 'DESC');

        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(
                (p) =>
                    new Aviso(
                        p.id,
                        p.tipo_sacramento,
                        p.fecha_aviso,
                        p.parroquia_destino,
                        p.persona_sacramento1,
                        p.padre1,
                        p.madre1,
                        p.persona_sacramento2,
                        p.vicario_parroquial,
                        p.vicario_episcopal,
                    )
            ),
            total
        };
    }

    async actualizar(aviso: Aviso): Promise<void> {
        const existente = await this.ormRepo.findOne({ where: { id: aviso.id } });
        if (!existente) throw new Error('Aviso no encontrado');

        existente.tipo_sacramento = aviso.tipo_sacramento;
        existente.fecha_aviso = aviso.fecha_aviso;
        existente.parroquia_destino = aviso.parroquia_destino;
        existente.persona_sacramento1 = aviso.persona_sacramento1;
        existente.padre1 = aviso.padre1;
        existente.madre1 = aviso.madre1;
        existente.persona_sacramento2 = aviso.persona_sacramento2;
        existente.vicario_parroquial = aviso.vicario_parroquial;
        existente.vicario_episcopal = aviso.vicario_episcopal;

        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

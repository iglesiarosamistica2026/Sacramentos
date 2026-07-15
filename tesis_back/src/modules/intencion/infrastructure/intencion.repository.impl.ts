import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IntencionEntity } from "./persistence/entities/intencion.entity";
import { Repository } from "typeorm";
import { IntencionRepository } from "../domain/repositories/IntencionRepository";
import { Intencion } from "../domain/entities/Intencion";
import { IntencionFilters } from "../domain/entities/IntencionFilters";
import { applyIntencionFilters } from "./filters/intencion-filters.helper";

@Injectable()
export class IntencionRepositoryImpl implements IntencionRepository {

    constructor(
        @InjectRepository(IntencionEntity)
        private readonly ormRepo: Repository<IntencionEntity>,
    ) { }

    async crear(intencion: Intencion): Promise<Intencion> {
        const entity = new IntencionEntity();

        entity.fecha_emision = intencion.fecha_emision;
        entity.estado = intencion.estado;
        entity.fecha_misa = intencion.fecha_misa;
        entity.motivo_misa = intencion.motivo_misa;
        entity.persona_ofrece = intencion.persona_ofrece;
        entity.horario_misa = intencion.horario_misa;
        entity.detalle_misa = intencion.detalle_misa;
        entity.valor = intencion.valor;

        const guardado = await this.ormRepo.save(entity);

        return new Intencion(
            guardado.id,
            guardado.fecha_emision,
            guardado.estado,
            guardado.fecha_misa,
            guardado.motivo_misa,
            guardado.persona_ofrece,
            guardado.horario_misa,
            guardado.detalle_misa,
            guardado.valor,
        );
    }

    async buscarPorId(id: number): Promise<Intencion | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new Intencion(
            encontrado.id,
            encontrado.fecha_emision,
            encontrado.estado,
            encontrado.fecha_misa,
            encontrado.motivo_misa,
            encontrado.persona_ofrece,
            encontrado.horario_misa,
            encontrado.detalle_misa,
            encontrado.valor,
        );
    }

    async listar(
        filtros?: IntencionFilters,
        page = 1,
        limit = 10
    ): Promise<{ data: Intencion[]; total: number }> {

        const qb = this.ormRepo.createQueryBuilder('i');

        if (filtros) {
            applyIntencionFilters(qb, filtros);
        }

        qb.skip((page - 1) * limit).take(limit);
        qb.orderBy('i.id', 'DESC');

        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(i =>
                new Intencion(
                    i.id,
                    i.fecha_emision,
                    i.estado,
                    i.fecha_misa,
                    i.motivo_misa,
                    i.persona_ofrece,
                    i.horario_misa,
                    i.detalle_misa,
                    i.valor,
                )
            ),
            total
        };
    }


    async actualizar(intencion: Intencion): Promise<void> {
        const existente = await this.ormRepo.findOne({ where: { id: intencion.id } });
        if (!existente) throw new Error('Intención no encontrada');

        existente.fecha_emision = intencion.fecha_emision;
        existente.estado = intencion.estado;
        existente.fecha_misa = intencion.fecha_misa;
        existente.motivo_misa = intencion.motivo_misa;
        existente.persona_ofrece = intencion.persona_ofrece;
        existente.horario_misa = intencion.horario_misa;
        existente.detalle_misa = intencion.detalle_misa;
        existente.valor = intencion.valor;

        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

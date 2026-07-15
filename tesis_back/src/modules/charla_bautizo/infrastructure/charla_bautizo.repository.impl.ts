import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { CharlaBautizo } from "../domain/entities/CharlaBautizo";
import { CharlaBautizoRepository } from "../domain/repositories/CharlaBautizoRepository";
import { CharlaBautizoEntity } from "./persistence/entities/charla_bautizo.entity";
import { CharlaBautizoFilters } from "../domain/entities/CharlaBautizoFilters";
import { applyCharlaBautizoFilters } from "./filters/charla-bautizo-filters.helper";

@Injectable()
export class CharlaBautizoRepositoryImpl implements CharlaBautizoRepository {
    constructor(
        @InjectRepository(CharlaBautizoEntity)
        private readonly ormRepo: Repository<CharlaBautizoEntity>,
    ) { }

    async crear(charla: CharlaBautizo): Promise<CharlaBautizo> {
        const nuevo = new CharlaBautizoEntity();

        nuevo.fecha = charla.fecha;
        nuevo.parroquia = charla.parroquia;
        nuevo.feligres_bautizar = charla.feligres_bautizar;
        nuevo.madre = charla.madre;
        nuevo.padre = charla.padre;
        nuevo.padrino = charla.padrino;
        nuevo.madrina = charla.madrina;
        nuevo.certificado_tipo = charla.certificado_tipo;

        nuevo.vicario_parroquial = charla.vicario_parroquial;
        nuevo.vicario_episcopal = charla.vicario_episcopal;
        nuevo.observacion = charla.observacion;

        const guardado = await this.ormRepo.save(nuevo);

        return new CharlaBautizo(
            guardado.id,
            guardado.fecha,
            guardado.parroquia,
            guardado.feligres_bautizar,
            guardado.madre,
            guardado.padre,
            guardado.padrino,
            guardado.madrina,
            guardado.certificado_tipo,
            guardado.vicario_parroquial,
            guardado.vicario_episcopal,
            guardado.observacion
        );
    }

    async buscarPorId(id: number): Promise<CharlaBautizo | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new CharlaBautizo(
            encontrado.id,
            encontrado.fecha,
            encontrado.parroquia,
            encontrado.feligres_bautizar,
            encontrado.madre,
            encontrado.padre,
            encontrado.padrino,
            encontrado.madrina,
            encontrado.certificado_tipo,
            encontrado.vicario_parroquial,
            encontrado.vicario_episcopal,
            encontrado.observacion
        );
    }
    async listar(
        filtros?: CharlaBautizoFilters,
        page = 1,
        limit = 10
    ): Promise<{ data: CharlaBautizo[]; total: number }> {

        const qb = this.ormRepo.createQueryBuilder('c');

        if (filtros) {
            applyCharlaBautizoFilters(qb, filtros);
        }
        qb.orderBy('c.id', 'DESC');
        qb.skip((page - 1) * limit).take(limit);

        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(
                (c) =>
                    new CharlaBautizo(
                        c.id,
                        c.fecha,
                        c.parroquia,
                        c.feligres_bautizar,
                        c.madre,
                        c.padre,
                        c.padrino,
                        c.madrina,
                        c.certificado_tipo,
                        c.vicario_parroquial,
                        c.vicario_episcopal,
                        c.observacion
                    )
            ),
            total,
        };
    }

    async actualizar(charla: CharlaBautizo): Promise<void> {
        const existente = await this.ormRepo.findOne({ where: { id: charla.id } });
        if (!existente) throw new Error('CharlaBautizo no encontrada');

        existente.fecha = charla.fecha;
        existente.parroquia = charla.parroquia;
        existente.feligres_bautizar = charla.feligres_bautizar;
        existente.madre = charla.madre;
        existente.padre = charla.padre;
        existente.padrino = charla.padrino;
        existente.madrina = charla.madrina;
        existente.certificado_tipo = charla.certificado_tipo;

        existente.vicario_parroquial = charla.vicario_parroquial;
        existente.vicario_episcopal = charla.vicario_episcopal;
        existente.observacion = charla.observacion;

        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

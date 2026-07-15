import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { SolicitudProclamas } from "../domain/entities/SolicitudProclamas";
import { SolicitudProclamasRepository } from "../domain/repositories/SolicitudProclamasRepository";
import { SolicitudProclamasEntity } from "./persistence/entities/solicitud_proclamas.entity";
import { SolicitudProclamasFilters } from "../domain/entities/SolicitudProclamasFilters";
import { applySolicitudProclamasFilters } from "./filters/solicitud-proclamas-filters.helper";

@Injectable()
export class SolicitudProclamasRepositoryImpl implements SolicitudProclamasRepository {
    constructor(
        @InjectRepository(SolicitudProclamasEntity)
        private readonly ormRepo: Repository<SolicitudProclamasEntity>,
    ) { }

    async crear(solicitud: SolicitudProclamas): Promise<SolicitudProclamas> {
        const nuevo = new SolicitudProclamasEntity();

        nuevo.fecha = solicitud.fecha;
        nuevo.parroquia = solicitud.parroquia;
        nuevo.novio = solicitud.novio;
        nuevo.novia = solicitud.novia;
        nuevo.parroco_dirigido = solicitud.parroco_dirigido;
        nuevo.vicario_parroquial = solicitud.vicario_parroquial;
        nuevo.vicario_episcopal = solicitud.vicario_episcopal;

        const guardado = await this.ormRepo.save(nuevo);

        return new SolicitudProclamas(
            guardado.id,
            guardado.fecha,
            guardado.parroquia,
            guardado.novio,
            guardado.novia,
            guardado.parroco_dirigido,
            guardado.vicario_parroquial,
            guardado.vicario_episcopal,
        );
    }

    async buscarPorId(id: number): Promise<SolicitudProclamas | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new SolicitudProclamas(
            encontrado.id,
            encontrado.fecha,
            encontrado.parroquia,
            encontrado.novio,
            encontrado.novia,
            encontrado.parroco_dirigido,
            encontrado.vicario_parroquial,
            encontrado.vicario_episcopal,
        );
    }

    async listar(
        filtros?: SolicitudProclamasFilters,
        page = 1,
        limit = 10
    ): Promise<{ data: SolicitudProclamas[]; total: number }> {

        const qb = this.ormRepo.createQueryBuilder('sp');

        if (filtros) applySolicitudProclamasFilters(qb, filtros);
        qb.orderBy('sp.id', 'DESC');

        qb.skip((page - 1) * limit).take(limit);

        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(
                (s) =>
                    new SolicitudProclamas(
                        s.id,
                        s.fecha,
                        s.parroquia,
                        s.novio,
                        s.novia,
                        s.parroco_dirigido,
                        s.vicario_parroquial,
                        s.vicario_episcopal,
                    )
            ),
            total
        };
    }


    async actualizar(solicitud: SolicitudProclamas): Promise<void> {
        const existente = await this.ormRepo.findOne({ where: { id: solicitud.id } });
        if (!existente) throw new Error('Solicitud de Proclamas no encontrada');

        existente.fecha = solicitud.fecha;
        existente.parroquia = solicitud.parroquia;
        existente.novio = solicitud.novio;
        existente.novia = solicitud.novia;
        existente.parroco_dirigido = solicitud.parroco_dirigido;
        existente.vicario_parroquial = solicitud.vicario_parroquial;
        existente.vicario_episcopal = solicitud.vicario_episcopal;

        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

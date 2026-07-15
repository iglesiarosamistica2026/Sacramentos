import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EventosEntity } from "./persistence/entities/eventos.entity";
import { Repository } from "typeorm";
import { EventosRepository } from "../domain/repositories/EventosRepository";
import { Eventos } from "../domain/entities/Eventos";
import { EventoFilters } from "../domain/entities/EventoFilters";
import { applyEventoFilters } from "./filters/evento-filters.helper";

@Injectable()
export class EventosRepositoryImpl implements EventosRepository {

    constructor(
        @InjectRepository(EventosEntity)
        private readonly ormRepo: Repository<EventosEntity>,
    ) { }

    async crear(evento: Eventos): Promise<Eventos> {
        const entity = new EventosEntity();

        entity.tipo_evento = evento.tipo_evento;
        entity.fecha_evento = evento.fecha_evento;
        entity.hora_evento = evento.hora_evento;
        entity.estado = evento.estado;
        entity.grupo = evento.grupo;

        const guardado = await this.ormRepo.save(entity);

        return new Eventos(
            guardado.id,
            guardado.tipo_evento,
            guardado.fecha_evento,
            guardado.hora_evento,
            guardado.estado,
            guardado.grupo,
        );
    }

    async buscarPorId(id: number): Promise<Eventos | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new Eventos(
            encontrado.id,
            encontrado.tipo_evento,
            encontrado.fecha_evento,
            encontrado.hora_evento,
            encontrado.estado,
            encontrado.grupo,
        );
    }

    async listar(
        filtros?: EventoFilters,
        page = 1,
        limit = 10
    ): Promise<{ data: Eventos[]; total: number }> {

        const qb = this.ormRepo.createQueryBuilder('e');

        if (filtros) {
            applyEventoFilters(qb, filtros);
        }
        qb.orderBy('e.id', 'DESC');
        // qb.orderBy('e.fecha_evento', 'DESC').addOrderBy('e.hora_evento', 'DESC');

        qb.skip((page - 1) * limit).take(limit);

        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(e => new Eventos(
                e.id,
                e.tipo_evento,
                e.fecha_evento,
                e.hora_evento,
                e.estado,
                e.grupo,
            )),
            total
        };
    }


    async actualizar(evento: Eventos): Promise<void> {
        const existente = await this.ormRepo.findOne({
            where: { id: evento.id },
        });

        if (!existente) throw new Error('Evento no encontrado');

        existente.tipo_evento = evento.tipo_evento;
        existente.fecha_evento = evento.fecha_evento;
        existente.hora_evento = evento.hora_evento;
        existente.estado = evento.estado;
        existente.grupo = evento.grupo;

        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

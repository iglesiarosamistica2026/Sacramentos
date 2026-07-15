import { Injectable } from "@nestjs/common";
import { MinistroRepository } from "../domain/repositories/MinistroRepository";
import { InjectRepository } from "@nestjs/typeorm";
import { MinistroEntity } from "./persistence/entities/ministro.entity";
import { Repository } from "typeorm";
import { Ministro } from "../domain/entities/Ministro";
import { MinistroFilters } from "../domain/entities/MinistroFilters";
import { applyMinistroFilters } from "./filters/ministro-filters.helper";

@Injectable()
export class MinistroRepositoryImpl implements MinistroRepository {
    constructor(
        @InjectRepository(MinistroEntity)
        private readonly ormRepo: Repository<MinistroEntity>,
    ) { }

    async crear(ministro: Ministro): Promise<Ministro> {
        const nuevo = new MinistroEntity();

        nuevo.nombres = ministro.nombres;
        nuevo.apellidos = ministro.apellidos;
        nuevo.tipo_ministro = ministro.tipo_ministro;
        nuevo.fecha_nacimiento = ministro.fecha_nacimiento;
        nuevo.telefono = ministro.telefono;
        nuevo.correo = ministro.correo;
        nuevo.firma = ministro.firma;
        nuevo.parroquia = ministro.parroquia;

        const guardado = await this.ormRepo.save(nuevo);

        return new Ministro(
            guardado.id,
            guardado.nombres,
            guardado.apellidos,
            guardado.tipo_ministro,
            guardado.fecha_nacimiento,
            guardado.telefono,
            guardado.correo,
            guardado.firma,
            guardado.parroquia
        );
    }

    async buscarPorId(id: number): Promise<Ministro | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new Ministro(
            encontrado.id,
            encontrado.nombres,
            encontrado.apellidos,
            encontrado.tipo_ministro,
            encontrado.fecha_nacimiento,
            encontrado.telefono,
            encontrado.correo,
            encontrado.firma,
            encontrado.parroquia
        );
    }

    async listar(
        filtros?: MinistroFilters,
        page = 1,
        limit = 10
    ): Promise<{ data: Ministro[]; total: number }> {

        const qb = this.ormRepo.createQueryBuilder('m');

        if (filtros) applyMinistroFilters(qb, filtros);

        qb.skip((page - 1) * limit).take(limit);
        qb.orderBy('m.id', 'DESC');
        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(m => new Ministro(
                m.id,
                m.nombres,
                m.apellidos,
                m.tipo_ministro,
                m.fecha_nacimiento,
                m.telefono,
                m.correo,
                m.firma,
                m.parroquia
            )),
            total
        };
    }

    async actualizar(ministro: Ministro): Promise<void> {
        const existente = await this.ormRepo.findOne({ where: { id: ministro.id } });
        if (!existente) throw new Error('Ministro no encontrado');

        existente.nombres = ministro.nombres;
        existente.apellidos = ministro.apellidos;
        existente.tipo_ministro = ministro.tipo_ministro;
        existente.fecha_nacimiento = ministro.fecha_nacimiento;
        existente.telefono = ministro.telefono;
        existente.correo = ministro.correo;
        existente.firma = ministro.firma;
        existente.parroquia = ministro.parroquia;

        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

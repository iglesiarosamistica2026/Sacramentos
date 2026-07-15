import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { FeligresRepository } from "../domain/repositories/FeligresRepository";
import { FeligresEntity } from "./persistence/entities/feligres.entity";
import { Feligres } from "../domain/entities/Feligres";
import { FeligresFilters } from "../domain/entities/FeligresFilters";
import { applyFeligresFilters } from "./filters/feligres-filters.helper";

@Injectable()
export class FeligresRepositoryImpl implements FeligresRepository {
    constructor(
        @InjectRepository(FeligresEntity)
        private readonly ormRepo: Repository<FeligresEntity>,
    ) { }

    async crear(feligres: Feligres): Promise<Feligres> {
        const nuevoEntity = new FeligresEntity();

        nuevoEntity.cedula = feligres.cedula;
        nuevoEntity.nombres = feligres.nombres;
        nuevoEntity.apellidos = feligres.apellidos;
        nuevoEntity.fecha_nacimiento = feligres.fecha_nacimiento;
        nuevoEntity.ciudad_nacimiento = feligres.ciudad_nacimiento;
        nuevoEntity.localidad_Nacimiento = feligres.localidad_Nacimiento;
        nuevoEntity.domicilio = feligres.domicilio;
        nuevoEntity.correo = feligres.correo;
        nuevoEntity.sexo = feligres.sexo;
        nuevoEntity.nacionalidad = feligres.nacionalidad;

        const guardado = await this.ormRepo.save(nuevoEntity);

        return new Feligres(
            guardado.id,
            guardado.cedula,
            guardado.nombres,
            guardado.apellidos,
            guardado.fecha_nacimiento,
            guardado.ciudad_nacimiento,
            guardado.domicilio,
            guardado.correo,
            guardado.localidad_Nacimiento,
            guardado.sexo,
            guardado.nacionalidad,
        );
    }

    async buscarPorId(id: number): Promise<Feligres | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new Feligres(
            encontrado.id,
            encontrado.cedula,
            encontrado.nombres,
            encontrado.apellidos,
            encontrado.fecha_nacimiento,
            encontrado.ciudad_nacimiento,
            encontrado.domicilio,
            encontrado.correo,
            encontrado.localidad_Nacimiento,
            encontrado.sexo,
            encontrado.nacionalidad
        );
    }

    async buscarPorCedula(cedula: string): Promise<Feligres | null> {
        const encontrado = await this.ormRepo.findOne({ where: { cedula } });
        if (!encontrado) return null;

        return new Feligres(
            encontrado.id,
            encontrado.cedula,
            encontrado.nombres,
            encontrado.apellidos,
            encontrado.fecha_nacimiento,
            encontrado.ciudad_nacimiento,
            encontrado.domicilio,
            encontrado.correo,
            encontrado.localidad_Nacimiento,
            encontrado.sexo,
            encontrado.nacionalidad
        );
    }


    async listar(
        filtros?: FeligresFilters,
        page = 1,
        limit = 10
    ): Promise<{ data: Feligres[]; total: number }> {

        const qb = this.ormRepo.createQueryBuilder('f');

        if (filtros) applyFeligresFilters(qb, filtros);

        qb.skip((page - 1) * limit).take(limit);
        qb.orderBy('f.id', 'DESC');

        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(
                (u) =>
                    new Feligres(
                        u.id,
                        u.cedula,
                        u.nombres,
                        u.apellidos,
                        u.fecha_nacimiento,
                        u.ciudad_nacimiento,
                        u.domicilio,
                        u.correo,
                        u.localidad_Nacimiento,
                        u.sexo,
                        u.nacionalidad
                    )
            ),
            total
        };
    }



    async actualizar(feligres: Feligres): Promise<void> {
        const existente = await this.ormRepo.findOne({ where: { id: feligres.id } });
        if (!existente) throw new Error('Feligres no encontrado');

        existente.cedula = feligres.cedula;
        existente.nombres = feligres.nombres;
        existente.apellidos = feligres.apellidos;
        existente.fecha_nacimiento = feligres.fecha_nacimiento;
        existente.ciudad_nacimiento = feligres.ciudad_nacimiento;
        existente.localidad_Nacimiento = feligres.localidad_Nacimiento;
        existente.domicilio = feligres.domicilio;
        existente.correo = feligres.correo;
        existente.sexo = feligres.sexo;
        existente.nacionalidad = feligres.nacionalidad;

        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

import { Injectable } from "@nestjs/common";
import { PermisoRepository } from "../domain/repositories/PermisoRepository";
import { InjectRepository } from "@nestjs/typeorm";
import { PermisoEntity } from "./persistence/entities/permiso.entity";
import { Repository } from "typeorm";
import { Permiso } from "../domain/entities/Permiso";
import { PermisosFilters } from "../domain/entities/PermisosFilters";
import { applyPermisoFilters } from "./filters/permisos-filters.helper";

@Injectable()
export class PermisoRepositoryImpl implements PermisoRepository {
    constructor(
        @InjectRepository(PermisoEntity)
        private readonly ormRepo: Repository<PermisoEntity>,
    ) { }

    async crear(permiso: Permiso): Promise<Permiso> {
        const nuevo = new PermisoEntity();

        nuevo.tipo_sacramento = permiso.tipo_sacramento;
        nuevo.fecha_permiso = permiso.fecha_permiso;
        nuevo.parroquia_destino = permiso.parroquia_destino;
        nuevo.parroco_destino = permiso.parroco_destino;
        nuevo.persona_sacramento1 = permiso.persona_sacramento1;
        nuevo.padre1 = permiso.padre1;
        nuevo.madre1 = permiso.madre1;
        nuevo.persona_sacramento2 = permiso.persona_sacramento2;
        nuevo.observacion = permiso.observacion;
        nuevo.vicario_parroquial = permiso.vicario_parroquial;
        nuevo.vicario_episcopal = permiso.vicario_episcopal;

        const guardado = await this.ormRepo.save(nuevo);

        return new Permiso(
            guardado.id,
            guardado.tipo_sacramento,
            guardado.fecha_permiso,
            guardado.parroquia_destino,
            guardado.parroco_destino,
            guardado.persona_sacramento1,
            guardado.padre1,
            guardado.madre1,
            guardado.persona_sacramento2,
            guardado.observacion,
            guardado.vicario_parroquial,
            guardado.vicario_episcopal
        );
    }

    async buscarPorId(id: number): Promise<Permiso | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new Permiso(
            encontrado.id,
            encontrado.tipo_sacramento,
            encontrado.fecha_permiso,
            encontrado.parroquia_destino,
            encontrado.parroco_destino,
            encontrado.persona_sacramento1,
            encontrado.padre1,
            encontrado.madre1,
            encontrado.persona_sacramento2,
            encontrado.observacion,
            encontrado.vicario_parroquial,
            encontrado.vicario_episcopal
        );
    }

    async listar(
        filtros?: PermisosFilters,
        page = 1,
        limit = 10
    ): Promise<{ data: Permiso[]; total: number }> {

        const qb = this.ormRepo.createQueryBuilder('h');

        if (filtros) applyPermisoFilters(qb, filtros);

        qb.skip((page - 1) * limit).take(limit);
        qb.orderBy('h.id', 'DESC');
        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(
                (p) =>
                    new Permiso(
                        p.id,
                        p.tipo_sacramento,
                        p.fecha_permiso,
                        p.parroquia_destino,
                        p.parroco_destino,
                        p.persona_sacramento1,
                        p.padre1,
                        p.madre1,
                        p.persona_sacramento2,
                        p.observacion,
                        p.vicario_parroquial,
                        p.vicario_episcopal
                    )
            ),
            total
        };
    }

    async actualizar(permiso: Permiso): Promise<void> {
        const existente = await this.ormRepo.findOne({ where: { id: permiso.id } });
        if (!existente) throw new Error('Permiso no encontrado');

        existente.tipo_sacramento = permiso.tipo_sacramento;
        existente.fecha_permiso = permiso.fecha_permiso;
        existente.parroquia_destino = permiso.parroquia_destino;
        existente.parroco_destino = permiso.parroco_destino;
        existente.persona_sacramento1 = permiso.persona_sacramento1;
        existente.padre1 = permiso.padre1;
        existente.madre1 = permiso.madre1;
        existente.persona_sacramento2 = permiso.persona_sacramento2;
        existente.observacion = permiso.observacion;
        existente.vicario_parroquial = permiso.vicario_parroquial;
        existente.vicario_episcopal = permiso.vicario_episcopal;

        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

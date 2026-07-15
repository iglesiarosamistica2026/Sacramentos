import { Injectable } from "@nestjs/common";
import type { ParametroRepository } from "../domain/repositories/ParametroRepository";
import { InjectRepository } from "@nestjs/typeorm";
import { ParametroEntity } from "./persistence/entities/parametro.entity";
import { Repository } from "typeorm";
import { Parametro } from "../domain/entities/Parametro";
import { applyParametroFilters } from "./filters/parametro-filters.helper";
import { ParametroFilters } from "../domain/entities/ParametroFilters";

@Injectable()
export class ParametroRepositoryImpl implements ParametroRepository {
    constructor(
        @InjectRepository(ParametroEntity)
        private readonly ormRepo: Repository<ParametroEntity>,
    ) { }

    async obtenerSiguienteCodigo(prefijo: string, tipos: string): Promise<string> {

        const ultimo = await this.ormRepo.createQueryBuilder('p')
            .select(['p.codigo'])
            .where('p.tipos = :tipos', { tipos })
            .andWhere('p.codigo LIKE :pref', { pref: `${prefijo}%` })
            .orderBy('LENGTH(p.codigo)', 'DESC')
            .addOrderBy('p.codigo', 'DESC')
            .getOne();

        const ultimoNumero = ultimo?.codigo
            ? Number(String(ultimo.codigo).replace(prefijo, ''))
            : 0;

        return `${prefijo}${ultimoNumero + 1}`;
    }


    async crear(parametro: Parametro): Promise<Parametro> {
        const nuevo = new ParametroEntity();

        nuevo.tipos = parametro.tipos;
        nuevo.codigo = parametro.codigo;
        nuevo.descripcion = parametro.descripcion;
        nuevo.gcp = parametro.gcp;
        nuevo.gsm = parametro.gsm;
        nuevo.cupo = parametro.cupo;

        const guardado = await this.ormRepo.save(nuevo);

        return new Parametro(
            guardado.id,
            guardado.tipos,
            guardado.codigo,
            guardado.descripcion,
            guardado.gcp,
            guardado.gsm,
            guardado.cupo,
        );
    }

    async buscarPorId(id: number): Promise<Parametro | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new Parametro(
            encontrado.id,
            encontrado.tipos,
            encontrado.codigo,
            encontrado.descripcion,
            encontrado.gcp,
            encontrado.gsm,
            encontrado.cupo,
        );
    }
    async listar(
        filtros?: ParametroFilters,
        page = 1,
        limit = 10
    ): Promise<{ data: Parametro[]; total: number }> {

        const qb = this.ormRepo.createQueryBuilder('p');

        if (filtros) {
            applyParametroFilters(qb, filtros);
        }

        qb.skip((page - 1) * limit).take(limit);

        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(
                (p) =>
                    new Parametro(
                        p.id,
                        p.tipos,
                        p.codigo,
                        p.descripcion,
                        p.gcp,
                        p.gsm,
                        p.cupo,
                    )
            ),
            total
        };
    }


    async actualizar(parametro: Parametro): Promise<void> {
        const existente = await this.ormRepo.findOne({ where: { id: parametro.id } });
        if (!existente) throw new Error('Parámetro no encontrado');

        existente.tipos = parametro.tipos;
        existente.codigo = parametro.codigo;
        existente.descripcion = parametro.descripcion;
        existente.gcp = parametro.gcp;
        existente.gsm = parametro.gsm;
        existente.cupo = parametro.cupo;

        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

import { Injectable } from "@nestjs/common";
import { HistorialSacramentalRepository } from "../domain/repositories/HistorialSacramentalRepository";
import { InjectRepository } from "@nestjs/typeorm";
import { HistorialSacramentalEntity } from "./persistence/entities/historial_sacramental.entity";
import { Repository } from "typeorm";
import { HistorialSacramental } from "../domain/entities/HistorialSacramental";
import { HistorialSacramentalFilters } from "../domain/entities/HistorialSacramentalFilters";
import { applyHistorialFilters } from "./filters/historial-filters.helper";

@Injectable()
export class HistorialSacramentalRepositoryImpl implements HistorialSacramentalRepository {
    constructor(
        @InjectRepository(HistorialSacramentalEntity)
        private readonly ormRepo: Repository<HistorialSacramentalEntity>,
    ) { }

    async crear(historial: HistorialSacramental): Promise<HistorialSacramental> {
        const nuevo = new HistorialSacramentalEntity();

        nuevo.tipo_sacramento = historial.tipo_sacramento;
        nuevo.fecha_sacramento = historial.fecha_sacramento;
        nuevo.lugar_sacramento = historial.lugar_sacramento;
        nuevo.ministro_sacramento = historial.ministro_sacramento;
        nuevo.ciudad_sacramento = historial.ciudad_sacramento;
        nuevo.provincia_sacramento = historial.provincia_sacramento;
        nuevo.persona_sacramento1 = historial.persona_sacramento1;
        nuevo.padre1 = historial.padre1;
        nuevo.madre1 = historial.madre1;
        nuevo.padrino1 = historial.padrino1;
        nuevo.padrino2 = historial.padrino2;
        nuevo.madrina1 = historial.madrina1;
        nuevo.madrina2 = historial.madrina2;
        nuevo.testigo1 = historial.testigo1;
        nuevo.testigo2 = historial.testigo2;
        nuevo.persona_sacramento2 = historial.persona_sacramento2;
        nuevo.padre2 = historial.padre2;
        nuevo.madre2 = historial.madre2;
        nuevo.anio = historial.anio;
        nuevo.tomo = historial.tomo;
        nuevo.pagina = historial.pagina;
        nuevo.acta = historial.acta;
        nuevo.numero = historial.numero;
        nuevo.lugar_reg_civil = historial.lugar_reg_civil;

        nuevo.tomo_p = historial.tomo_p;
        nuevo.pagina_p = historial.pagina_p;
        nuevo.detalle_nm = historial.detalle_nm;
        nuevo.fecha_nm = historial.fecha_nm;
        nuevo.lugar_nm = historial.lugar_nm;
        nuevo.vicario_episcopal = historial.vicario_episcopal;
        nuevo.vicario_parroquial = historial.vicario_parroquial;

        const guardado = await this.ormRepo.save(nuevo);

        return new HistorialSacramental(
            guardado.id,
            guardado.tipo_sacramento,
            guardado.fecha_sacramento,
            guardado.lugar_sacramento,
            guardado.ministro_sacramento,
            guardado.ciudad_sacramento,
            guardado.provincia_sacramento,
            guardado.persona_sacramento1,
            guardado.padre1,
            guardado.madre1,
            guardado.padrino1,
            guardado.padrino2,
            guardado.madrina1,
            guardado.madrina2,
            guardado.testigo1,
            guardado.testigo2,
            guardado.persona_sacramento2,
            guardado.padre2,
            guardado.madre2,
            guardado.anio,
            guardado.tomo,
            guardado.pagina,
            guardado.acta,
            guardado.numero,
            guardado.lugar_reg_civil,
            guardado.tomo_p,
            guardado.pagina_p,
            guardado.detalle_nm,
            guardado.fecha_nm,
            guardado.lugar_nm,
            guardado.vicario_episcopal,
            guardado.vicario_parroquial,
        );
    }

    async buscarPorId(id: number): Promise<HistorialSacramental | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new HistorialSacramental(
            encontrado.id,
            encontrado.tipo_sacramento,
            encontrado.fecha_sacramento,
            encontrado.lugar_sacramento,
            encontrado.ministro_sacramento,
            encontrado.ciudad_sacramento,
            encontrado.provincia_sacramento,
            encontrado.persona_sacramento1,
            encontrado.padre1,
            encontrado.madre1,
            encontrado.padrino1,
            encontrado.padrino2,
            encontrado.madrina1,
            encontrado.madrina2,
            encontrado.testigo1,
            encontrado.testigo2,
            encontrado.persona_sacramento2,
            encontrado.padre2,
            encontrado.madre2,
            encontrado.anio,
            encontrado.tomo,
            encontrado.pagina,
            encontrado.acta,
            encontrado.numero,
            encontrado.lugar_reg_civil,

            encontrado.tomo_p,
            encontrado.pagina_p,
            encontrado.detalle_nm,
            encontrado.fecha_nm,
            encontrado.lugar_nm,
            encontrado.vicario_episcopal,
            encontrado.vicario_parroquial,
        );

    }

    async listar(filtros?: HistorialSacramentalFilters, page = 1, limit = 10) {
        const qb = this.ormRepo.createQueryBuilder('h');

        if (filtros) applyHistorialFilters(qb, filtros);

        qb.skip((page - 1) * limit).take(limit);
        qb.orderBy('h.id', 'DESC');
        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(
                (h) =>
                    new HistorialSacramental(
                        h.id,
                        h.tipo_sacramento,
                        h.fecha_sacramento,
                        h.lugar_sacramento,
                        h.ministro_sacramento,
                        h.ciudad_sacramento,
                        h.provincia_sacramento,
                        h.persona_sacramento1,
                        h.padre1,
                        h.madre1,
                        h.padrino1,
                        h.padrino2,
                        h.madrina1,
                        h.madrina2,
                        h.testigo1,
                        h.testigo2,
                        h.persona_sacramento2,
                        h.padre2,
                        h.madre2,
                        h.anio,
                        h.tomo,
                        h.pagina,
                        h.acta,
                        h.numero,
                        h.lugar_reg_civil,
                        h.tomo_p,
                        h.pagina_p,
                        h.detalle_nm,
                        h.fecha_nm,
                        h.lugar_nm,
                        h.vicario_episcopal,
                        h.vicario_parroquial,
                    )
            ),
            total
        };
    }

    async actualizar(historial: HistorialSacramental): Promise<void> {
        const existente = await this.ormRepo.findOne({ where: { id: historial.id } });
        if (!existente) throw new Error('Historial sacramental no encontrado');


        existente.tipo_sacramento = historial.tipo_sacramento;
        existente.fecha_sacramento = historial.fecha_sacramento;
        existente.lugar_sacramento = historial.lugar_sacramento;
        existente.ministro_sacramento = historial.ministro_sacramento;
        existente.ciudad_sacramento = historial.ciudad_sacramento;
        existente.provincia_sacramento = historial.provincia_sacramento;
        existente.persona_sacramento1 = historial.persona_sacramento1;
        existente.padre1 = historial.padre1;
        existente.madre1 = historial.madre1;
        existente.padrino1 = historial.padrino1;
        existente.padrino2 = historial.padrino2;
        existente.madrina1 = historial.madrina1;
        existente.madrina2 = historial.madrina2;
        existente.testigo1 = historial.testigo1;
        existente.testigo2 = historial.testigo2;
        existente.persona_sacramento2 = historial.persona_sacramento2;
        existente.padre2 = historial.padre2;
        existente.madre2 = historial.madre2;
        existente.anio = historial.anio;
        existente.tomo = historial.tomo;
        existente.pagina = historial.pagina;
        existente.acta = historial.acta;
        existente.numero = historial.numero;
        existente.lugar_reg_civil = historial.lugar_reg_civil;
        existente.tomo_p = historial.tomo_p;
        existente.pagina_p = historial.pagina_p;
        existente.detalle_nm = historial.detalle_nm;
        existente.fecha_nm = historial.fecha_nm;
        existente.lugar_nm = historial.lugar_nm;
        existente.vicario_episcopal = historial.vicario_episcopal;
        existente.vicario_parroquial = historial.vicario_parroquial;


        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

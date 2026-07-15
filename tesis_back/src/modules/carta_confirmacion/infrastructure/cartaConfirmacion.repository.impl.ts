import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { CartaConfirmacionRepository } from "../domain/repositories/CartaConfirmacionRepository";
import { CartaConfirmacionEntity } from "./persistence/entities/cartaConfirmacion.entity";
import { CartaConfirmacion } from "../domain/entities/CartaConfirmacion";
import { FeligresEntity } from "src/modules/feligres/infrastructure/persistence/entities/feligres.entity";
import { CartaConfirmacionFilters } from "../domain/entities/CartaConfirmacionFilters";
import { applyCartaConfirmacionFilters } from "./filters/carta-confirmacion-filters.helper";

@Injectable()
export class CartaConfirmacionRepositoryImpl implements CartaConfirmacionRepository {

    constructor(
        @InjectRepository(CartaConfirmacionEntity)
        private readonly ormRepo: Repository<CartaConfirmacionEntity>,
    ) { }

    async crear(carta: CartaConfirmacion): Promise<CartaConfirmacion> {
        const entity = new CartaConfirmacionEntity();

        entity.tipo_sacramento = carta.tipo_sacramento;
        entity.fecha = carta.fecha;
        entity.persona_sacramento = carta.persona_sacramento;
        entity.vicario_parroquial = carta.vicario_parroquial;
        entity.vicario_episcopal = carta.vicario_episcopal;

        const guardado = await this.ormRepo.save(entity);

        return new CartaConfirmacion(
            guardado.id,
            guardado.tipo_sacramento,
            guardado.fecha,
            guardado.persona_sacramento,
            guardado.vicario_parroquial,
            guardado.vicario_episcopal,
        );
    }

    async buscarPorId(id: number): Promise<CartaConfirmacion | null> {
        const encontrado = await this.ormRepo.findOne({ where: { id } });
        if (!encontrado) return null;

        return new CartaConfirmacion(
            encontrado.id,
            encontrado.tipo_sacramento,
            encontrado.fecha,
            encontrado.persona_sacramento,
            encontrado.vicario_parroquial,
            encontrado.vicario_episcopal,
        );
    }

    async listar(
        filtros?: CartaConfirmacionFilters,
        page = 1,
        limit = 10
    ): Promise<{ data: CartaConfirmacion[]; total: number }> {

        const qb = this.ormRepo.createQueryBuilder('c');

        if (filtros) applyCartaConfirmacionFilters(qb, filtros);

        qb.orderBy('c.id', 'DESC');
        // qb.orderBy('c.fecha', 'DESC').addOrderBy('c.id', 'DESC');
        qb.skip((page - 1) * limit).take(limit);

        const [rows, total] = await qb.getManyAndCount();

        return {
            data: rows.map(
                (c) =>
                    new CartaConfirmacion(
                        c.id,
                        c.tipo_sacramento,
                        c.fecha,
                        c.persona_sacramento,
                        c.vicario_parroquial,
                        c.vicario_episcopal
                    )
            ),
            total,
        };
    }


    async actualizar(carta: CartaConfirmacion): Promise<void> {
        const existente = await this.ormRepo.findOne({
            where: { id: carta.id }
        });

        if (!existente) {
            throw new Error("Carta de confirmación no encontrada");
        }

        existente.tipo_sacramento = carta.tipo_sacramento;
        existente.fecha = carta.fecha;
        existente.persona_sacramento = carta.persona_sacramento;
        existente.vicario_parroquial = carta.vicario_parroquial;
        existente.vicario_episcopal = carta.vicario_episcopal;

        await this.ormRepo.save(existente);
    }

    async eliminar(id: number): Promise<void> {
        await this.ormRepo.delete(id);
    }
}

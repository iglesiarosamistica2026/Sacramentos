import { Inject, Injectable } from '@nestjs/common';
import type { CartaConfirmacionRepository } from '../../domain/repositories/CartaConfirmacionRepository';
import { CARTA_CONFIRMACION_REPOSITORY } from '../../domain/repositories/CartaConfirmacionRepository';
import { CartaConfirmacion } from '../../domain/entities/CartaConfirmacion';
import { CreateCartaConfirmacionDto } from '../dto/CreateCartaConfirmacion.dto';

@Injectable()
export class RegisterCartaConfirmacionUseCase {
  constructor(
    @Inject(CARTA_CONFIRMACION_REPOSITORY)
    private readonly cartaRepo: CartaConfirmacionRepository,
  ) { }

  async execute(payload: CreateCartaConfirmacionDto): Promise<CartaConfirmacion> {

    const nuevo = CartaConfirmacion.crear(
      payload.tipo_sacramento,
      new Date(payload.fecha),
      payload.persona_sacramento,
      payload.vicario_parroquial ?? null,
      payload.vicario_episcopal ?? null,
    );

    return await this.cartaRepo.crear(nuevo);
  }
}

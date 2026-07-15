import { Inject, Injectable } from '@nestjs/common';
import type { CartaConfirmacionRepository } from '../../domain/repositories/CartaConfirmacionRepository';
import { CARTA_CONFIRMACION_REPOSITORY } from '../../domain/repositories/CartaConfirmacionRepository';
import { CartaConfirmacion } from '../../domain/entities/CartaConfirmacion';

@Injectable()
export class GetCartaConfirmacionUseCase {
  constructor(
    @Inject(CARTA_CONFIRMACION_REPOSITORY)
    private readonly cartaRepo: CartaConfirmacionRepository,
  ) { }

  async execute(id: number): Promise<CartaConfirmacion | null> {
    return await this.cartaRepo.buscarPorId(id);
  }
}

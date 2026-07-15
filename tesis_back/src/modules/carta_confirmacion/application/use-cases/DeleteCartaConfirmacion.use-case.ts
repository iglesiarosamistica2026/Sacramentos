import { Inject, Injectable } from '@nestjs/common';
import type { CartaConfirmacionRepository } from '../../domain/repositories/CartaConfirmacionRepository';
import { CARTA_CONFIRMACION_REPOSITORY } from '../../domain/repositories/CartaConfirmacionRepository';

@Injectable()
export class DeleteCartaConfirmacionUseCase {
  constructor(
    @Inject(CARTA_CONFIRMACION_REPOSITORY)
    private readonly cartaRepo: CartaConfirmacionRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.cartaRepo.eliminar(id);
  }
}

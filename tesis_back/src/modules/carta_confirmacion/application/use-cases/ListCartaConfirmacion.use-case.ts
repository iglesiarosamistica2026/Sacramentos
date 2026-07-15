import { Inject, Injectable } from '@nestjs/common';
import type { CartaConfirmacionRepository } from '../../domain/repositories/CartaConfirmacionRepository';
import { CARTA_CONFIRMACION_REPOSITORY } from '../../domain/repositories/CartaConfirmacionRepository';
import { CartaConfirmacion } from '../../domain/entities/CartaConfirmacion';
import { CartaConfirmacionFilters } from '../../domain/entities/CartaConfirmacionFilters';

@Injectable()
export class ListCartaConfirmacionUseCase {
  constructor(
    @Inject(CARTA_CONFIRMACION_REPOSITORY)
    private readonly cartaRepo: CartaConfirmacionRepository,
  ) { }

  async execute(
    filtros?: CartaConfirmacionFilters,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: CartaConfirmacion[]; total: number }> {

    return this.cartaRepo.listar(filtros, page, limit);
  }
}

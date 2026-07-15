import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { CartaConfirmacionRepository } from '../../domain/repositories/CartaConfirmacionRepository';
import { CARTA_CONFIRMACION_REPOSITORY } from '../../domain/repositories/CartaConfirmacionRepository';
import { CartaConfirmacion } from '../../domain/entities/CartaConfirmacion';
import { UpdateCartaConfirmacionDto } from '../dto/UpdateCartaConfirmacion.dto';

@Injectable()
export class UpdateCartaConfirmacionUseCase {
  constructor(
    @Inject(CARTA_CONFIRMACION_REPOSITORY)
    private readonly cartaRepo: CartaConfirmacionRepository,
  ) { }

  async execute(id: number, payload: UpdateCartaConfirmacionDto): Promise<void> {
    const carta = await this.cartaRepo.buscarPorId(id);
    if (!carta) {
      throw new NotFoundException('Carta de confirmación no encontrada');
    }

    carta.actualizarDatos(
      payload.tipo_sacramento ?? undefined,
      payload.fecha ? new Date(payload.fecha) : undefined,
      payload.persona_sacramento ?? undefined,
      payload.vicario_parroquial ?? undefined,
      payload.vicario_episcopal ?? undefined,
    );

    await this.cartaRepo.actualizar(carta);
  }
}

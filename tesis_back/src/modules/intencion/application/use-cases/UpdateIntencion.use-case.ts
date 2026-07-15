import { Inject, Injectable } from '@nestjs/common';
import type { IntencionRepository } from '../../domain/repositories/IntencionRepository';
import { INTENCION_REPOSITORY } from '../../domain/repositories/IntencionRepository';
import { UpdateIntencionDto } from '../dto/UpdateIntencion.dto';

@Injectable()
export class UpdateIntencionUseCase {
  constructor(
    @Inject(INTENCION_REPOSITORY)
    private readonly intencionRepo: IntencionRepository,
  ) { }

  async execute(id: number, payload: UpdateIntencionDto): Promise<void> {
    const intencion = await this.intencionRepo.buscarPorId(id);
    if (!intencion) throw new Error('intencion no encontrado');

    // intencion.actualizarDatos(
    //   new Date(payload.fecha_emision),
    //   payload.estado,
    //   new Date(payload.fecha_misa),
    //   payload.motivo_misa,
    //   payload.persona_ofrece,
    //   payload.horario_misa,
    //   payload.detalle_misa,
    //   payload.valor,
    // );

    intencion.actualizarDatos(
      payload.fecha_emision ? new Date(payload.fecha_emision) : undefined,
      payload.estado ?? undefined,
      payload.fecha_misa ? new Date(payload.fecha_misa) : undefined,
      payload.motivo_misa,
      payload.persona_ofrece,
      payload.horario_misa,
      payload.detalle_misa,
      payload.valor,
    );
    await this.intencionRepo.actualizar(intencion);
  }
}


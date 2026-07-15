import { Inject, Injectable } from '@nestjs/common';
import type { IntencionRepository } from '../../domain/repositories/IntencionRepository';
import { INTENCION_REPOSITORY } from '../../domain/repositories/IntencionRepository';
import { CreateIntencionDto } from '../dto/CreateIntencion.dto';
import { Intencion } from '../../domain/entities/Intencion';

@Injectable()
export class RegisterIntencionUseCase {
  constructor(
    @Inject(INTENCION_REPOSITORY)
    private readonly intencionRepo: IntencionRepository,
  ) { }

  async execute(payload: CreateIntencionDto): Promise<Intencion> {

    const nuevo = Intencion.crear(
      new Date(payload.fecha_emision),
      payload.estado,
      new Date(payload.fecha_misa),
      payload.motivo_misa,
      payload.persona_ofrece,
      payload.horario_misa,
      payload.detalle_misa,
      payload.valor,
    );

    return await this.intencionRepo.crear(nuevo);
  }
}

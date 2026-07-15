import { Inject, Injectable } from '@nestjs/common';
import { CreateAvisoDto } from '../dto/CreateAviso.dto';
import { Aviso } from '../../domain/entities/Aviso';
import type { AvisoRepository } from '../../domain/repositories/AvisoRepository';
import { AVISO_REPOSITORY } from '../../domain/repositories/AvisoRepository';

@Injectable()
export class RegisterAvisoUseCase {
  constructor(
    @Inject(AVISO_REPOSITORY)
    private readonly avisoRepo: AvisoRepository,
  ) { }

  async execute(payload: CreateAvisoDto): Promise<Aviso> {

    const nuevo = Aviso.crear(
      payload.tipo_sacramento,
      new Date(payload.fecha_aviso),
      payload.parroquia_destino,
      payload.persona_sacramento1,
      payload.padre1,
      payload.madre1,
      payload.persona_sacramento2,
      payload.vicario_parroquial,
      payload.vicario_episcopal,
    );

    return await this.avisoRepo.crear(nuevo);
  }
}

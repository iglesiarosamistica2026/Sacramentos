import { Inject, Injectable } from '@nestjs/common';
import { CreateCharlaBautizoDto } from '../dto/CreateCharlaBautizo.dto';
import { CharlaBautizo } from '../../domain/entities/CharlaBautizo';
import type { CharlaBautizoRepository } from '../../domain/repositories/CharlaBautizoRepository';
import { CHARLA_BAUTIZO_REPOSITORY } from '../../domain/repositories/CharlaBautizoRepository';

@Injectable()
export class RegisterCharlaBautizoUseCase {
  constructor(
    @Inject(CHARLA_BAUTIZO_REPOSITORY)
    private readonly charlaBautizoRepo: CharlaBautizoRepository,
  ) { }

  async execute(payload: CreateCharlaBautizoDto): Promise<CharlaBautizo> {

    const nuevo = CharlaBautizo.crear(
      new Date(payload.fecha),
      payload.parroquia,
      payload.feligres_bautizar,
      payload.madre,
      payload.padre,
      payload.padrino,
      payload.madrina,
      payload.certificado_tipo,
      payload.vicario_parroquial,
      payload.vicario_episcopal,
      payload.observacion,
    );

    return await this.charlaBautizoRepo.crear(nuevo);
  }
}

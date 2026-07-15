import { Inject, Injectable } from '@nestjs/common';
import { CreatePreSacramentoDto } from '../dto/CreatePreSacramento.dto';
import { PreSacramento } from '../../domain/entities/PreSacramento';
import type { PreSacramentoRepository } from '../../domain/repositories/PreSacramentoRepository';
import { PRE_SACRAMENTO_REPOSITORY } from '../../domain/repositories/PreSacramentoRepository';

@Injectable()
export class RegisterPreSacramentoUseCase {
  constructor(
    @Inject(PRE_SACRAMENTO_REPOSITORY)
    private readonly preSacramentoRepo: PreSacramentoRepository,
  ) { }

  async execute(payload: CreatePreSacramentoDto): Promise<PreSacramento> {
    const nuevo = PreSacramento.crear(
      new Date(payload.fecha),
      payload.tipo_sacramento,
      payload.persona_sacramento,
      payload.vicario_parroquial,
      payload.vicario_episcopal,
    );

    return await this.preSacramentoRepo.crear(nuevo);
  }
}

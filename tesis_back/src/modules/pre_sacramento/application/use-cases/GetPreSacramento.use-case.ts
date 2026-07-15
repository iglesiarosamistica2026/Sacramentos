import { Inject, Injectable } from '@nestjs/common';
import { PreSacramento } from '../../domain/entities/PreSacramento';
import type { PreSacramentoRepository } from '../../domain/repositories/PreSacramentoRepository';
import { PRE_SACRAMENTO_REPOSITORY } from '../../domain/repositories/PreSacramentoRepository';

@Injectable()
export class GetPreSacramentoUseCase {
  constructor(
    @Inject(PRE_SACRAMENTO_REPOSITORY)
    private readonly preSacramentoRepo: PreSacramentoRepository,
  ) { }

  async execute(id: number): Promise<PreSacramento | null> {
    return await this.preSacramentoRepo.buscarPorId(id);
  }
}

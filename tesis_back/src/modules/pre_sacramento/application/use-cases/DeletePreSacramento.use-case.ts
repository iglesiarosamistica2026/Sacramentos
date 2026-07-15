import { Inject, Injectable } from '@nestjs/common';
import type { PreSacramentoRepository } from '../../domain/repositories/PreSacramentoRepository';
import { PRE_SACRAMENTO_REPOSITORY } from '../../domain/repositories/PreSacramentoRepository';

@Injectable()
export class DeletePreSacramentoUseCase {
  constructor(
    @Inject(PRE_SACRAMENTO_REPOSITORY)
    private readonly preSacramentoRepo: PreSacramentoRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.preSacramentoRepo.eliminar(id);
  }
}

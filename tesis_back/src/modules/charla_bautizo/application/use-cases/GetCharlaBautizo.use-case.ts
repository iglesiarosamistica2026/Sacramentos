import { Inject, Injectable } from '@nestjs/common';
import { CharlaBautizo } from '../../domain/entities/CharlaBautizo';
import type { CharlaBautizoRepository } from '../../domain/repositories/CharlaBautizoRepository';
import { CHARLA_BAUTIZO_REPOSITORY } from '../../domain/repositories/CharlaBautizoRepository';

@Injectable()
export class GetCharlaBautizoUseCase {
  constructor(
    @Inject(CHARLA_BAUTIZO_REPOSITORY)
    private readonly charlaBautizoRepo: CharlaBautizoRepository,
  ) { }

  async execute(id: number): Promise<CharlaBautizo | null> {
    return await this.charlaBautizoRepo.buscarPorId(id);
  }
}

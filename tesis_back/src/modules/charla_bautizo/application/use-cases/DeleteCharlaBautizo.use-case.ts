import { Inject, Injectable } from '@nestjs/common';
import type { CharlaBautizoRepository } from '../../domain/repositories/CharlaBautizoRepository';
import { CHARLA_BAUTIZO_REPOSITORY } from '../../domain/repositories/CharlaBautizoRepository';

@Injectable()
export class DeleteCharlaBautizoUseCase {
  constructor(
    @Inject(CHARLA_BAUTIZO_REPOSITORY)
    private readonly charlaBautizoRepo: CharlaBautizoRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.charlaBautizoRepo.eliminar(id);
  }
}

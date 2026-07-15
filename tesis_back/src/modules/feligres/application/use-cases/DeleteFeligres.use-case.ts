import { Inject, Injectable } from '@nestjs/common';
import type { FeligresRepository } from '../../domain/repositories/FeligresRepository';
import { FELIGRES_REPOSITORY } from '../../domain/repositories/FeligresRepository';

@Injectable()
export class DeleteFeligresUseCase {
  constructor(
    @Inject(FELIGRES_REPOSITORY)
    private readonly feligresRepo: FeligresRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.feligresRepo.eliminar(id);
  }
}

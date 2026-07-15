import { Inject, Injectable } from '@nestjs/common';
import { Feligres } from '../../domain/entities/Feligres';
import type { FeligresRepository } from '../../domain/repositories/FeligresRepository';
import { FELIGRES_REPOSITORY } from '../../domain/repositories/FeligresRepository';

@Injectable()
export class GetFeligresUseCase {
  constructor(
    @Inject(FELIGRES_REPOSITORY)
    private readonly feligresRepo: FeligresRepository,
  ) { }
  async execute(id: number): Promise<Feligres | null> {
    return await this.feligresRepo.buscarPorId(id);
  }
}

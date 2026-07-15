import { Inject, Injectable } from '@nestjs/common';
import { Ministro } from '../../domain/entities/Ministro';
import type { MinistroRepository } from '../../domain/repositories/MinistroRepository';
import { MINISTRO_REPOSITORY } from '../../domain/repositories/MinistroRepository';

@Injectable()
export class GetMinistroUseCase {
  constructor(
    @Inject(MINISTRO_REPOSITORY)
    private readonly ministroRepo: MinistroRepository,
  ) { }

  async execute(id: number): Promise<Ministro | null> {
    return await this.ministroRepo.buscarPorId(id);
  }
}


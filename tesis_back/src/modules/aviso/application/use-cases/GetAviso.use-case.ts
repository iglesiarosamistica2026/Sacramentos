import { Inject, Injectable } from '@nestjs/common';
import { Aviso } from '../../domain/entities/Aviso';
import type { AvisoRepository } from '../../domain/repositories/AvisoRepository';
import { AVISO_REPOSITORY } from '../../domain/repositories/AvisoRepository';

@Injectable()
export class GetAvisoUseCase {
  constructor(
    @Inject(AVISO_REPOSITORY)
    private readonly avisoRepo: AvisoRepository,
  ) { }

  async execute(id: number): Promise<Aviso | null> {
    return await this.avisoRepo.buscarPorId(id);
  }
}

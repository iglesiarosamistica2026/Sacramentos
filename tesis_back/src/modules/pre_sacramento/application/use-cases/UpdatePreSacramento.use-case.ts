import { Inject, Injectable } from '@nestjs/common';
import type { PreSacramentoRepository } from '../../domain/repositories/PreSacramentoRepository';
import { UpdatePreSacramentoDto } from '../dto/UpdatePreSacramento.dto';
import { PRE_SACRAMENTO_REPOSITORY } from '../../domain/repositories/PreSacramentoRepository';

@Injectable()
export class UpdatePreSacramentoUseCase {
  constructor(
    @Inject(PRE_SACRAMENTO_REPOSITORY)
    private readonly preSacramentoRepo: PreSacramentoRepository,
  ) { }

  async execute(id: number, payload: UpdatePreSacramentoDto): Promise<void> {
    const preSacramento = await this.preSacramentoRepo.buscarPorId(id);
    if (!preSacramento) throw new Error('Certificado de Pre Sacramento no encontrado');

    preSacramento.actualizarDatos(
      payload.fecha ? new Date(payload.fecha) : undefined,
      payload.tipo_sacramento,
      payload.persona_sacramento,
      payload.vicario_parroquial,
      payload.vicario_episcopal,
    );

    await this.preSacramentoRepo.actualizar(preSacramento);
  }
}

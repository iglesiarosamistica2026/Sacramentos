import { Inject, Injectable } from '@nestjs/common';
import type { CharlaBautizoRepository } from '../../domain/repositories/CharlaBautizoRepository';
import { UpdateCharlaBautizoDto } from '../dto/UpdateCharlaBautizo.dto';
import { CHARLA_BAUTIZO_REPOSITORY } from '../../domain/repositories/CharlaBautizoRepository';

@Injectable()
export class UpdateCharlaBautizoUseCase {
  constructor(
    @Inject(CHARLA_BAUTIZO_REPOSITORY)
    private readonly charlaBautizoRepo: CharlaBautizoRepository,
  ) { }

  async execute(id: number, payload: UpdateCharlaBautizoDto): Promise<void> {
    const charla = await this.charlaBautizoRepo.buscarPorId(id);
    if (!charla) throw new Error('Charla de Bautizo no encontrada');

    charla.actualizarDatos(
      payload.fecha ? new Date(payload.fecha) : undefined,
      payload.parroquia,
      payload.feligres_bautizar,
      payload.madre,
      payload.padre,
      payload.padrino,
      payload.madrina,
      payload.certificado_tipo,
      payload.vicario_parroquial,
      payload.vicario_episcopal,
      payload.observacion,
    );

    await this.charlaBautizoRepo.actualizar(charla);
  }
}

import { Inject, Injectable } from '@nestjs/common';
import type { ParametroRepository } from '../../domain/repositories/ParametroRepository';
import { UpdateParametroDto } from '../dto/UpdateParametro.dto';
import { PARAMETRO_REPOSITORY } from '../../domain/repositories/ParametroRepository';

@Injectable()
export class UpdateParametroUseCase {
  constructor(
    @Inject(PARAMETRO_REPOSITORY)
    private readonly parametroRepo: ParametroRepository,
  ) { }

  async execute(id: number, payload: UpdateParametroDto): Promise<void> {
    const parametro = await this.parametroRepo.buscarPorId(id);
    if (!parametro) throw new Error('Parámetro no encontrado');

    parametro.actualizarDatos(
      payload.tipos,
      payload.codigo,
      payload.descripcion,
      payload.gcp,
      payload.gsm,
      payload.cupo,
    );

    await this.parametroRepo.actualizar(parametro);
  }
}

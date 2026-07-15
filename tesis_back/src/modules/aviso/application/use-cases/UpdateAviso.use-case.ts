import { Inject, Injectable } from '@nestjs/common';
import type { AvisoRepository } from '../../domain/repositories/AvisoRepository';
import { UpdateAvisoDto } from '../dto/UpdateAviso.dto';
import { AVISO_REPOSITORY } from '../../domain/repositories/AvisoRepository';

@Injectable()
export class UpdateAvisoUseCase {
  constructor(
    @Inject(AVISO_REPOSITORY)
    private readonly avisoRepo: AvisoRepository,
  ) { }

  async execute(id: number, payload: UpdateAvisoDto): Promise<void> {
    const aviso = await this.avisoRepo.buscarPorId(id);
    if (!aviso) throw new Error('Aviso no encontrado');

    aviso.actualizarDatos(
      payload.tipo_sacramento,
      payload.fecha_aviso ? new Date(payload.fecha_aviso) : undefined,
      payload.parroquia_destino,
      payload.persona_sacramento1,
      payload.padre1,
      payload.madre1,
      payload.persona_sacramento2,
      payload.vicario_parroquial,
      payload.vicario_episcopal,
    );

    await this.avisoRepo.actualizar(aviso);
  }
}

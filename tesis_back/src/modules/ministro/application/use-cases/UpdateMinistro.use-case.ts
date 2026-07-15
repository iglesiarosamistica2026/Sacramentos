import { Inject, Injectable } from '@nestjs/common';
import type { MinistroRepository } from '../../domain/repositories/MinistroRepository';
import { UpdateMinistroDto } from '../dto/UpdateMinistro.dto';
import { MINISTRO_REPOSITORY } from '../../domain/repositories/MinistroRepository';

@Injectable()
export class UpdateMinistroUseCase {
  constructor(
    @Inject(MINISTRO_REPOSITORY)
    private readonly ministroRepo: MinistroRepository,
  ) { }

  async execute(id: number, payload: UpdateMinistroDto): Promise<void> {
    const ministro = await this.ministroRepo.buscarPorId(id);
    if (!ministro) throw new Error('Ministro no encontrado');

    ministro.actualizarDatos(
      payload.nombres,
      payload.apellidos,
      payload.tipo_ministro,
      payload.fecha_nacimiento,
      payload.telefono,
      payload.correo,
      payload.firma,
      payload.parroquia
    );

    await this.ministroRepo.actualizar(ministro);
  }
}
import { Inject, Injectable } from '@nestjs/common';
import { CreateMinistroDto } from '../dto/CreateMinistro.dto';
import { Ministro } from '../../domain/entities/Ministro';
import type { MinistroRepository } from '../../domain/repositories/MinistroRepository';
import { MINISTRO_REPOSITORY } from '../../domain/repositories/MinistroRepository';

@Injectable()
export class RegisterMinistroUseCase {
  constructor(
    @Inject(MINISTRO_REPOSITORY)
    private readonly ministroRepo: MinistroRepository,
  ) { }

  async execute(payload: CreateMinistroDto): Promise<Ministro> {

    const nuevo = Ministro.crear(
      payload.nombres,
      payload.apellidos,
      payload.tipo_ministro,
      payload.fecha_nacimiento,
      payload.telefono,
      payload.correo,
      payload.firma,
      payload.parroquia,
    );

    return await this.ministroRepo.crear(nuevo);
  }
}
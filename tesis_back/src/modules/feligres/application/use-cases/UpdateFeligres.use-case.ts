import { Inject, Injectable } from '@nestjs/common';
import { FeligresRepositoryImpl } from '../../infrastructure/feligres.repository.impl';
import { UpdateFeligresDto } from '../dto/UpdateFeligres.dto';
import type { FeligresRepository } from '../../domain/repositories/FeligresRepository';
import { FELIGRES_REPOSITORY } from '../../domain/repositories/FeligresRepository';

@Injectable()
export class UpdateFeligresUseCase {
  constructor(
    @Inject(FELIGRES_REPOSITORY)
    private readonly feligresRepo: FeligresRepository,
  ) { }
  async execute(id: number, payload: UpdateFeligresDto): Promise<void> {
    const feligres = await this.feligresRepo.buscarPorId(id);
    if (!feligres) throw new Error('Feligres no encontrado');

    feligres.actualizarDatos(
      payload.cedula ?? undefined,
      payload.nombres ?? undefined,
      payload.apellidos ?? undefined,
      payload.fecha_nacimiento ?? undefined,
      payload.ciudad_nacimiento,
      payload.domicilio,
      payload.correo,
      payload.localidad_Nacimiento,
      payload.sexo,
      payload.nacionalidad,
    );

    await this.feligresRepo.actualizar(feligres);
  }
}
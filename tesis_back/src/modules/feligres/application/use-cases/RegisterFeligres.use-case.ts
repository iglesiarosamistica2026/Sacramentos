import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { CreateFeligresDto } from '../dto/CreateFeligres.dto';
import { Feligres } from '../../domain/entities/Feligres';
import type { FeligresRepository } from '../../domain/repositories/FeligresRepository';
import { FELIGRES_REPOSITORY } from '../../domain/repositories/FeligresRepository';
@Injectable()
export class RegisterFeligresUseCase {
  constructor(
    @Inject(FELIGRES_REPOSITORY)
    private readonly feligresRepo: FeligresRepository,
  ) { }
  async execute(payload: CreateFeligresDto): Promise<Feligres> {
    const existente = await this.feligresRepo.buscarPorCedula(payload.cedula);
    if (existente) {
      throw new ConflictException('La cédula ya está registrada');
    }
    const nuevo = Feligres.crear(
      payload.cedula,
      payload.nombres,
      payload.apellidos,
      payload.fecha_nacimiento,
      payload.ciudad_nacimiento,
      payload.domicilio,
      payload.correo,
      payload.localidad_Nacimiento,
      payload.sexo,
      payload.nacionalidad,
    );

    return await this.feligresRepo.crear(nuevo);
  }
}

import { Inject, Injectable } from '@nestjs/common';
import { CreatePermisoDto } from '../dto/CreatePermiso.dto';
import { Permiso } from '../../domain/entities/Permiso';
import type { PermisoRepository } from '../../domain/repositories/PermisoRepository';
import { PERMISO_REPOSITORY } from '../../domain/repositories/PermisoRepository';

@Injectable()
export class RegisterPermisoUseCase {
  constructor(
    @Inject(PERMISO_REPOSITORY)
    private readonly permisoRepo: PermisoRepository,
  ) { }

  async execute(payload: CreatePermisoDto): Promise<Permiso> {

    const nuevo = Permiso.crear(
      payload.tipo_sacramento,
      new Date(payload.fecha_permiso),
      payload.parroquia_destino,
      payload.parroco_destino,
      payload.persona_sacramento1,
      payload.padre1,
      payload.madre1,
      payload.persona_sacramento2,
      payload.observacion,
      payload.vicario_parroquial,
      payload.vicario_episcopal
    );

    return await this.permisoRepo.crear(nuevo);
  }
}

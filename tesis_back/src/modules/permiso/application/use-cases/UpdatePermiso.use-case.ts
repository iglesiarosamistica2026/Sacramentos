import { Inject, Injectable } from '@nestjs/common';
import type { PermisoRepository } from '../../domain/repositories/PermisoRepository';
import { UpdatePermisoDto } from '../dto/UpdatePermiso.dto';
import { PERMISO_REPOSITORY } from '../../domain/repositories/PermisoRepository';

@Injectable()
export class UpdatePermisoUseCase {
  constructor(
    @Inject(PERMISO_REPOSITORY)
    private readonly permisoRepo: PermisoRepository,
  ) { }

  async execute(id: number, payload: UpdatePermisoDto): Promise<void> {
    const permiso = await this.permisoRepo.buscarPorId(id);
    if (!permiso) throw new Error('Permiso no encontrado');

    permiso.actualizarDatos(
      payload.tipo_sacramento,
      payload.fecha_permiso ? new Date(payload.fecha_permiso) : undefined,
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

    await this.permisoRepo.actualizar(permiso);
  }
}

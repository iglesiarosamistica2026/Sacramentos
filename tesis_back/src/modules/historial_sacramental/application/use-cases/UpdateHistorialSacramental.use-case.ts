import { Inject, Injectable } from '@nestjs/common';
import type { HistorialSacramentalRepository } from '../../domain/repositories/HistorialSacramentalRepository';
import { UpdateHistorialSacramentalDto } from '../dto/UpdateHistorialSacramental.dto';
import { HISTORIAL_SACRAMENTAL_REPOSITORY } from '../../domain/repositories/HistorialSacramentalRepository';

@Injectable()
export class UpdateHistorialSacramentalUseCase {
  constructor(
    @Inject(HISTORIAL_SACRAMENTAL_REPOSITORY)
    private readonly historialRepo: HistorialSacramentalRepository,
  ) { }

  async execute(id: number, payload: UpdateHistorialSacramentalDto): Promise<void> {
    const historial = await this.historialRepo.buscarPorId(id);
    if (!historial) throw new Error('Historial Sacramental no encontrado');

    historial.actualizarDatos(
      payload.tipo_sacramento,
      payload.fecha_sacramento,
      payload.lugar_sacramento,
      payload.ministro_sacramento,
      payload.ciudad_sacramento,
      payload.provincia_sacramento,
      payload.persona_sacramento1,
      payload.padre1,
      payload.madre1,
      payload.padrino1,
      payload.padrino2,
      payload.madrina1,
      payload.madrina2,
      payload.testigo1,
      payload.testigo2,
      payload.persona_sacramento2,
      payload.padre2,
      payload.madre2,
      payload.anio,
      payload.tomo,
      payload.pagina,
      payload.acta,
      payload.numero,
      payload.lugar_reg_civil,
      payload.tomo_p,
      payload.pagina_p,
      payload.detalle_nm,
      payload.fecha_nm,
      payload.lugar_nm,
      payload.vicario_episcopal,
      payload.vicario_parroquial,

    );

    await this.historialRepo.actualizar(historial);
  }
}

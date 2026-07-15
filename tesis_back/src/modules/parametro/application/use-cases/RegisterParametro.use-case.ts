import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CreateParametroDto } from '../dto/CreateParametro.dto';
import { Parametro } from '../../domain/entities/Parametro';
import type { ParametroRepository } from '../../domain/repositories/ParametroRepository';
import { PARAMETRO_REPOSITORY } from '../../domain/repositories/ParametroRepository';

@Injectable()
export class RegisterParametroUseCase {
  constructor(
    @Inject(PARAMETRO_REPOSITORY)
    private readonly parametroRepo: ParametroRepository,
  ) { }

  async execute(payload: CreateParametroDto): Promise<Parametro> {

    const prefijos: Record<string, string> = {
      'Sacramentos': 'S',
      'Cargo Ministro': 'CM',
      'Parroquias': 'P',
      'Cantones': 'C',
      'Provincias': 'PV',
      'Nacionalidad': 'N',
      'Motivos de Misa': 'M',
      'Horarios de Misa': 'H',
      'Tipo de Evento': 'EV',
    };

    const prefijo = prefijos[payload.tipos];
    if (!prefijo) {
      throw new BadRequestException('Tipo no soportado para generar código');
    }

    const codigo = await this.parametroRepo.obtenerSiguienteCodigo(prefijo, payload.tipos);

    const nuevo = Parametro.crear(
      payload.tipos,
      codigo,
      payload.descripcion,
      payload.gcp,
      payload.gsm,
      payload.cupo,
    );

    return await this.parametroRepo.crear(nuevo);
  }
}

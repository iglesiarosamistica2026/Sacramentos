import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsDateString,
  ValidateIf,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class CreatePermisoDto {

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.TIPO_SACRAMENTO })
  tipo_sacramento: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA })
  fecha_permiso: string;

  @IsString()
  @IsOptional()
  parroquia_destino: string;

  @ValidateIf(o => o.parroco_destino !== null && o.parroco_destino !== undefined)
  @IsNumber({}, { message: MSG.PERMISO.PARROCO_DESTINO_INVALID })
  @IsOptional()
  parroco_destino: number;

  @IsNumber({})
  @IsNotEmpty({ message: MSG.REQUIRED.PERSONA_SACRAMENTO1 })
  persona_sacramento1: number;

  @ValidateIf(o => o.padre1 !== null && o.padre1 !== undefined)
  @IsNumber({}, { message: MSG.PERMISO.PADRE_INVALID })
  @IsOptional()
  padre1: number;

  @ValidateIf(o => o.madre1 !== null && o.madre1 !== undefined)
  @IsNumber({}, { message: MSG.PERMISO.MADRE_INVALID })
  @IsOptional()
  madre1: number;

  @ValidateIf(o => o.persona_sacramento2 !== null && o.persona_sacramento2 !== undefined)
  @IsNumber({}, { message: MSG.PERMISO.PERSONA2_INVALID })
  @IsOptional()
  persona_sacramento2: number;

  @IsString()
  @IsOptional()
  observacion: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_EPISCOPAL })
  vicario_episcopal: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_PARROQUIAL })
  vicario_parroquial: string;
}

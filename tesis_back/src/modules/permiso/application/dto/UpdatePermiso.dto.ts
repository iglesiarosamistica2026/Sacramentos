import {
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  ValidateIf,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class UpdatePermisoDto {

  @IsString()
  @IsOptional()
  tipo_sacramento?: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsOptional()
  fecha_permiso?: string;

  @IsString()
  @IsOptional()
  parroquia_destino?: string;

  @ValidateIf(o => o.parroco_destino !== null && o.parroco_destino !== undefined)
  @IsNumber({}, { message: MSG.PERMISO.PARROCO_DESTINO_INVALID })
  @IsOptional()
  parroco_destino?: number;

  @ValidateIf(o => o.persona_sacramento1 !== null && o.persona_sacramento1 !== undefined)
  @IsNumber({}, { message: MSG.PERMISO.PERSONA1_INVALID })
  @IsOptional()
  persona_sacramento1?: number;

  @ValidateIf(o => o.padre1 !== null && o.padre1 !== undefined)
  @IsNumber({}, { message: MSG.PERMISO.PADRE_INVALID })
  @IsOptional()
  padre1?: number;

  @ValidateIf(o => o.madre1 !== null && o.madre1 !== undefined)
  @IsNumber({}, { message: MSG.PERMISO.MADRE_INVALID })
  @IsOptional()
  madre1?: number;

  @ValidateIf(o => o.persona_sacramento2 !== null && o.persona_sacramento2 !== undefined)
  @IsNumber({}, { message: MSG.PERMISO.PERSONA2_INVALID })
  @IsOptional()
  persona_sacramento2?: number;

  @IsString()
  @IsOptional()
  observacion?: string;

  @ValidateIf(o => o.vicario_parroquial !== null && o.vicario_parroquial !== undefined)
  @IsString({ message: MSG.PERMISO.VICARIO_PARROQUIAL_INVALID })
  @IsOptional()
  vicario_parroquial?: string;

  @IsString()
  @IsOptional()
  vicario_episcopal?: string;
}

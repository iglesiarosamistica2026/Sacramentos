import {
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  ValidateIf
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class UpdateAvisoDto {

  @IsString()
  @IsOptional()
  tipo_sacramento?: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsOptional()
  fecha_aviso?: string;

  @IsString()
  @IsOptional()
  parroquia_destino?: string;

  @ValidateIf(o => o.persona_sacramento1 !== null && o.persona_sacramento1 !== undefined)
  @IsNumber({}, { message: MSG.AVISO.PERSONA1_INVALID })
  @IsOptional()
  persona_sacramento1?: number;

  @ValidateIf(o => o.padre1 !== null && o.padre1 !== undefined)
  @IsNumber({}, { message: MSG.AVISO.PADRE_INVALID })
  @IsOptional()
  padre1?: number;

  @ValidateIf(o => o.madre1 !== null && o.madre1 !== undefined)
  @IsNumber({}, { message: MSG.AVISO.MADRE_INVALID })
  @IsOptional()
  madre1?: number;

  @ValidateIf(o => o.persona_sacramento2 !== null && o.persona_sacramento2 !== undefined)
  @IsNumber({}, { message: MSG.AVISO.PERSONA2_INVALID })
  @IsOptional()
  persona_sacramento2?: number;

  @IsString()
  @IsOptional()
  vicario_episcopal?: string;

  @IsString()
  @IsOptional()
  vicario_parroquial?: string;

}

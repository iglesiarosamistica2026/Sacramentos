import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsDateString,
  ValidateIf
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class CreateAvisoDto {

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.TIPO_SACRAMENTO })
  tipo_sacramento: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA })
  fecha_aviso: string;

  @IsString()
  @IsOptional()
  parroquia_destino: string;

  @ValidateIf(o => o.persona_sacramento1 !== null && o.persona_sacramento1 !== undefined)
  @IsNumber({}, { message: MSG.AVISO.PERSONA1_INVALID })
  @IsOptional()
  persona_sacramento1: number;

  @ValidateIf(o => o.padre1 !== null && o.padre1 !== undefined)
  @IsNumber({}, { message: MSG.AVISO.PADRE_INVALID })
  @IsOptional()
  padre1: number;

  @ValidateIf(o => o.madre1 !== null && o.madre1 !== undefined)
  @IsNumber({}, { message: MSG.AVISO.MADRE_INVALID })
  @IsOptional()
  madre1: number;

  @ValidateIf(o => o.persona_sacramento2 !== null && o.persona_sacramento2 !== undefined)
  @IsNumber({}, { message: MSG.AVISO.PERSONA2_INVALID })
  @IsOptional()
  persona_sacramento2: number;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_PARROQUIAL })
  vicario_parroquial: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_EPISCOPAL })
  vicario_episcopal: string;


}

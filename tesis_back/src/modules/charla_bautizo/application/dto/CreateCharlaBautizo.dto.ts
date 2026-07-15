import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsDateString,
  ValidateIf,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class CreateCharlaBautizoDto {

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA })
  fecha: string;

  @IsString()
  @IsOptional()
  parroquia: string;

  @IsNumber({}, { message: MSG.CHARLA_BAUTIZO.FELIGRES_BAUTIZAR_INVALID })
  @IsNotEmpty({ message: 'Seleccione el feligrés a bautizar.' })
  feligres_bautizar: number;


  @ValidateIf(o => o.madre !== null && o.madre !== undefined)
  @IsNumber({}, { message: MSG.CHARLA_BAUTIZO.MADRE_INVALID })
  @IsOptional()
  madre: number;

  @ValidateIf(o => o.padre !== null && o.padre !== undefined)
  @IsNumber({}, { message: MSG.CHARLA_BAUTIZO.PADRE_INVALID })
  @IsOptional()
  padre: number;

  @ValidateIf(o => o.padrino !== null && o.padrino !== undefined)
  @IsNumber({}, { message: MSG.CHARLA_BAUTIZO.PADRINO_INVALID })
  @IsOptional()
  padrino: number;

  @ValidateIf(o => o.madrina !== null && o.madrina !== undefined)
  @IsNumber({}, { message: MSG.CHARLA_BAUTIZO.MADRINA_INVALID })
  @IsOptional()
  madrina: number;

  @IsString()
  @IsOptional()
  certificado_tipo: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_PARROQUIAL })
  vicario_parroquial: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_EPISCOPAL })
  vicario_episcopal: string;

  @IsString()
  @IsOptional()
  observacion: string;
}

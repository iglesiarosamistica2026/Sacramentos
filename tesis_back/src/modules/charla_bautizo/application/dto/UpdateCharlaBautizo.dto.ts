import {
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  ValidateIf,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class UpdateCharlaBautizoDto {

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsOptional()
  fecha?: string;

  @IsString()
  @IsOptional()
  parroquia?: string;

  @IsNumber({}, { message: MSG.CHARLA_BAUTIZO.FELIGRES_BAUTIZAR_INVALID })
  @IsOptional()
  feligres_bautizar?: number;


  @ValidateIf(o => o.madre !== null && o.madre !== undefined)
  @IsNumber({}, { message: MSG.CHARLA_BAUTIZO.MADRE_INVALID })
  @IsOptional()
  madre?: number;

  @ValidateIf(o => o.padre !== null && o.padre !== undefined)
  @IsNumber({}, { message: MSG.CHARLA_BAUTIZO.PADRE_INVALID })
  @IsOptional()
  padre?: number;

  @ValidateIf(o => o.padrino !== null && o.padrino !== undefined)
  @IsNumber({}, { message: MSG.CHARLA_BAUTIZO.PADRINO_INVALID })
  @IsOptional()
  padrino?: number;

  @ValidateIf(o => o.madrina !== null && o.madrina !== undefined)
  @IsNumber({}, { message: MSG.CHARLA_BAUTIZO.MADRINA_INVALID })
  @IsOptional()
  madrina?: number;

  @IsString()
  @IsOptional()
  certificado_tipo?: string;

  @IsString()
  @IsOptional()
  vicario_parroquial: string;

  @IsString()
  @IsOptional()
  vicario_episcopal: string;

  @IsString()
  @IsOptional()
  observacion: string;
}

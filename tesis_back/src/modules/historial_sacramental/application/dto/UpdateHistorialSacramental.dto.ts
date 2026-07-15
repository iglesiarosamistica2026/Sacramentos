import { IsString, IsOptional, IsNumber, IsDateString } from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class UpdateHistorialSacramentalDto {

  @IsString()
  @IsOptional()
  tipo_sacramento?: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsOptional()
  fecha_sacramento?: string;

  @IsString()
  @IsOptional()
  lugar_sacramento?: string;

  @IsNumber({}, { message: MSG.HISTORIAL.MINISTRO_INVALID })
  @IsOptional()
  ministro_sacramento?: number;

  @IsString()
  @IsOptional()
  ciudad_sacramento?: string;

  @IsString()
  @IsOptional()
  provincia_sacramento?: string;

  @IsNumber()
  @IsOptional()
  persona_sacramento1?: number;

  @IsNumber({}, { message: MSG.HISTORIAL.PADRE_INVALID })
  @IsOptional()
  padre1?: number;

  @IsNumber({}, { message: MSG.HISTORIAL.MADRE_INVALID })
  @IsOptional()
  madre1?: number;

  @IsNumber({}, { message: MSG.HISTORIAL.PADRINO_INVALID })
  @IsOptional()
  padrino1?: number;

  @IsNumber({}, { message: MSG.HISTORIAL.PADRINO_INVALID })
  @IsOptional()
  padrino2?: number;

  @IsNumber({}, { message: MSG.HISTORIAL.MADRINA_INVALID })
  @IsOptional()
  madrina1?: number;

  @IsNumber({}, { message: MSG.HISTORIAL.MADRINA_INVALID })
  @IsOptional()
  madrina2?: number;

  @IsNumber({}, { message: MSG.HISTORIAL.TESTIGO_INVALID })
  @IsOptional()
  testigo1?: number;

  @IsNumber({}, { message: MSG.HISTORIAL.TESTIGO_INVALID })
  @IsOptional()
  testigo2?: number;

  @IsNumber({}, { message: MSG.HISTORIAL.PERSONA2_INVALID })
  @IsOptional()
  persona_sacramento2?: number;

  @IsNumber({}, { message: MSG.HISTORIAL.PADRE_INVALID })
  @IsOptional()
  padre2?: number;

  @IsNumber({}, { message: MSG.HISTORIAL.MADRE_INVALID })
  @IsOptional()
  madre2?: number;

  @IsString()
  @IsOptional()
  anio?: string;

  @IsString()
  @IsOptional()
  tomo?: string;

  @IsOptional()
  pagina?: string;

  @IsString()
  @IsOptional()
  acta?: string;

  @IsString()
  @IsOptional()
  numero?: string;

  @IsString()
  @IsOptional()
  lugar_reg_civil?: string;

  @IsString()
  @IsOptional()
  tomo_p?: string;

  @IsString()
  @IsOptional()
  pagina_p?: string;

  @IsString()
  @IsOptional()
  detalle_nm?: string;

  @IsString()
  @IsOptional()
  fecha_nm?: string;

  @IsString()
  @IsOptional()
  lugar_nm?: string;

  @IsString()
  @IsOptional()
  vicario_episcopal?: string;

  @IsString()
  @IsOptional()
  vicario_parroquial?: string;
}

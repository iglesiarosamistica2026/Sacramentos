import { IsString, IsNotEmpty, IsOptional, IsNumber, IsDateString } from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class CreateHistorialSacramentalDto {

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.TIPO_SACRAMENTO })
  tipo_sacramento: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA_SACRAMENTO })
  fecha_sacramento: string;

  @IsString()
  @IsOptional()
  lugar_sacramento: string;

  @IsNumber({}, { message: MSG.HISTORIAL.MINISTRO_INVALID })
  @IsOptional()
  ministro_sacramento: number;

  @IsString()
  @IsOptional()
  ciudad_sacramento: string;

  @IsString()
  @IsOptional()
  provincia_sacramento: string;

  @IsNumber()
  @IsNotEmpty({ message: MSG.REQUIRED.PERSONA_SACRAMENTO1 })
  persona_sacramento1: number;

  @IsNumber({}, { message: MSG.HISTORIAL.PADRE_INVALID })
  @IsOptional()
  padre1: number;

  @IsNumber({}, { message: MSG.HISTORIAL.MADRE_INVALID })
  @IsOptional()
  madre1: number;

  @IsNumber({}, { message: MSG.HISTORIAL.PADRINO_INVALID })
  @IsOptional()
  padrino1: number;

  @IsNumber({}, { message: MSG.HISTORIAL.PADRINO_INVALID })
  @IsOptional()
  padrino2: number;

  @IsNumber({}, { message: MSG.HISTORIAL.MADRINA_INVALID })
  @IsOptional()
  madrina1: number;

  @IsNumber({}, { message: MSG.HISTORIAL.MADRINA_INVALID })
  @IsOptional()
  madrina2: number;

  @IsNumber({}, { message: MSG.HISTORIAL.TESTIGO_INVALID })
  @IsOptional()
  testigo1: number;

  @IsNumber({}, { message: MSG.HISTORIAL.TESTIGO_INVALID })
  @IsOptional()
  testigo2: number;

  @IsNumber({}, { message: MSG.HISTORIAL.PERSONA2_INVALID })
  @IsOptional()
  persona_sacramento2: number;

  @IsNumber({}, { message: MSG.HISTORIAL.PADRE_INVALID })
  @IsOptional()
  padre2: number;

  @IsNumber({}, { message: MSG.HISTORIAL.MADRE_INVALID })
  @IsOptional()
  madre2: number;

  @IsString()
  @IsOptional()
  anio: string;

  @IsString()
  @IsOptional()
  tomo: string;


  @IsNotEmpty({ message: MSG.HISTORIAL.PAGINA_INVALID })
  @IsOptional()
  pagina: string;

  @IsString()
  @IsOptional()
  acta: string;

  @IsNotEmpty({ message: MSG.HISTORIAL.NUMERO_INVALID })
  @IsOptional()
  numero: string;

  @IsString()
  @IsOptional()
  lugar_reg_civil: string;

  @IsString()
  @IsOptional()
  tomo_p: string;

  @IsString()
  @IsOptional()
  pagina_p: string;

  @IsString()
  @IsOptional()
  detalle_nm: string;

  @IsString()
  @IsOptional()
  fecha_nm: string;

  @IsString()
  @IsOptional()
  lugar_nm: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_EPISCOPAL })
  vicario_episcopal: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_PARROQUIAL })
  vicario_parroquial: string;
}

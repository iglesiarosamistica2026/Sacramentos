import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsOptional,
  IsNumber,
  Min,
  ValidateIf,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class CreateIntencionDto {

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA })
  fecha_emision: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.ESTADO })
  estado: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA_MISA })
  fecha_misa: string;

  @IsString()
  @IsOptional()
  motivo_misa?: string;

  @IsString()
  @IsOptional()
  persona_ofrece?: string;

  @IsString()
  @IsOptional()
  horario_misa?: string;

  @IsString()
  @IsOptional()
  detalle_misa?: string;

  @ValidateIf(o => o.valor !== null && o.valor !== undefined)
  @IsNumber({}, { message: MSG.INTENCION.VALOR_INVALID })
  @Min(0, { message: MSG.INTENCION.VALOR_MIN })
  @IsOptional()
  valor?: number;
}

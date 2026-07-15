import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsDateString,
  ValidateIf,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class CreateSolicitudProclamasDto {

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA })
  fecha: string;

  @IsString()
  @IsOptional()
  parroquia: string;

  @IsNumber({}, { message: MSG.SOLICITUD_PROCLAMAS.NOVIO_INVALID })
  @IsNotEmpty({ message: 'Seleccione el novio.' })
  novio: number;

  @IsNumber({}, { message: MSG.SOLICITUD_PROCLAMAS.NOVIA_INVALID })
  @IsNotEmpty({ message: 'Seleccione la novia.' })
  novia: number;

  @ValidateIf(o => o.parroco_dirigido !== null && o.parroco_dirigido !== undefined)
  @IsNumber({}, { message: MSG.SOLICITUD_PROCLAMAS.PARROCO_INVALID })
  @IsOptional()
  parroco_dirigido: number;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_EPISCOPAL })
  vicario_episcopal: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_PARROQUIAL })
  vicario_parroquial: string;
}

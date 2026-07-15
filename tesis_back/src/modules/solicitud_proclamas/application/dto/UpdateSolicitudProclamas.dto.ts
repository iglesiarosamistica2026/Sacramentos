import {
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  ValidateIf,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class UpdateSolicitudProclamasDto {

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsOptional()
  fecha?: string;

  @IsString()
  @IsOptional()
  parroquia?: string;

  @IsNumber({}, { message: MSG.SOLICITUD_PROCLAMAS.NOVIO_INVALID })
  @IsOptional()
  novio?: number;

  @IsNumber({}, { message: MSG.SOLICITUD_PROCLAMAS.NOVIA_INVALID })
  @IsOptional()
  novia?: number;

  @ValidateIf(o => o.parroco_dirigido !== null && o.parroco_dirigido !== undefined)
  @IsNumber({}, { message: MSG.SOLICITUD_PROCLAMAS.PARROCO_INVALID })
  @IsOptional()
  parroco_dirigido?: number;

  @IsOptional()
  @IsString()
  vicario_parroquial?: string;

  @IsOptional()
  @IsString()
  vicario_episcopal?: string;
}

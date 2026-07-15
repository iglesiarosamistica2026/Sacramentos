import {
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  Min,
  ValidateIf,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class UpdateCartaConfirmacionDto {

  @IsOptional()
  @IsString()
  tipo_sacramento?: string;

  @IsOptional()
  @IsDateString({}, { message: MSG.FORMAT.DATE })
  fecha?: string;

  @IsOptional()
  @IsNumber({}, { message: MSG.CARTA_CONFIRMACION.PERSONA_INVALID })
  @Min(1, { message: MSG.CARTA_CONFIRMACION.PERSONA_INVALID })
  persona_sacramento?: number;

  @IsOptional()
  @IsString()
  vicario_parroquial?: string;

  @IsOptional()
  @IsString()
  vicario_episcopal?: string;
}

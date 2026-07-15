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

export class CreateCartaConfirmacionDto {

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.TIPO_SACRAMENTO })
  tipo_sacramento: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA })
  fecha: string;

  @IsNumber({}, { message: MSG.CARTA_CONFIRMACION.PERSONA_INVALID })
  @Min(1, { message: MSG.CARTA_CONFIRMACION.PERSONA_INVALID })
  @IsNotEmpty({ message: MSG.REQUIRED.PERSONA_SACRAMENTO1 })
  persona_sacramento: number;


  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_EPISCOPAL })
  vicario_episcopal: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_PARROQUIAL })
  vicario_parroquial: string;
}

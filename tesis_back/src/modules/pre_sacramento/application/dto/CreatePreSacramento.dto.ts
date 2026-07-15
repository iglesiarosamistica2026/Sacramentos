import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsDateString,
  ValidateIf,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class CreatePreSacramentoDto {

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA })
  fecha: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.TIPO_SACRAMENTO })
  tipo_sacramento: string;

  @IsNumber({}, { message: MSG.PRE_SACRAMENTO.PERSONA_INVALID })
  @IsNotEmpty({ message: MSG.REQUIRED.PERSONA_SACRAMENTO1 })
  persona_sacramento: number;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_EPISCOPAL })
  vicario_episcopal: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.VICARIO_PARROQUIAL })
  vicario_parroquial: string;

}

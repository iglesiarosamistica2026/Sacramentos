import {
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  ValidateIf,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class UpdatePreSacramentoDto {

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsOptional()
  fecha?: string;

  @IsString()
  @IsOptional()
  tipo_sacramento?: string;

  @IsNumber({}, { message: MSG.PRE_SACRAMENTO.PERSONA_INVALID })
  @IsOptional()
  persona_sacramento?: number;

  @IsString()
  @IsOptional()
  vicario_parroquial: string;

  @IsString()
  @IsOptional()
  vicario_episcopal: string;

}

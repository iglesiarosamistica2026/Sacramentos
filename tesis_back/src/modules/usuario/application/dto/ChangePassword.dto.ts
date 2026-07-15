import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class ChangePasswordDto {
    @IsString()
    @MinLength(6, { message: MSG.USUARIO.CONTRASENA_MIN })
    nuevaContrasena: string;
}

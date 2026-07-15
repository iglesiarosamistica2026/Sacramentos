import { IsNotEmpty, IsString } from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class LoginDto {
    @IsString()
    @IsNotEmpty({ message: 'Correo o nombre es obligatorio' })
    username: string;

    @IsString()
    @IsNotEmpty({ message: MSG.REQUIRED.CONTRASENA })
    contrasena: string;
}
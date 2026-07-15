import { BadRequestException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { USUARIO_REPOSITORY } from 'src/modules/usuario/domain/repositories/UsuarioRepository';
import type { UsuarioRepository } from 'src/modules/usuario/domain/repositories/UsuarioRepository';
import { BcryptService } from 'src/modules/usuario/infrastructure/bcrypt.service';
import { CreateUsuarioDto } from 'src/modules/usuario/application/dto/CreateUsuario.dto';
import { Usuario } from 'src/modules/usuario/domain/entities/Usuario';
import { BMSG } from 'src/shared/messages/business.messages';

@Injectable()
export class RegisterUseCase {
    constructor(
        @Inject(USUARIO_REPOSITORY)
        private readonly usuarioRepo: UsuarioRepository,
        private readonly bcryptService: BcryptService,
        private readonly jwtService: JwtService,
    ) { }

    async execute(dto: CreateUsuarioDto): Promise<{ access_token: string }> {
        const existe = await this.usuarioRepo.buscarPorCorreo(dto.correo);
        if (existe) {
            throw new BadRequestException({
                message: 'Errores de validación',
                errors: [
                    {
                        field: 'correo',
                        messages: [BMSG.USUARIO.CORREO_DUPLICADO]
                    }
                ]
            });
        }
        const hash = await this.bcryptService.hash(dto.contrasena);

        const usuario = new Usuario(
            0,
            dto.nombre,
            dto.correo,
            hash,
            dto.rol,
        );

        const creado = await this.usuarioRepo.crear(usuario);

        const payload = {
            sub: creado.id,
            nombre: creado.nombre,
            correo: creado.correo,
            rol: creado.rol,
        };

        const token = await this.jwtService.signAsync(payload);
        return { access_token: token };
    }
}

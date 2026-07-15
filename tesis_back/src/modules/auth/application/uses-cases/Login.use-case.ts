import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
    USUARIO_REPOSITORY,
} from '../../../usuario/domain/repositories/UsuarioRepository';
import type { UsuarioRepository } from '../../../usuario/domain/repositories/UsuarioRepository';
import { BcryptService } from 'src/modules/usuario/infrastructure/bcrypt.service';
import { LoginDto } from '../dto/LoginDto';

@Injectable()
export class LoginUseCase {
    constructor(
        @Inject(USUARIO_REPOSITORY)
        private readonly usuarioRepo: UsuarioRepository,
        private readonly bcryptService: BcryptService,
        private readonly jwtService: JwtService,
    ) { }

    async execute(dto: LoginDto): Promise<{ access_token: string }> {
        const usuario = await this.usuarioRepo.buscarPorLogin(dto.username);
        if (!usuario) throw new UnauthorizedException('Credenciales inválidas');

        const ok = await this.bcryptService.compare(dto.contrasena, usuario.contrasena);
        if (!ok) throw new UnauthorizedException('Credenciales inválidas');

        const payload = {
            sub: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol,
        };

        const token = await this.jwtService.signAsync(payload);
        return { access_token: token };
    }
}
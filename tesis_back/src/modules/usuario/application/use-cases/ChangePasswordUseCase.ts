import { Inject, Injectable } from '@nestjs/common';
import { USUARIO_REPOSITORY } from '../../domain/repositories/UsuarioRepository';
import type { UsuarioRepository } from '../../domain/repositories/UsuarioRepository';
import { BcryptService } from '../../infrastructure/bcrypt.service';

@Injectable()
export class ChangePasswordUseCase {
    constructor(
        @Inject(USUARIO_REPOSITORY) private readonly usuarioRepo: UsuarioRepository,
        private readonly bcryptService: BcryptService,
    ) { }

    async execute(id: number, nuevaContrasena: string): Promise<void> {
        const usuario = await this.usuarioRepo.buscarPorId(id);
        if (!usuario) throw new Error('Usuario no encontrado');

        const hash = await this.bcryptService.hash(nuevaContrasena);

        usuario.actualizarDatos(usuario.nombre, usuario.correo, hash, usuario.rol);

        await this.usuarioRepo.actualizar(usuario);
    }
}

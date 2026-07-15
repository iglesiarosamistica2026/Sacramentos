import { Inject, Injectable } from '@nestjs/common';
import { UpdateUsuarioDto } from '../dto/UpdateUsuario.dto';
import type { UsuarioRepository } from '../../domain/repositories/UsuarioRepository';
import { USUARIO_REPOSITORY } from '../../domain/repositories/UsuarioRepository';
import { BcryptService } from '../../infrastructure/bcrypt.service';

@Injectable()
export class UpdateUsuarioUseCase {

  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: UsuarioRepository,
    private readonly bcryptService: BcryptService,
  ) { }

  async execute(id: number, payload: UpdateUsuarioDto): Promise<void> {
    const usuario = await this.usuarioRepo.buscarPorId(id);
    if (!usuario) throw new Error('Usuario no encontrado');

    let pass = usuario.contrasena;

    if (payload.contrasena && payload.contrasena.trim() !== '') {
      pass = await this.bcryptService.hash(payload.contrasena);
    }

    usuario.actualizarDatos(
      payload.nombre,
      payload.correo,
      pass,
      payload.rol,
    );

    await this.usuarioRepo.actualizar(usuario);
  }

}
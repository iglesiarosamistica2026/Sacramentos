import { Inject, Injectable } from '@nestjs/common';
import { CreateUsuarioDto } from '../dto/CreateUsuario.dto';
import { Usuario } from '../../domain/entities/Usuario';
import type { UsuarioRepository } from '../../domain/repositories/UsuarioRepository';
import { USUARIO_REPOSITORY } from '../../domain/repositories/UsuarioRepository';
import { BcryptService } from '../../infrastructure/bcrypt.service';

@Injectable()
export class RegisterUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: UsuarioRepository,
    private readonly bcryptService: BcryptService,
  ) { }

  async execute(dto: CreateUsuarioDto): Promise<Usuario> {
    const hash = await this.bcryptService.hash(dto.contrasena);

    const usuario = new Usuario(
      0,
      dto.nombre,
      dto.correo,
      hash,
      dto.rol,
    );

    return this.usuarioRepo.crear(usuario);
  }
}

import { Inject, Injectable } from '@nestjs/common';
import { Usuario } from '../../domain/entities/Usuario';
import type { UsuarioRepository } from '../../domain/repositories/UsuarioRepository';
import { USUARIO_REPOSITORY } from '../../domain/repositories/UsuarioRepository';

@Injectable()
export class GetUsuarioUseCase {

  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: UsuarioRepository,
  ) { }

  async execute(id: number): Promise<Usuario | null> {
    return await this.usuarioRepo.buscarPorId(id);
  }
}

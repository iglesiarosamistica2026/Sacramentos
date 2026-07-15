import { Inject, Injectable } from '@nestjs/common';
import type { UsuarioRepository } from '../../domain/repositories/UsuarioRepository';
import { USUARIO_REPOSITORY } from '../../domain/repositories/UsuarioRepository';

@Injectable()
export class DeleteUsuarioUseCase {

  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: UsuarioRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.usuarioRepo.eliminar(id);
  }
}

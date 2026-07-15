import { Inject, Injectable } from '@nestjs/common';
import { Usuario } from '../../domain/entities/Usuario';
import type { UsuarioRepository } from '../../domain/repositories/UsuarioRepository';
import { USUARIO_REPOSITORY } from '../../domain/repositories/UsuarioRepository';

@Injectable()
export class ListUsuariosUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: UsuarioRepository,
  ) { }

  async execute(page: number = 1, limit: number = 10): Promise<{ data: Usuario[]; total: number }> {
    return this.usuarioRepo.listar(page, limit);
  }
}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioEntity } from './infrastructure/persistence/entities/usuario.entity';
import { UsuarioRepositoryImpl } from './infrastructure/persistence/usuario.repository.impl';
import { UsuarioController } from './presentation/controllers/usuario.controller';
import { RegisterUsuarioUseCase } from './application/use-cases/RegisterUsuario.use-case';
import { ListUsuariosUseCase } from './application/use-cases/ListUsuarios.use-case';
import { GetUsuarioUseCase } from './application/use-cases/GetUsuario.use-case';
import { UpdateUsuarioUseCase } from './application/use-cases/UpdateUsuario.use-case';
import { DeleteUsuarioUseCase } from './application/use-cases/DeleteUsuario.use-case';
import { USUARIO_REPOSITORY } from './domain/repositories/UsuarioRepository';
import { BcryptService } from './infrastructure/bcrypt.service';
import { ChangePasswordUseCase } from './application/use-cases/ChangePasswordUseCase';

@Module({
  imports: [
    TypeOrmModule.forFeature([UsuarioEntity]),
  ],
  providers: [
    {
      provide: USUARIO_REPOSITORY,
      useClass: UsuarioRepositoryImpl,
    },
    UsuarioRepositoryImpl,
    RegisterUsuarioUseCase,
    ListUsuariosUseCase,
    GetUsuarioUseCase,
    UpdateUsuarioUseCase,
    DeleteUsuarioUseCase,
    ChangePasswordUseCase,
    BcryptService,
  ],
  controllers: [UsuarioController],
  exports: [USUARIO_REPOSITORY, BcryptService],
})
export class UsuarioModule { }
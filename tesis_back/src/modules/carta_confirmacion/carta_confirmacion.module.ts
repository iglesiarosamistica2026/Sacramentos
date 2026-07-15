import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CartaConfirmacionController } from './presentation/controllers/carta-confirmacion.controller';

import { CartaConfirmacionEntity } from './infrastructure/persistence/entities/cartaConfirmacion.entity';

import { CARTA_CONFIRMACION_REPOSITORY } from './domain/repositories/CartaConfirmacionRepository';
import { CartaConfirmacionRepositoryImpl } from './infrastructure/cartaConfirmacion.repository.impl';

import { RegisterCartaConfirmacionUseCase } from './application/use-cases/RegisterCartaConfirmacion.use-case';
import { ListCartaConfirmacionUseCase } from './application/use-cases/ListCartaConfirmacion.use-case';
import { GetCartaConfirmacionUseCase } from './application/use-cases/GetCartaConfirmacion.use-case';
import { UpdateCartaConfirmacionUseCase } from './application/use-cases/UpdateCartaConfirmacion.use-case';
import { DeleteCartaConfirmacionUseCase } from './application/use-cases/DeleteCartaConfirmacion.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([CartaConfirmacionEntity])],

  providers: [
    {
      provide: CARTA_CONFIRMACION_REPOSITORY,
      useClass: CartaConfirmacionRepositoryImpl,
    },

    RegisterCartaConfirmacionUseCase,
    ListCartaConfirmacionUseCase,
    GetCartaConfirmacionUseCase,
    UpdateCartaConfirmacionUseCase,
    DeleteCartaConfirmacionUseCase,
  ],

  controllers: [CartaConfirmacionController]
})
export class CartaConfirmacionModule { }

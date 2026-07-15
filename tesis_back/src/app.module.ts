import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsuarioModule } from './modules/usuario/usuario.module';
import { FeligresModule } from './modules/feligres/feligres.module';
import { MinistroModule } from './modules/ministro/ministro.module';
import { ParametroModule } from './modules/parametro/parametro.module';
import { HistorialSacramentalModule } from './modules/historial_sacramental/historial_sacramental.module';
import { PermisoModule } from './modules/permiso/permiso.module';
import { CharlaBautizoModule } from './modules/charla_bautizo/charla_bautizo.module';
import { SolicitudProclamasModule } from './modules/solicitud_proclamas/solicitud_proclamas.module';
import { PreSacramentoModule } from './modules/pre_sacramento/pre_sacramento.module';
import { AuthModule } from './modules/auth/auth.module';
import { CartaConfirmacionModule } from './modules/carta_confirmacion/carta_confirmacion.module';
import { EventosModule } from './modules/eventos/eventos.module';
import { IntencionModule } from './modules/intencion/intencion.module';
import { AvisoModule } from './modules/aviso/aviso.module';
import { PdfModule } from './modules/pdf/pdf.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'mariadb',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        entities: [__dirname + '/modules/**/infrastructure/persistence/entities/*.entity{.ts,.js}'],
        synchronize: false,
        autoLoadEntities: true,
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    CartaConfirmacionModule,
    CharlaBautizoModule,
    EventosModule,
    FeligresModule,
    HistorialSacramentalModule,
    IntencionModule,
    MinistroModule,
    ParametroModule,
    PermisoModule,
    PreSacramentoModule,
    SolicitudProclamasModule,
    UsuarioModule,
    AvisoModule,
    PdfModule
  ],
})
export class AppModule { }
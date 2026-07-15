import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { globalValidationPipe } from './shared/pipes/global-validation.pipe';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api-sacramentos');
  app.use(cookieParser());

  app.useGlobalPipes(globalValidationPipe);

  app.enableCors({
    origin: [
      'http://localhost:4200', //LOCAL
      // 'http://parroquiarosamistica.cloud', //PRODUCCION
      // 'http://192.168.100.76',
      // 'http://localhost:65518',
    ],
    credentials: true,
    methods: 'GET,POST,PUT,DELETE,PATCH,OPTIONS',
    allowedHeaders: 'Content-Type, Authorization',
  });

  const config = new DocumentBuilder()
    .setTitle('API – Sistema de Gestión de Sacramentos')
    .setDescription('')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  document.security = [{ 'access-token': [] }];

  SwaggerModule.setup('api-docs', app, document);

  await app.listen(3000);
}
bootstrap();

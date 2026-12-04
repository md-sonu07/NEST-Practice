import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { TransformResponseInterceptor } from './common/interceptors/transform-response.interceptor.js';
import { getAppConfig } from './config/app.config.js';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const config = getAppConfig();
  const app = await NestFactory.create(AppModule);

  app.enableShutdownHooks();
  app.enableCors();
  app.setGlobalPrefix(config.apiPrefix);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformResponseInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('NEST API')
    .setDescription('API documentation')
    .setVersion('1.0')
    .build();
  const documentFactory = () =>
    SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, documentFactory);

  const clientDistDir = resolve(
    import.meta.dirname,
    '..',
    '..',
    'client',
    'dist',
  );
  const indexHtmlPath = join(clientDistDir, 'index.html');
  if (existsSync(indexHtmlPath)) {
    app.use(express.static(clientDistDir));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (
        req.method === 'GET' &&
        !req.path.startsWith(`/${config.apiPrefix}`) &&
        !req.path.startsWith('/docs') &&
        !req.path.includes('.')
      ) {
        res.sendFile(indexHtmlPath);
        return;
      }
      next();
    });
    logger.log(`Serving React frontend from ${clientDistDir}`);
  }

  await app.listen(config.port);
  logger.log(
    `Application running on http://localhost:${config.port}/${config.apiPrefix}`,
  );
  logger.log(`Swagger docs available at http://localhost:${config.port}/docs`);
}

await bootstrap();

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter()
  );
  
  // Configurar CORS
  app.enableCors({
    origin: process.env.NODE_ENV === 'production'
      ? [process.env.FRONTEND_URL || 'https://your-domain.com']
      : [
          'http://localhost:4200',
          'http://localhost:4201',
          'http://localhost:4202',
          'http://localhost:4300',
          process.env.FRONTEND_URL || 'http://localhost:4200'
        ],
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Configurar validación global
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));
  
  const port = process.env.PORT || 8081;
  await app.listen(port);
  console.log(`🚀 Backend ejecutándose en http://localhost:${port}`);
  console.log(`🔍 Health check: http://localhost:${port}/health`);
}
bootstrap();
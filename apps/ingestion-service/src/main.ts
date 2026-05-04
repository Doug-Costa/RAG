import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors(); // Importante para a UI Next.js conseguir conectar
  const port = process.env.INGESTION_SERVICE_PORT || 3001;
  await app.listen(port);
}
bootstrap();

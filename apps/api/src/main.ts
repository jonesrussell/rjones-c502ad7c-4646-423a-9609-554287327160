/**
 * Secure Task Management System - API
 */

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app/app.module';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  const config = app.get(ConfigService);

  const dbPath = config.get<string>('databasePath') || './data/sqlite.db';
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  if (config.get('corsEnabled') !== false) {
    app.enableCors();
  }
  // whitelist: true strips properties not declared in the DTO — prevents mass-assignment attacks.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  const globalPrefix = config.get<string>('globalPrefix') || 'api';
  app.setGlobalPrefix(globalPrefix);
  const port = config.get<number>('port') || 3000;
  await app.listen(port);
  Logger.log(
    `🚀 API is running on: http://localhost:${port}/${globalPrefix}`,
  );
}

bootstrap();

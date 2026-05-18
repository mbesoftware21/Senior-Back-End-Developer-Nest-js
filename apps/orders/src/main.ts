import { NestFactory } from '@nestjs/core';
import { OrdersModule } from './orders.module';
import { AllExceptionsFilter } from './infrastructure/filters/all-exceptions.filter';
import { Logger } from '@nestjs/common';
import { TransformInterceptor } from './infrastructure/interceptors/transform.interceptor';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(OrdersModule);
  
  const config = new DocumentBuilder()
    .setTitle('Orders Microservice')
    .setDescription('API para la gestión de órdenes y stock (Prueba Técnica Senior)')
    .setVersion('1.0')
    .addApiKey({ type: 'apiKey', name: 'X-API-Key', in: 'header' }, 'ApiKey')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new TransformInterceptor());
  
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  Logger.log(`Orders HTTP service listening on port ${port}`, 'Bootstrap');
  Logger.log(`Swagger documentation available at: http://localhost:${port}/api`, 'Bootstrap');
}
bootstrap();

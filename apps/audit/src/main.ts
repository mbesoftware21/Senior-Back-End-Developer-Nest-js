import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AuditModule } from './audit.module';
import { AllExceptionsFilter } from './infrastructure/filters/all-exceptions.filter';
import { TransformInterceptor } from './infrastructure/interceptors/transform.interceptor';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const port = process.env.PORT || 3001;
  const tcpPort = parseInt(process.env.AUDIT_SERVICE_TCP_PORT || '3002', 10);

  const app = await NestFactory.create(AuditModule);

  const config = new DocumentBuilder()
    .setTitle('Audit Microservice')
    .setDescription('Logs inmutables y auditoría de eventos (Prueba Técnica Senior)')
    .setVersion('1.0')
    .addApiKey({ type: 'apiKey', name: 'X-API-Key', in: 'header' }, 'ApiKey')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: '0.0.0.0',
      port: tcpPort,
    },
  });

  await app.startAllMicroservices();
  await app.listen(port);
  
  console.log(`Audit REST API listening on port ${port}`);
  console.log(`Audit TCP Microservice listening on port ${tcpPort}`);
  console.log(`Swagger documentation available at: http://localhost:${port}/api`);
}
bootstrap();

import { Controller, Post, Body, Param, Put, UseGuards, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiSecurity } from '@nestjs/swagger';
import { CreateOrderUseCase } from '../application/use-cases/create-order.usecase';
import { UpdateOrderStatusUseCase } from '../application/use-cases/update-order-status.usecase';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { ApiKeyGuard } from './guards/api-key.guard';
import { OrderStatus } from '../domain/enums/order-status.enum';
import { FindOrdersUseCase } from '../application/use-cases/find-orders.usecase';

@ApiTags('Orders')
@ApiSecurity('ApiKey')
@Controller('orders')
@UseGuards(ApiKeyGuard)
export class OrdersController {
  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly updateOrderStatusUseCase: UpdateOrderStatusUseCase,
    private readonly findOrdersUseCase: FindOrdersUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Crear una nueva orden', description: 'Valida stock en PostgreSQL antes de crear la orden y dispara evento a Auditoría' })
  @ApiResponse({ status: 201, description: 'Orden creada exitosamente' })
  @ApiResponse({ status: 400, description: 'Stock insuficiente o datos inválidos' })
  async createOrder(@Body() dto: CreateOrderDto) {
    return this.createOrderUseCase.execute(dto.userId, dto.items);
  }

  @Get()
  @ApiOperation({ summary: 'Listar órdenes con paginación', description: 'Permite filtrar por estado y usuario' })
  async findAll(
    @Query('status') status?: OrderStatus,
    @Query('userId') userId?: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.findOrdersUseCase.execute({ status, userId }, { page, limit });
  }

  @Get('search')
  @ApiOperation({ summary: 'Búsqueda Full-Text de órdenes', description: 'Busca en el tsvector de PostgreSQL' })
  async search(
    @Query('q') query: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.findOrdersUseCase.search(query, { page, limit });
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Actualizar estado de una orden', description: 'Cambia el estado y genera un log de auditoría' })
  async updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.updateOrderStatusUseCase.execute(id, dto.status);
  }
}

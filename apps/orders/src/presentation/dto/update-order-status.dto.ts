import { IsEnum, IsNotEmpty } from 'class-validator';
import { OrderStatus } from '../../domain/enums/order-status.enum';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: OrderStatus, example: OrderStatus.PROCESSING, description: 'Nuevo estado de la orden' })
  @IsEnum(OrderStatus)
  @IsNotEmpty()
  status: OrderStatus;
}

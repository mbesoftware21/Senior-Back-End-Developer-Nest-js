import { IsNotEmpty, IsArray, ValidateNested, IsString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class OrderItemDto {
  @ApiProperty({ example: 'prod-001', description: 'ID del producto en la base de datos' })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ example: 'Laptop Pro 16', description: 'Nombre descriptivo del producto' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 1, description: 'Cantidad a comprar' })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({ example: 1500, description: 'Precio unitario' })
  @IsNumber()
  @Min(0)
  price: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'user-senior-01', description: 'ID del usuario que realiza la compra' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ type: [OrderItemDto], description: 'Listado de productos de la orden' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}

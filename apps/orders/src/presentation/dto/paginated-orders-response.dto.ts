import { Order } from '../../domain/entities/order';

export class PaginatedOrdersResponseDto {
  data: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;

  constructor(data: Order[], total: number, page: number, limit: number) {
    this.data = data;
    this.total = total;
    this.page = Number(page);
    this.limit = Number(limit);
    this.totalPages = Math.ceil(total / limit);
  }
}

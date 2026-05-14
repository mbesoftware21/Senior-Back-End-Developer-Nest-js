import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { OrderStatus } from '../../../domain/enums/order-status.enum';

@Entity('orders')
export class OrderOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index() // Para búsquedas rápidas simples
  userId: string;

  @Column('jsonb')
  items: any[];

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status: OrderStatus;

  // BONUS: Columna de búsqueda oculta para PostgreSQL Full-Text Search tsvector
  @Column({ type: 'tsvector', select: false, nullable: true })
  document_with_weights: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

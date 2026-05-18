export interface ProductProps {
  id?: string;
  name: string;
  price: number;
  stock: number;
}

export class Product {
  public id?: string;
  public name: string;
  public price: number;
  public stock: number;

  constructor(props: ProductProps) {
    this.id = props.id;
    this.name = props.name;
    this.price = props.price;
    this.stock = props.stock;
  }

  hasStock(quantity: number): boolean {
    return this.stock >= quantity;
  }

  decreaseStock(quantity: number): void {
    if (!this.hasStock(quantity)) {
      throw new Error(`Stock insuficiente para el producto ${this.name}`);
    }
    this.stock -= quantity;
  }
}

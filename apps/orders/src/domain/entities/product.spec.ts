import { Product } from './product';

describe('Product Entity', () => {
  it('should check stock correctly', () => {
    const product = new Product({ name: 'Test', price: 10, stock: 5 });
    expect(product.hasStock(3)).toBe(true);
    expect(product.hasStock(6)).toBe(false);
  });

  it('should decrease stock', () => {
    const product = new Product({ name: 'Test', price: 10, stock: 5 });
    product.decreaseStock(2);
    expect(product.stock).toBe(3);
  });

  it('should throw error if decreasing beyond stock', () => {
    const product = new Product({ name: 'Test', price: 10, stock: 5 });
    expect(() => product.decreaseStock(6)).toThrow('Stock insuficiente');
  });
});

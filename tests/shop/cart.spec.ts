import { test, expect } from './fixtures';

test.describe('Cart', () => {
  test('empty cart shows the empty state', async ({ cart }) => {
    await cart.open();
    await expect(cart.empty).toBeVisible();
  });

  test('adding two products lists both with correct prices', async ({ products, cart }) => {
    await products.open();
    await products.addToCart(1);
    await products.continueShopping();
    await products.addToCart(2);
    await products.continueShopping();

    await cart.open();
    await expect(cart.rows).toHaveCount(2);
    for (const id of [1, 2]) {
      const line = await cart.line(id);
      expect(line.quantity).toBe(1);
      expect(line.total).toBe(line.price);
    }
  });

  test('quantity from product page is kept and total = price x qty', async ({ detail, cart }) => {
    await detail.open(3);
    const name = await detail.name();
    const price = await detail.price();
    await detail.addToCart(4);

    await cart.open();
    const line = await cart.line(3);
    expect(line.name).toBe(name);
    expect(line.price).toBe(price);
    expect(line.quantity).toBe(4);
    expect(line.total).toBe(price * 4);
  });

  test('removing the only product empties the cart', async ({ products, cart }) => {
    await products.open();
    await products.addToCart(5);
    await products.continueShopping();
    await cart.open();
    await cart.remove(5);
    await expect(cart.empty).toBeVisible();
  });
});

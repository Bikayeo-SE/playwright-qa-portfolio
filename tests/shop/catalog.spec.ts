import { test, expect } from './fixtures';

test.describe('Catalog', () => {
  test('search returns only matching products', async ({ products }) => {
    await products.open();
    await products.search('jeans');
    const names = await products.cardNames();
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n.toLowerCase()).toContain('jeans');
  });

  test('search with no match shows an empty result list', async ({ products }) => {
    await products.open();
    await products.search('zzz-no-such-product');
    await expect(products.cards).toHaveCount(0);
  });

  test('category filter shows the right heading', async ({ page, products }) => {
    await products.open();
    await products.openCategory('Women', 'Dress');
    await expect(page.locator('.features_items h2.title')).toHaveText(/Women\s*-\s*Dress Products/i);
    await expect(products.cards.first()).toBeVisible();
  });

  test('product detail shows name, price, availability and brand', async ({ detail }) => {
    await detail.open(1);
    expect(await detail.name()).toBe('Blue Top');
    expect(await detail.price()).toBeGreaterThan(0);
    await expect(detail.info).toContainText('Availability:');
    await expect(detail.info).toContainText('Brand:');
  });
});

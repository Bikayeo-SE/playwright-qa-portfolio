import { test as base } from '@playwright/test';
import { BLOCKED_HOSTS } from '../../playwright.config';
import { ProductsPage } from '../../pages/ProductsPage';
import { ProductDetailPage } from '../../pages/ProductDetailPage';
import { CartPage } from '../../pages/CartPage';

type Pages = { products: ProductsPage; detail: ProductDetailPage; cart: CartPage };

export const test = base.extend<Pages>({
  page: async ({ page }, use) => {
    await page.route(BLOCKED_HOSTS, (route) => route.abort());
    await use(page);
  },
  products: async ({ page }, use) => use(new ProductsPage(page)),
  detail: async ({ page }, use) => use(new ProductDetailPage(page)),
  cart: async ({ page }, use) => use(new CartPage(page)),
});
export { expect } from '@playwright/test';

import { gotoWithBackoff } from './goto';
import { Locator, Page, expect } from '@playwright/test';

export class ProductDetailPage {
  readonly info: Locator;
  readonly quantity: Locator;

  constructor(private page: Page) {
    this.info = page.locator('.product-information');
    this.quantity = page.locator('#quantity');
  }

  async open(productId: number) {
    await gotoWithBackoff(this.page, `/product_details/${productId}`);
    await expect(this.info).toBeVisible();
  }

  name() { return this.info.locator('h2').innerText(); }

  async price(): Promise<number> {
    const text = await this.info.getByText(/Rs\.\s*\d+/).first().innerText();
    return Number(text.replace(/\D/g, ''));
  }

  async addToCart(qty: number) {
    await this.quantity.fill(String(qty));
    await this.info.getByRole('button', { name: /Add to cart/ }).click();
    await expect(this.page.locator('#cartModal')).toBeVisible();
  }
}

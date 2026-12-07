import { gotoWithBackoff } from './goto';
import { Locator, Page, expect } from '@playwright/test';

export class CartPage {
  readonly rows: Locator;
  readonly empty: Locator;

  constructor(private page: Page) {
    this.rows = page.locator('#cart_info_table tbody tr[id^="product-"]');
    this.empty = page.locator('#empty_cart');
  }

  async open() { await gotoWithBackoff(this.page, '/view_cart'); }

  row(productId: number) { return this.page.locator(`#product-${productId}`); }

  async line(productId: number) {
    const r = this.row(productId);
    const num = async (sel: string) => Number((await r.locator(sel).innerText()).replace(/\D/g, ''));
    return {
      name: await r.locator('.cart_description h4').innerText(),
      price: await num('.cart_price'),
      quantity: await num('.cart_quantity'),
      total: await num('.cart_total'),
    };
  }

  async remove(productId: number) {
    await this.row(productId).locator('.cart_quantity_delete').click();
    await expect(this.row(productId)).toHaveCount(0);
  }
}

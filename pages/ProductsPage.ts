import { gotoWithBackoff, recoverIfBusy } from './goto';
import { Locator, Page, expect } from '@playwright/test';

export class ProductsPage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly cards: Locator;
  readonly addedModal: Locator;

  constructor(private page: Page) {
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.cards = page.locator('.features_items .productinfo');
    this.addedModal = page.locator('#cartModal');
  }

  async open() {
    await gotoWithBackoff(this.page, '/products');
    await expect(this.cards.first()).toBeVisible();
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await Promise.all([this.page.waitForURL(/search=/), this.searchButton.click()]);
    await recoverIfBusy(this.page);
    await expect(this.page.getByRole('heading', { name: 'Searched Products' })).toBeVisible();
  }

  cardNames() {
    return this.cards.locator('p').allInnerTexts();
  }

  async addToCart(productId: number) {
    await this.page.locator(`.productinfo a.add-to-cart[data-product-id="${productId}"]`).click();
    await expect(this.addedModal).toBeVisible();
  }

  async continueShopping() {
    await this.addedModal.getByRole('button', { name: 'Continue Shopping' }).click();
    await expect(this.addedModal).toBeHidden();
  }

  async openCategory(parent: string, child: string) {
    await this.page.locator('.left-sidebar').getByRole('link', { name: parent }).click();
    await Promise.all([this.page.waitForURL(/category_products/), this.page.locator(`#${parent}`).getByRole('link', { name: child }).click()]);
    await recoverIfBusy(this.page);
  }
}

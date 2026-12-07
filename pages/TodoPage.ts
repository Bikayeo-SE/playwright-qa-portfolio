import { Locator, Page, expect } from '@playwright/test';

export class TodoPage {
  readonly input: Locator;
  readonly items: Locator;
  readonly counter: Locator;

  constructor(private page: Page) {
    this.input = page.getByPlaceholder('What needs to be done?');
    this.items = page.getByTestId('todo-item');
    this.counter = page.getByTestId('todo-count');
  }

  async open() { await this.page.goto('/todomvc/'); }

  async add(...titles: string[]) {
    for (const t of titles) { await this.input.fill(t); await this.input.press('Enter'); }
  }

  item(title: string) { return this.items.filter({ hasText: title }); }

  async toggle(title: string) { await this.item(title).getByRole('checkbox').check(); }

  async edit(oldTitle: string, newTitle: string) {
    await this.item(oldTitle).dblclick();
    const editor = this.item(oldTitle).getByRole('textbox', { name: 'Edit' });
    await editor.fill(newTitle);
    await editor.press('Enter');
  }

  async filter(name: 'All' | 'Active' | 'Completed') {
    await this.page.getByRole('link', { name, exact: true }).click();
  }

  async expectTitles(titles: string[]) {
    await expect(this.page.getByTestId('todo-title')).toHaveText(titles);
  }
}

import { test, expect } from '@playwright/test';
import { TodoPage } from '../../pages/TodoPage';

let todo: TodoPage;
test.beforeEach(async ({ page }) => { todo = new TodoPage(page); await todo.open(); });

test('adds items in order and clears the input', async () => {
  await todo.add('Write tests', 'Run in CI', 'Send report');
  await todo.expectTitles(['Write tests', 'Run in CI', 'Send report']);
  await expect(todo.input).toBeEmpty();
  await expect(todo.counter).toHaveText('3 items left');
});

test('ignores empty and whitespace-only input', async () => {
  await todo.add('   ');
  await expect(todo.items).toHaveCount(0);
});

test('trims surrounding whitespace', async () => {
  await todo.add('   padded task   ');
  await todo.expectTitles(['padded task']);
});

test('completing an item updates the counter and filters', async () => {
  await todo.add('A', 'B', 'C');
  await todo.toggle('B');
  await expect(todo.counter).toHaveText('2 items left');
  await todo.filter('Active');
  await todo.expectTitles(['A', 'C']);
  await todo.filter('Completed');
  await todo.expectTitles(['B']);
  await todo.filter('All');
  await expect(todo.items).toHaveCount(3);
});

test('clear completed removes only completed items', async ({ page }) => {
  await todo.add('keep', 'done');
  await todo.toggle('done');
  await page.getByRole('button', { name: 'Clear completed' }).click();
  await todo.expectTitles(['keep']);
});

test('editing an item saves the new title', async () => {
  await todo.add('typo tsak');
  await todo.edit('typo tsak', 'fixed task');
  await todo.expectTitles(['fixed task']);
});

test('items survive a page reload (localStorage)', async ({ page }) => {
  await todo.add('persist me');
  await todo.toggle('persist me');
  await page.reload();
  await todo.expectTitles(['persist me']);
  await expect(todo.item('persist me')).toHaveClass(/completed/);
});

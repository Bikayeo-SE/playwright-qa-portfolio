import { Page } from '@playwright/test';

const BUSY = 'under heavy load';

/**
 * The public demo shop sometimes answers "under heavy load (queue full)".
 * After any navigation, reload with back-off until the real page is served.
 */
export async function recoverIfBusy(page: Page, attempts = 6) {
  for (let i = 1; i <= attempts; i++) {
    await page.waitForLoadState('domcontentloaded');
    if (!(await page.getByText(BUSY).count())) return;
    await page.waitForTimeout(1500 * i);
    await page.reload();
  }
  throw new Error(`${page.url()} still overloaded after ${attempts} attempts`);
}

export async function gotoWithBackoff(page: Page, url: string) {
  await page.goto(url);
  await recoverIfBusy(page);
}

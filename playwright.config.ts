import { defineConfig, devices } from '@playwright/test';

// Ad/tracker hosts on the public demo shop slow tests and add flaky overlays.
export const BLOCKED_HOSTS = /(googlesyndication|doubleclick|googleadservices|google-analytics|googletagmanager|adservice|fundingchoices)/;

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 2,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'results/junit.xml' }]],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // The public demo shop rate-limits bursts; one retry absorbs that and the report marks it "flaky".
    { name: 'shop-desktop', testDir: './tests/shop', retries: 2, use: { ...devices['Desktop Chrome'], baseURL: 'https://automationexercise.com' } },
    { name: 'todo-desktop', testDir: './tests/todo', use: { ...devices['Desktop Chrome'], baseURL: 'https://demo.playwright.dev' } },
    { name: 'todo-iphone', testDir: './tests/todo', use: { ...devices['iPhone 14'], baseURL: 'https://demo.playwright.dev' } },
    { name: 'api', testDir: './tests/api', use: { baseURL: 'https://restful-booker.herokuapp.com', extraHTTPHeaders: { Accept: 'application/json' } } },
  ],
});

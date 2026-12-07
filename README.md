# Playwright QA Portfolio

[![e2e](https://github.com/Bikayeo-SE/playwright-qa-portfolio/actions/workflows/e2e.yml/badge.svg)](https://github.com/Bikayeo-SE/playwright-qa-portfolio/actions/workflows/e2e.yml)

Production-style automated test suites for three kinds of targets: a web shop, a single-page app on desktop **and iPhone**, and a REST API. Written in **Playwright + TypeScript**, run in **GitHub Actions** on every push and nightly.

| Suite | Target (public demo) | What it shows | Tests |
|---|---|---|---|
| `tests/shop` | automationexercise.com | Page Object Model, custom fixtures, ad/tracker blocking, resilience to a rate-limited site | 8 |
| `tests/todo` | demo.playwright.dev/todomvc | Same suite on Desktop Chrome **and** iPhone 14 (WebKit), edge cases, localStorage persistence | 7 × 2 |
| `tests/api` | restful-booker.herokuapp.com | CRUD contract checks, auth enforcement (403), 404s, a **documented real defect** | 8 |

![HTML report: 30 passed, 0 failed](docs/report.png)

**30 tests, about 40 s, stable across repeated runs (60/60 on `--repeat-each=2`).**

## Bug found
`POST /booking` with missing required fields returns **500 Internal Server Error** instead of **400 Bad Request**.
The test is kept as an expected failure (`test.fail`) so the report documents the defect without breaking the build. Once the API is fixed, the test turns red and reminds the team to remove the marker.

## Run it
```bash
npm ci
npx playwright install chromium webkit
npm test              # all suites
npm run test:mobile   # iPhone only
npm run report        # open the HTML report
```

## Engineering choices
- **Page Objects** (`pages/`) keep selectors in one place. Tests read like specs.
- **Fixtures** inject page objects and block ad networks, which makes runs faster and less flaky.
- **User-facing locators** (`getByRole`, `getByPlaceholder`, `getByTestId`) instead of brittle CSS chains wherever the app allows.
- **Self-contained data**: every API test creates its own booking with a unique name, so tests run in parallel without collisions.
- **Flake control**: the demo shop sometimes answers "queue full". `recoverIfBusy` reloads with back-off, and the shop project retries up to 2 times. Retried passes show as *flaky* in the report instead of hiding.
- **Artifacts on failure**: trace, screenshot and video are kept for every failed test. CI uploads the HTML report and JUnit XML.

## What I deliver for your app
- A test suite like this one for your critical flows (sign-up, checkout, search, admin…).
- CI integration (GitHub Actions / GitLab CI), plus a nightly run against staging.
- A short report of the bugs found while writing the tests.
- Hand-over: code in your repo with a README that lets your team extend it.

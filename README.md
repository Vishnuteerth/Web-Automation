# Web UI Automation — SauceDemo (Playwright + TypeScript)

Test automation framework for [saucedemo.com](https://www.saucedemo.com/), built to replace part of a **1-week manual regression cycle run by 10 QA engineers** with a fast, CI-driven automated suite that a small SDET team can maintain and extend.

## 1. Overview

This repo automates three core modules of SauceDemo — **Login**, **Product Catalog**, and **Shopping Cart / Checkout** — with positive and negative coverage for each, plus one full end-to-end journey. It's built around the **Page Object Model** and **custom Playwright fixtures** so that adding new tests or pages is fast and low-risk for any SDET on the team, not just the original author.

| Metric | Value |
|---|---|
| Modules covered | Login, Product Catalog, Cart/Checkout |
| Test count | 9 module tests + 1 E2E = 10 tests (×3 browsers in CI = 30 runs) |
| Browsers | Chromium, Firefox, WebKit |
| CI | GitHub Actions, runs on every push/PR to `main` |

## 2. Architecture

```
web-ui-automation/
├── .github/workflows/ci.yml     # CI pipeline
├── src/
│   ├── pages/                   # Page Object classes (one per screen)
│   ├── fixtures/                # Custom test fixtures — injects page objects into tests
│   ├── test-data/                # Factories/builders for users & form data
│   └── utils/                    # Small shared helpers
├── tests/
│   ├── login/
│   ├── product-catalog/
│   ├── cart-checkout/
│   └── e2e/
├── playwright.config.ts
├── .env.example
└── package.json
```

### Why this structure

- **Page Object Model (`src/pages/`)** — Every screen (`LoginPage`, `InventoryPage`, `CartPage`, `CheckoutStepOnePage`, `CheckoutStepTwoPage`, `CheckoutCompletePage`) is a class exposing intention-revealing methods (`loginPage.login(user, pass)`), never raw locators in test files. **If SauceDemo changes a CSS selector, exactly one file changes** — this is the core of the framework's maintainability.

- **Custom Fixtures (`src/fixtures/pages.fixture.ts`)** — Extends Playwright's base `test` so every spec gets fully-constructed page objects as parameters (`async ({ loginPage, inventoryPage }) => {...}`), with zero `new LoginPage(page)` boilerplate repeated across files. **This is the single file a new team member needs to read to understand how the whole framework wires together.**

- **Test Data Builders (`src/test-data/`)** — `users.ts` centralizes all SauceDemo credentials; `checkout-data.ts` is a fluent builder (`CheckoutDataBuilder.valid().withoutPostalCode().build()`) so negative-case data variations read like plain English instead of duplicated object literals.

- **Config-driven environment (`playwright.config.ts` + `.env`)** — `BASE_URL` comes from environment variables, never hardcoded, so pointing the suite at a staging/QA environment is a one-line `.env` change.

- **Tagging (`@smoke`, `@regression`, `@e2e`)** — every test is tagged in its title, letting CI or a local dev run subsets (`npm run test:smoke`) instead of the whole suite — critical as the suite scales past hundreds of tests.

## 3. Setup Instructions

**Prerequisites:** Node.js 18+ (LTS recommended), npm.

```bash
git clone <this-repo-url>
cd web-ui-automation
npm install
npx playwright install --with-deps   # downloads browser binaries
cp .env.example .env                  # adjust BASE_URL if needed
```

## 4. Running Tests Locally

```bash
npm test                 # run full suite, all browsers, headless
npm run test:smoke       # run only @smoke-tagged tests
npm run test:regression  # run only @regression-tagged tests
npm run test:e2e         # run only the end-to-end test
npm run test:headed      # run with a visible browser window
npm run test:debug       # run in Playwright's step-through debugger
npm run report           # open the last HTML report
npx playwright test tests/login/login.spec.ts   # run a single file
```

After any run, `npm run report` opens a full HTML report with screenshots, traces, and videos for any failures.

## 5. CI/CD Pipeline

Defined in `.github/workflows/ci.yml`:

- **Triggers:** every `push` and `pull_request` to `main`, plus manual `workflow_dispatch` (with an optional tag filter, e.g. type `@smoke` to run just smoke tests on demand).
- **Steps:** checkout → install Node + cache deps → `npm ci` → TypeScript type-check → install Playwright browsers → run tests → upload HTML report and trace/screenshot/video artifacts (always, even on failure).
- **Artifacts:** Go to the Actions run → **Artifacts** section → download `playwright-report` (open `index.html`) or `test-results` (raw traces/screenshots/videos for failed tests).
- The build **fails** if any test fails, giving a clear pass/fail signal for PRs.

## 6. Team Onboarding Guide (Day 1 checklist)

1. Clone the repo, run `npm install && npx playwright install`, run `npm run test:smoke` — you should see tests pass/fail against the live app within a few minutes.
2. Read `src/fixtures/pages.fixture.ts` first — it's the map of everything available to every test.
3. **To add a new test to an existing module:** open the relevant file under `tests/`, add a new `test(...)` block, tag it appropriately (`@smoke`/`@regression`/`@e2e`).
4. **To automate a new screen/page:**
   - Create a new class under `src/pages/`, extending `BasePage`.
   - Add locators as `private readonly` fields in the constructor, and expose actions/assertions as public methods (never expose raw locators).
   - Register it in `src/fixtures/pages.fixture.ts` (one type entry + one fixture function).
   - It's now available in every spec file as a fixture parameter.
5. **Test data:** never hardcode credentials or form values inside a spec — add/extend a factory in `src/test-data/`.
6. **Naming conventions:** page objects are `PascalCase` + `Page` suffix; spec files are `kebab-case.spec.ts`; test titles start with `Positive:` or `Negative:` and always include a tag.
7. **Branching/PRs:** feature branches off `main` (`feature/checkout-negative-cases`), PR must pass CI before merge.

## 7. Assumptions & Trade-offs

- Given the 3-day scope, cross-browser coverage runs on every CI trigger; in a larger real suite you'd likely gate Firefox/WebKit to nightly runs and keep PR checks to Chromium-only for speed.
- Visual regression testing, accessibility (axe) checks, and test sharding for parallel CI execution were scoped out but are natural next additions as the suite grows.
- Negative test for the product catalog uses the documented `problem_user` account (a known SauceDemo test account with a reproducible image-rendering defect) rather than an invented failure scenario, keeping the test meaningful and stable.
- Retries are enabled only in CI (`retries: 1`) to absorb network flake without hiding real regressions locally.

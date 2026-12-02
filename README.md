# cover-automation

[![Playwright Tests](https://github.com/mayamenzel2005/cover-automation/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/mayamenzel2005/cover-automation/actions/workflows/playwright.yml)

End-to-end UI test automation for the [Swag Labs demo shop](https://www.saucedemo.com) (sauce_demo), built with **Playwright** and **TypeScript**.

The suite covers the main journey of an online shop, from login to a completed order:

| Area | Tests | What is covered |
|---|---|---|
| Login | 6 | valid login, locked-out user, wrong credentials, required fields, slow user |
| Products | 6 | catalog content, sorting by name and price, product details, selecting several products |
| Cart | 6 | adding and removing products, cart contents, empty cart, cart kept while navigating |
| Checkout | 6 | full purchase, required fields, invalid input, order totals, cancel, empty cart |
| Logout & Navigation | 6 | logout, pages behind login, browser Back, menu, Reset App State, About link |

**30 tests in total.** 3 of them cover known bugs in the site and are marked as expected to fail (see [Known bugs](#known-bugs)).
The full test plan, with every test case and the bugs found, is in [TEST_PLAN.md](TEST_PLAN.md).

## Prerequisites

- [Node.js](https://nodejs.org) **20 or newer** (Playwright 1.65 requires it)
- npm (comes with Node.js)
- git
- *Optional, only for the Allure report:* [Java](https://adoptium.net) **8 or newer** (the Allure command-line tool runs on Java)

Check your versions:

```bash
node -v
npm -v
java -version   # only needed for the Allure report
```

## Installation and first run

Three steps: clone, install, test.

```bash
git clone https://github.com/mayamenzel2005/cover-automation.git
cd cover-automation
npm ci
npm test
```

- `npm ci` installs the exact package versions from `package-lock.json` and then **downloads Chromium** automatically (`postinstall` script).
- **No `.env` setup is needed** to run the tests: if there is no `.env`, the settings are read from `.env.example`, which holds the public demo credentials.

### Optional: your own settings (`.env`)

To change the site address or credentials, create a `.env` file. It is ignored by git and overrides `.env.example` value by value.

```bash
# macOS / Linux
cp .env.example .env
```

```powershell
# Windows (PowerShell)
Copy-Item .env.example .env
```

| Variable | Meaning |
|---|---|
| `BASE_URL` | Address of the site under test |
| `STANDARD_USER` | Normal customer |
| `LOCKED_OUT_USER` | User that is blocked from logging in |
| `PROBLEM_USER` | User with deliberately broken behavior |
| `PERFORMANCE_GLITCH_USER` | User with a slow login |
| `PASSWORD` | Password for all users |

Settings are read in this order: real environment variables (e.g. in CI) → `.env` → `.env.example`.

## Running the tests

| Command | What it does |
|---|---|
| `npm test` | Run all tests (headless) |
| `npm run test:headed` | Run all tests with a visible browser |
| `npm run test:ui` | Open Playwright UI mode: run tests one by one and watch each step |
| `npm run test:smoke` | Run only the 6 `@smoke` tests (quick health check) |
| `npm run test:regression` | Run all tests tagged `@regression` (the full suite) |
| `npm run test:allure` | Run all tests, then open the Allure report (see [Allure report](#allure-report)) |
| `npm run typecheck` | Check all TypeScript code without running tests |

Run part of the suite (extra options go after `--`):

```bash
# one file
npm test -- tests/cart.spec.ts

# one test, by ID or by part of its name
npm test -- -g "TC-CART-05"

# one file, headed
npm run test:headed -- tests/checkout.spec.ts

# step through a test in the Playwright Inspector
npm test -- tests/login.spec.ts --debug
```

Run tests through these npm scripts rather than `npx playwright test`: the scripts first clear the old Allure results, so the Allure report shows only the latest run.

**Reading the results:** the 3 known-bug tests fail on purpose. Playwright counts an expected failure as a pass, so a healthy run ends with `30 passed`, even though the list shows those 3 tests with an `x`.

## Reports

After every run, Playwright creates an HTML report. Open it with:

```bash
npm run report
```

The report shows every test with its steps, tags, duration and errors.

When a test fails, Playwright keeps evidence in `test-results/` and attaches it to the report:

| Evidence | When |
|---|---|
| Screenshot | on failure |
| Video | on failure (kept only for failed tests) |
| Trace (every step with page snapshots, network and console) | when a failed test is retried |

A failed test is retried once (`retries: 1`). To open a trace directly:

```bash
npx playwright show-trace test-results/<test-folder>/trace.zip
```

### Allure report

Besides the Playwright report, every run also saves raw results for an [Allure](https://allurereport.org) report in `allure-results/`. Building the report needs Java (see [Prerequisites](#prerequisites)).

```bash
# run all tests, then build and open the report in one step
npm run test:allure

# or: open a report for the last run (any npm test script)
npm test -- tests/cart.spec.ts
npm run allure:serve
```

| Command | What it does |
|---|---|
| `npm run test:allure` | Runs all tests, then opens the report, also when tests failed. Press `Ctrl+C` to close it. For local use, not CI |
| `npm run allure:serve` | Builds a temporary report from the last run and opens it. It does **not** run tests |
| `npm run allure:generate` | Builds the report into `allure-report/` (to keep or share) |
| `npm run allure:open` | Opens the report built by `allure:generate` |

The report shows only the latest run: each `npm test` script empties `allure-results/` first (`clean:allure`). Run history is not kept.

What the report adds to the Playwright report:

- **Severity:** each test's priority from [TEST_PLAN.md](TEST_PLAN.md) (High → critical, Medium → normal, Low → minor), with a chart and a filter. It is set next to the tags with `annotation: priority('High')` (`src/utils/priority.ts`), so the tests do not depend on Allure.
- **Categories:** failed tests grouped by cause: *Timeouts*, *Product defects* (a check failed) and *Test defects* (any other error). The rules are in the Allure reporter settings in `playwright.config.ts`.
- **Suites, tags, steps and attachments** come from the tests themselves (`test.describe`, `tag`, `test.step`, screenshots, videos and traces).

`playwright-report/`, `test-results/`, `allure-results/` and `allure-report/` are generated and ignored by git.

## Continuous integration (GitHub Actions)

The tests also run automatically on GitHub, on a fresh Linux machine, with the workflow in [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml). The badge at the top of this page shows the result of the latest run on `main`.

**When it runs:** on every push to `main` or `dev`, on every pull request to `main`, and on demand (Actions tab → *Playwright Tests* → *Run workflow*).

**What it does:** the same steps as a new user, so it also proves that clone → install → test works on a clean machine:

1. Checks out the code and sets up Node.js 20
2. `npm ci`: installs the packages and Chromium
3. Installs the Linux system libraries Chromium needs
4. `npm test`: runs all tests (GitHub sets `CI=true`, so the config uses 2 workers and fails on a leftover `test.only`)
5. Uploads the Playwright HTML report, also when tests failed, and the screenshots, videos and traces when a test failed

The Allure report is not built in CI: build it locally (see [Allure report](#allure-report)).

**Where to see the results:**

- A ✅ or ❌ next to each commit and pull request on GitHub
- The **Actions** tab: every run, with the log of each step
- **Artifacts** at the bottom of a run's page (kept for 14 days):

| Artifact | Contains | How to open it |
|---|---|---|
| `playwright-report` | Playwright HTML report | unzip, then `npx playwright show-report <folder>` |
| `test-results` | screenshots, videos and traces (only when a test failed) | unzip; traces with `npx playwright show-trace <file>` |

No secrets are needed: the workflow uses the public demo credentials from `.env.example`. Real credentials would go in the repository's GitHub *Secrets* and reach the tests as environment variables, which take priority over `.env` and `.env.example`.

## Project structure

```
cover-automation/
├── .github/workflows/  GitHub Actions workflow: runs the tests on every push and pull request
├── src/
│   ├── types/          TypeScript interfaces and types: User, Product, CustomerInfo, OrderSummary, SortOption
│   ├── data/           Test data: users (from .env) and random customers (faker), including invalid inputs
│   ├── utils/          Site-independent helpers: reading settings (env.ts), parsing prices (price.ts), test priority (priority.ts)
│   ├── pages/          Page Object Model: one class per page, with locators and actions
│   │   └── components/ Parts shared by several pages: the header (menu, cart icon) and the product-row reader
│   └── fixtures/       Custom Playwright fixtures (page objects, a logged-in user) and custom matchers
├── tests/              Test files, one per area (login, products, cart, checkout, navigation)
├── playwright.config.ts  Browser, timeouts, retries, reporters, screenshots, videos and traces
├── tsconfig.json       Strict TypeScript settings
├── .env.example        Default settings (public demo credentials)
├── TEST_PLAN.md        Scope, test cases, out of scope, known bugs, risks, summary
└── README.md
```

## How the tests are built

- **Page Object Model:** every page is a class in `src/pages/` with its locators and actions. Page objects contain no assertions; all checks are in the tests.
- **Custom fixtures:** tests ask for what they need (`loginPage`, `cartPage`, ...) instead of creating objects. The `loggedIn` fixture logs in and returns the product page; the user can be changed per file with `test.use({ user: users.problem })`.
- **Custom matchers** (`src/fixtures/matchers.ts`): project-specific assertions that wait and retry like Playwright's own, with clear failure messages:

  | Matcher | Checks | Example |
  |---|---|---|
  | `toHaveCartCount(n)` | the cart badge shows `n`; `0` means no badge | `await expect(cartPage.header).toHaveCartCount(2)` |
  | `toHaveSameProducts(list)` | two product lists hold the same products (name, price, description), in any order | `expect(await cartPage.getItems()).toHaveSameProducts(picked)` |
  | `toBeOn(pageObject)` | the browser is on that page object's page | `await expect(page).toBeOn(cartPage)` |

  A failure reads like *"Product lists differ. Missing: Sauce Labs Backpack ($29.99)"* instead of a raw diff of two arrays. Tests import `expect` from `src/fixtures/test`, which includes these matchers.
- **Stable locators:** elements are found by the site's `data-test` attributes (`getByTestId`) or by role and visible name (`getByRole`). No CSS or XPath selectors.
- **No hard-coded site data:** products, prices and sort orders are read from the page while the test runs. For example, the sort test sorts a copy of the list it read and checks the page matches. Error messages are checked with short patterns such as `/locked out/i`, so small wording changes don't break tests.
- **Random test data:** customer names and postal codes come from [faker](https://fakerjs.dev), and tests pick random products, so every run covers different combinations.
- **Soft assertions** (`expect.soft`) where one test checks several independent values (for example the order totals), so a single run reports every mismatch.
- **Data-driven steps:** required fields, invalid inputs and protected pages run as one `test.step` per case, so the report shows each case.
- **Independent tests:** every test gets a fresh browser context and its own login, so tests run in parallel and in any order.
- **Tags:** every test is tagged `@regression`; 6 core tests are also tagged `@smoke`.

## Known bugs

The site has bugs that the tests found. Each one is covered by a test marked with `test.fail`, so the suite stays green while the bug stays visible in the report. If the site gets fixed, that test starts passing and Playwright reports it as unexpected, so the marker can be removed.

| Bug | Test |
|---|---|
| BUG-01: an order can be completed with an empty cart | TC-CHK-05 |
| BUG-02: the checkout form only checks for empty fields and accepts any other value | TC-CHK-06 |
| BUG-03: after Reset App State the product buttons still say "Remove" until a reload | TC-NAV-04 |

Details and steps to reproduce are in [TEST_PLAN.md](TEST_PLAN.md#4-known-issues--findings).

## Browsers

The suite runs on **Chromium** to keep runs fast and stable. To also run Firefox and WebKit:

1. Add them to `projects` in `playwright.config.ts`:
   ```ts
   { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
   { name: 'webkit', use: { ...devices['Desktop Safari'] } },
   ```
2. Install the browsers: `npx playwright install firefox webkit`

## Technologies

| Tool | Version | Used for |
|---|---|---|
| [Playwright Test](https://playwright.dev) | 1.65 | Test runner, browser automation, assertions, HTML report |
| [TypeScript](https://www.typescriptlang.org) | 7 | All code, with `strict` type checking |
| [dotenv](https://github.com/motdotla/dotenv) | 18 | Loading settings from `.env` / `.env.example` |
| [@faker-js/faker](https://fakerjs.dev) | 9 | Random test data |
| [allure-playwright](https://allurereport.org/docs/playwright/) | 3 | Writes the raw results for the Allure report |
| [allure-commandline](https://www.npmjs.com/package/allure-commandline) | 2.46 | Builds and opens the Allure report (needs Java) |
| [GitHub Actions](https://docs.github.com/actions) | – | Runs the tests on every push and pull request |

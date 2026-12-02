# Test Plan: sauce_demo E2E

| | |
|---|---|
| **Application** | [Swag Labs demo shop](https://www.saucedemo.com) (sauce_demo) |
| **Test type** | Automated end-to-end UI tests (Playwright + TypeScript) |
| **Environment** | Public demo site, desktop Chromium |

## 1. Scope

The tests cover the main user journey of the shop, from login to a completed order, plus the error paths a real user can hit.

**Areas covered**

| Area | What is tested | Spec file |
|---|---|---|
| Login | valid login, locked-out user, wrong credentials, required fields, slow user | `tests/login.spec.ts` |
| Products | catalog content, sorting by name and price, product details, selecting products | `tests/products.spec.ts` |
| Cart | adding and removing products, cart contents, empty cart, cart kept while navigating | `tests/cart.spec.ts` |
| Checkout | full purchase, required fields, invalid input, totals, cancel, empty cart | `tests/checkout.spec.ts` |
| Logout & Navigation | logout, pages behind login, browser Back, menu, Reset App State, About link | `tests/navigation.spec.ts` |

**Test users**

| User | Used for |
|---|---|
| `standard_user` | almost all tests (the normal customer) |
| `locked_out_user` | login is blocked with an error |
| `performance_glitch_user` | login still works despite a ~5 s delay |

**Approach**
- **Functional and negative tests:** every area has the happy path and the main error paths.
- **Data-driven tests:** required fields, invalid inputs and protected pages each run as one step per case (`test.step`), so the report shows every case.
- **No hard-coded site data:** products, prices and expected sort orders are read from the page at runtime. Error messages are checked with short patterns (e.g. `/locked out/i`), not full sentences. Customer data is random (faker).
- **Known bugs** are covered by tests marked `test.fail`, so the suite stays green and the bug stays visible (see section 4).
- **Independent tests:** each test gets a fresh browser context and its own login, so tests can run in parallel and in any order.

## 2. Test cases

**Priority:** High = core flow, a failure blocks users or breaks trust (wrong totals, open pages). Medium = important function or error path. Low = edge case.
**Tags:** all tests are tagged `@regression`. Six core tests, covering every area, are also tagged `@smoke` (TC-LOGIN-01, TC-PROD-01, TC-PROD-04, TC-CART-01, TC-CHK-01, TC-NAV-01): `npm run test:smoke` checks in about a minute that the shop works at all.

### Login

| Test ID | Description | Steps | Expected result | Priority |
|---|---|---|---|---|
| TC-LOGIN-01 | Standard user can log in | Open login page, enter valid standard user, Login | Product list opens, no error | High |
| TC-LOGIN-02 | Locked-out user is blocked; error can be closed | Log in as `locked_out_user`, then click ✖ on the error | Error mentions "locked out", user stays out; ✖ closes the error | Medium |
| TC-LOGIN-03 | Wrong password shows an error | Valid username, random password, Login | Error "do not match", user stays out | Medium |
| TC-LOGIN-04 | Username is required | Empty username, valid password, Login | Error "Username is required", user stays out | Medium |
| TC-LOGIN-05 | Password is required | Valid username, empty password, Login | Error "Password is required", user stays out | Medium |
| TC-LOGIN-06 | Slow user can still log in | Log in as `performance_glitch_user` | Product list opens (allowed up to 15 s) | Low |

### Products

| Test ID | Description | Steps | Expected result | Priority |
|---|---|---|---|---|
| TC-PROD-01 | Catalog shows every product completely | Log in, read all product cards | At least one product; each has a name, description, price > 0 and an image | High |
| TC-PROD-02 | Sort by name | Sort Z→A, then A→Z | Names in the order of a sorted copy of the page's own list | Medium |
| TC-PROD-03 | Sort by price | Sort low→high, then high→low | Prices in the order of a sorted copy of the page's own list | Medium |
| TC-PROD-04 | Product details match the product | Open a random product, then "Back to products" | Details page shows the same name, price and description as the card; Back returns to the list | High |
| TC-PROD-05 | Add and remove on the details page | Open a random product, Add to cart, then Remove | Button switches Add ↔ Remove; badge shows 1, then disappears | Medium |
| TC-PROD-06 | Several products can be selected at once | Add 2 or more random products from the list | Badge shows the count; picked cards show "Remove", others "Add to cart" | Medium |

### Cart

| Test ID | Description | Steps | Expected result | Priority |
|---|---|---|---|---|
| TC-CART-01 | Added product appears in the cart | Add a random product, open the cart | cart holds exactly that product with its price | High |
| TC-CART-02 | Cart shows exactly the selected products | Add 2 or more random products, open the cart | Cart holds exactly those products and prices | Medium |
| TC-CART-03 | Removing one product keeps the others | Add several, open the cart, remove a random one | Removed product gone, others stay, badge decreases | Medium |
| TC-CART-04 | Removing from the product list empties the cart | Add a product, then Remove it from the list, open the cart | Badge disappears; cart is empty | Medium |
| TC-CART-05 | Cart keeps its contents while navigating | Add one product from the list and one from its details page, open the cart, Continue Shopping, open the cart again | Both products stay in the cart throughout | Medium |
| TC-CART-06 | Empty cart | Open the cart without adding anything, Continue Shopping | Cart page with no items and no badge; Continue Shopping returns to the products | Low |

### Checkout

| Test ID | Description | Steps | Expected result | Priority |
|---|---|---|---|---|
| TC-CHK-01 | Complete a purchase | Add 2 random products, Checkout, fill valid random customer, Continue, Finish | Overview lists exactly those products; confirmation says "Thank you"; cart badge cleared | High |
| TC-CHK-02 | Every customer field is required | For each field: leave it empty, fill the others, Continue | Error names the missing field; user stays on the form | Medium |
| TC-CHK-03 | Order totals add up | Add random products, go to the overview | Subtotal = sum of item prices; tax > 0; total = subtotal + tax | High |
| TC-CHK-04 | Cancelling keeps the cart | Cancel on "Your Information"; then go again to the overview and Cancel | First cancel returns to the cart, second to the products; cart unchanged | Medium |
| TC-CHK-05 | No checkout with an empty cart (**BUG-01**) | Open the empty cart, click Checkout | User stays on the cart | Medium |
| TC-CHK-06 | Invalid customer details are rejected (**BUG-02**) | For each field, one invalid value at a time (spaces only, digits, symbols, letters or too long a postal code), Continue | An error is shown for every invalid value | Medium |

### Logout & Navigation

| Test ID | Description | Steps | Expected result | Priority |
|---|---|---|---|---|
| TC-NAV-01 | Log out from the menu | Open the menu, Logout | Login page with an empty username; menu gone | High |
| TC-NAV-02 | Pages behind login cannot be opened directly | Without logging in, open each shop page by URL (products, details, cart, the 3 checkout pages) | Login page shown with an error naming the page | High |
| TC-NAV-03 | Back after logout does not reopen the shop | Log out, press the browser Back button | Login page still shown; no products | Medium |
| TC-NAV-04 | Reset App State (**BUG-03**) | Add 2 products, open the menu, Reset App State | Badge disappears and the product buttons say "Add to cart" again | Low |
| TC-NAV-05 | Menu and cart icon navigation | Cart icon; menu "All Items"; open and close the menu | Cart opens; products open; menu links hide when closed | Medium |
| TC-NAV-06 | "About" link | Open the menu | "About" points to the Sauce Labs website | Low |

## 3. Out of scope

### Areas not covered

| Not covered |
|---|
| Firefox and WebKit |
| Mobile and tablet layouts |
| Performance and load testing |
| Security testing |
| Accessibility |
| Visual comparison |
| "Dynamic Catalog" menu (lazy load, spinner, slider) |
| `problem_user`, `error_user`, `visual_user` scenarios |

### Untested scenarios

Scenarios inside the tested areas that are not automated yet, mainly because of the limit of 6 tests per area. The expected result describes what a real shop should do; it was not verified on the site. Priority is the suggested order for automating them next.

| ID | Area | Scenario | Expected result | Priority |
|---|---|---|---|---|
| OOS-01 | Login | Log in by pressing Enter in the password field instead of clicking Login | Product list opens | Medium |
| OOS-02 | Login | Username in a different case (`STANDARD_USER`) | Login is rejected; usernames are case-sensitive | Medium |
| OOS-03 | Login | Valid username with a space before or after it | Either the space is trimmed and login works, or a clear error is shown | Low |
| OOS-04 | Login | Reload the page while logged in | User stays logged in on the same page | Medium |
| OOS-05 | Login | Log out in one browser tab, then keep shopping in a second tab | Second tab is sent to the login page on the next action | Medium |
| OOS-06 | Products | Open a product by clicking its image instead of its name | Same details page as clicking the name | Low |
| OOS-07 | Cart | Reload the page or close and reopen the browser with items in the cart | Cart contents are kept | Medium |
| OOS-08 | Cart | Edit the stored cart in the browser (unknown product id) | Shop ignores the unknown item and does not crash | Low |
| OOS-09 | Checkout | International names: accents, apostrophes, hyphens (`José`, `O'Brien`, `Ñúñez-Li`) | Accepted; order completes | High |
| OOS-10 | Checkout | Press the browser Back button on the confirmation page | The order cannot be submitted again; cart stays empty | Medium |
| OOS-11 | Checkout | Double-click "Finish" | Only one order is placed | Medium |
| OOS-12 | Navigation | Browser Back and Forward between products, details and cart | Each page shows the right content; cart unchanged | Medium |

## 4. Known issues / findings

Bugs covered by the automated tests,
Each one has a test marked as expected to fail, so the suite stays green and the bug stays visible:

```ts
test.fail(true, 'BUG-01: an order can be completed with an empty cart');
```

If the site is fixed, that test starts passing and Playwright reports it as unexpected, so we know to remove the marker.

| ID | Area | Description | Steps to reproduce | Severity | Test |
|---|---|---|---|---|---|
| BUG-01 | Checkout | An order can be completed with an **empty cart** (total $0.00) | Log in, open the cart with no items, Checkout, fill the form, Continue, Finish → "Thank you" page | Medium | TC-CHK-05 |
| BUG-02 | Checkout | The "Your Information" form only checks for empty fields; any other value is accepted and the order completes: only spaces, only digits or symbols in names, letters, symbols or too many digits in the postal code | Add a product, Checkout, enter `   ` (3 spaces) in every field, Continue, Finish → "Thank you" page | Medium | TC-CHK-06 |
| BUG-03 | Navigation | "Reset App State" empties the cart but product buttons still say "Remove" until the page is reloaded | Add 2 products, open the menu, Reset App State → badge gone, buttons still "Remove" | Low | TC-NAV-04 |

## 5. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| **Public third-party site** | The site can change, be slow or be down; tests fail without a code change | Few assumptions about content (data read from the page); retries: 1; screenshot, video and trace kept on failure to tell site problems from test problems |
| **Loose error-text checks** | A completely reworded message could still need an update; a wrong message with the same key words would pass | Each check looks for the words that identify the error (e.g. which field is missing) |
| **Random test data** (faker, random products) | A failure may depend on the data of that run | The values used are visible in the report steps and trace; every run covers different combinations |
| **Timing** | Slow user and parallel runs can push tests close to time limits | Web-first assertions that wait automatically; longer timeout only where the delay is expected (TC-LOGIN-06); page objects wait for their page before reading it |
| **Known-bug tests** (`test.fail`) | A partial fix (e.g. some fields validated) still shows as an expected failure | Steps in the report show which cases now pass; a full fix turns the test red so it gets reviewed |
| **Chromium only** | Browser-specific bugs in Firefox or Safari would be missed | The suite runs on all three by enabling them in the config |

## 6. Summary

- **30 automated tests** across 5 areas (6 per area), each run in a fresh, isolated browser context.
- **Latest results:** 27 passed, 3 failed as expected on known bugs (TC-CHK-05, TC-CHK-06, TC-NAV-04). 
- The core journey works for a normal customer: login, browsing, sorting, cart and a complete purchase all pass, including error handling for login and empty required fields.

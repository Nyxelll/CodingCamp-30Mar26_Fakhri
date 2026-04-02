# Implementation Plan: Personal Finance Tracker

## Overview

Build a single-page expense tracker in three files (`index.html`, `css/styles.css`, `js/app.js`) using vanilla HTML, CSS, and JavaScript. Chart.js is loaded via CDN. Theme preference persists to `localStorage`; all transaction data is session-only.

## Tasks

- [x] 1. Scaffold HTML structure and link assets
  - Create `index.html` with semantic markup: `#balance-display`, `#theme-toggle`, `#limit-form`, `#transaction-form`, `#sort-controls`, `#transaction-list`, `#chart-container`
  - Add `<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>` and `<script src="js/app.js" defer></script>`
  - Add `<link rel="stylesheet" href="css/styles.css">`
  - Create empty `css/styles.css` and `js/app.js` placeholder files
  - _Requirements: 1.1, 2.1, 3.1, 4.1, 5.1, 6.1, 7.1_

- [x] 2. Implement core state and render skeleton
  - [x] 2.1 Define `AppState` object and `render()` stub in `js/app.js`
    - Declare `AppState` with `transactions`, `spendingLimit`, `sort`, `theme`, `nextId`
    - Write `render()` that calls `renderBalance()`, `renderTransactionList()`, `renderChart()` stubs
    - Write `initApp()` that reads theme from `localStorage`, applies it, wires event listeners, calls `render()`
    - _Requirements: 3.1, 7.4, 7.5_

- [ ] 3. Implement Input Form and transaction addition
  - [x] 3.1 Implement `addTransaction`, `showError`, `clearErrors`, and form submit handler
    - Validate name non-empty, amount numeric and positive, category valid; call `showError` on failure
    - On success push `{ id: AppState.nextId++, name, amount, category }` to `AppState.transactions` and call `render()`
    - Clear form fields after successful add
    - _Requirements: 1.2, 1.3, 1.4_

  - [ ]* 3.2 Write property test for valid transaction addition (Property 1)
    - **Property 1: Valid transaction addition**
    - **Validates: Requirements 1.2, 2.1, 2.2**

  - [ ]* 3.3 Write property test for invalid input rejection (Property 2)
    - **Property 2: Invalid input rejection**
    - **Validates: Requirements 1.3, 1.4**

- [ ] 4. Implement Transaction List rendering and delete
  - [x] 4.1 Implement `renderTransactionList` and `deleteTransaction`
    - Rebuild `#transaction-list` from `getSortedTransactions()` on every render
    - Each `<li>` shows name, amount, category, and a delete button with `data-id`
    - `deleteTransaction(id)` filters `AppState.transactions` by id and calls `render()`
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [ ]* 4.2 Write property test for delete removes transaction (Property 3)
    - **Property 3: Delete removes transaction**
    - **Validates: Requirements 2.4**

- [ ] 5. Implement Total Balance display
  - [x] 5.1 Implement `renderBalance`
    - Sum all `AppState.transactions` amounts and update `#balance-display` text
    - Format as currency (e.g. `$0.00`)
    - _Requirements: 3.1, 3.2, 3.3_

  - [ ]* 5.2 Write property test for balance equals sum of amounts (Property 4)
    - **Property 4: Balance equals sum of amounts**
    - **Validates: Requirements 3.1, 3.2, 3.3**

- [ ] 6. Implement Visual Chart
  - [x] 6.1 Implement `getCategoryTotals` and `renderChart`
    - `getCategoryTotals()` groups transactions by category, sums amounts, omits zero-total categories
    - `renderChart()` creates or updates a Chart.js pie chart on `#chart-container canvas` using category totals
    - Wrap Chart.js calls in try/catch; show fallback message in `#chart-container` if Chart.js is unavailable
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ]* 6.2 Write property test for chart data reflects category totals (Property 5)
    - **Property 5: Chart data reflects category totals**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4**

- [x] 7. Checkpoint — verify form, list, balance, and chart work end-to-end
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Implement Sort Transactions
  - [x] 8.1 Implement `getSortedTransactions`, `setSortOrder`, and sort controls handler
    - `getSortedTransactions()` returns a copy of `AppState.transactions` sorted by `AppState.sort.field` and `direction`; returns insertion order when `field` is `null`
    - Sort by `amount` numerically; sort by `category` alphabetically
    - Wire `#sort-controls` select and direction toggle to call `setSortOrder` then `render()`
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 8.2 Write property test for sort order correctness (Property 6)
    - **Property 6: Sort order correctness**
    - **Validates: Requirements 5.2, 5.3, 5.4**

- [ ] 9. Implement Spending Limit Highlights
  - [x] 9.1 Implement `setSpendingLimit`, `clearSpendingLimit`, and highlight logic in `renderTransactionList` / `renderChart`
    - Validate limit is numeric and positive; call `showError` on failure
    - In `renderTransactionList`, apply `.highlight-transaction` class to each `<li>` where `amount > AppState.spendingLimit`
    - In `renderChart`, flag categories whose total `> AppState.spendingLimit` (e.g. add `.highlight-category` to legend labels or use a distinct dataset color)
    - Wire set and clear buttons in `#limit-form`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

  - [-] 9.2 Write property test for spending limit highlight correctness (Property 7)
    - **Property 7: Spending limit highlight correctness**
    - **Validates: Requirements 6.3, 6.4, 6.5**

  - [ ] 9.3 Write property test for clearing limit removes all highlights (Property 8)
    - **Property 8: Clearing limit removes all highlights**
    - **Validates: Requirements 6.6**

- [ ] 10. Implement Dark/Light Mode Toggle
  - [x] 10.1 Implement `toggleTheme` and theme initialisation in `initApp`
    - `toggleTheme()` flips `AppState.theme` between `'light'` and `'dark'`, toggles `body.dark` class, writes value to `localStorage` (wrapped in try/catch)
    - `initApp()` reads `localStorage` theme on load and applies `body.dark` if stored value is `'dark'`; defaults to light if absent or `localStorage` unavailable
    - Wire `#theme-toggle` button to `toggleTheme()`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

  - [ ]* 10.2 Write property test for theme persistence round-trip (Property 9)
    - **Property 9: Theme persistence round-trip**
    - **Validates: Requirements 7.3, 7.4**

  - [ ]* 10.3 Write property test for theme toggle applies correct class (Property 10)
    - **Property 10: Theme toggle applies correct class**
    - **Validates: Requirements 7.2**

- [x] 11. Implement CSS — light and dark themes, highlight styles
  - Write CSS custom properties on `:root` for light theme colours (background, text, accent)
  - Add `body.dark` overrides for dark theme
  - Style `.highlight-transaction` (red/orange border on transaction rows)
  - Style `.highlight-category` (visual indicator for over-limit chart legend labels)
  - Add responsive layout, form, list, and chart container styles
  - _Requirements: 6.3, 6.4, 7.2_

- [ ] 12. Final checkpoint — full integration
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties (Properties 1–10 from the design document)
- No build tools or test setup is required per NFR-1; property tests are optional sub-tasks

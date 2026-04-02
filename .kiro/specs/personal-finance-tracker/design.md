# Design Document: Personal Finance Tracker

## Overview

A single-page web application built with vanilla HTML, CSS, and JavaScript that lets users log expense transactions, review them in a sortable list, track a running balance, and visualize category spending via a Chart.js pie chart. Theme preference (dark/light) is persisted to `localStorage`; all transaction data is session-only.

The app is entirely client-side with no build step, no framework, and no backend. It consists of exactly three files:

```
index.html
css/styles.css
js/app.js
```

Chart.js is loaded from a CDN.

---

## Architecture

The app follows a simple **state → render** pattern:

1. All mutable state lives in a single `AppState` object in `app.js`.
2. Every user action mutates `AppState` and then calls a top-level `render()` function.
3. `render()` is idempotent — it rebuilds the transaction list, recalculates the balance, and redraws the chart from the current state on every call.
4. Theme preference is the only value written to `localStorage`; it is read once on page load.

```mermaid
flowchart TD
    UserAction["User Action\n(add / delete / sort / limit / theme)"]
    Validate["Validate Input"]
    MutateState["Mutate AppState"]
    Render["render()"]
    DOM["DOM Update"]
    Chart["Chart.js Update"]
    LS["localStorage\n(theme only)"]

    UserAction --> Validate
    Validate -->|valid| MutateState
    Validate -->|invalid| ShowError["Show Validation Error"]
    MutateState --> Render
    Render --> DOM
    Render --> Chart
    MutateState -->|theme change| LS
```

---

## Components and Interfaces

### HTML Structure (`index.html`)

```
<body>
  #balance-display          — total balance readout
  #theme-toggle             — dark/light toggle button
  #limit-form               — spending limit input + set/clear buttons
  #transaction-form         — name / amount / category inputs + submit
  #sort-controls            — sort-by select + direction toggle
  #transaction-list         — scrollable <ul> of transaction items
  #chart-container          — <canvas> for Chart.js pie chart
</body>
```

### JavaScript Modules (single file `js/app.js`)

| Function | Responsibility |
|---|---|
| `initApp()` | Entry point — loads theme, wires all event listeners, calls `render()` |
| `addTransaction(name, amount, category)` | Validates and pushes to `AppState.transactions` |
| `deleteTransaction(id)` | Removes transaction by id from `AppState.transactions` |
| `setSpendingLimit(value)` | Validates and sets `AppState.spendingLimit` |
| `clearSpendingLimit()` | Nulls `AppState.spendingLimit` |
| `setSortOrder(field, direction)` | Updates `AppState.sort` |
| `toggleTheme()` | Flips `AppState.theme`, persists to `localStorage` |
| `getSortedTransactions()` | Returns a sorted copy of `AppState.transactions` |
| `getCategoryTotals()` | Returns `{ Food: n, Transport: n, Fun: n }` (omits zero-value categories) |
| `render()` | Orchestrates all DOM updates and chart redraw |
| `renderBalance()` | Updates `#balance-display` |
| `renderTransactionList()` | Rebuilds `#transaction-list` with highlight logic |
| `renderChart()` | Creates or updates the Chart.js pie chart |
| `showError(fieldId, message)` | Displays inline validation error |
| `clearErrors()` | Removes all validation error messages |

### CSS (`css/styles.css`)

- CSS custom properties on `:root` for light theme colours.
- `body.dark` overrides those custom properties for dark theme.
- `.highlight-transaction` — red/orange border applied to over-limit transaction rows.
- `.highlight-category` — visual indicator applied to chart legend labels for over-limit categories.

---

## Data Models

### AppState

```js
const AppState = {
  transactions: [],      // Transaction[]
  spendingLimit: null,   // number | null
  sort: {
    field: null,         // 'amount' | 'category' | null
    direction: 'asc'     // 'asc' | 'desc'
  },
  theme: 'light',        // 'light' | 'dark'
  nextId: 1              // auto-increment id counter
};
```

### Transaction

```js
{
  id: number,        // unique, auto-incremented
  name: string,      // non-empty item name
  amount: number,    // positive number
  category: string   // 'Food' | 'Transport' | 'Fun'
}
```

### Sort State

```js
{
  field: 'amount' | 'category' | null,
  direction: 'asc' | 'desc'
}
```

When `field` is `null`, transactions are displayed in insertion order.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid transaction addition

*For any* valid (non-empty name, positive numeric amount, valid category) triple, calling `addTransaction` should increase `AppState.transactions.length` by exactly 1 and the new transaction object should be present in the array with the correct field values.

**Validates: Requirements 1.2, 2.1, 2.2**

---

### Property 2: Invalid input rejection

*For any* submission where at least one field is empty, or where the amount is non-numeric, zero, or negative, the transaction should be rejected and `AppState.transactions` should remain unchanged.

**Validates: Requirements 1.3, 1.4**

---

### Property 3: Delete removes transaction

*For any* non-empty transaction list, deleting a transaction by its id should result in that id no longer being present in `AppState.transactions`, and the list length should decrease by exactly 1.

**Validates: Requirements 2.4**

---

### Property 4: Balance equals sum of amounts

*For any* set of transactions in `AppState.transactions`, the value computed by `renderBalance()` (or the balance calculation function) should equal the arithmetic sum of all transaction amounts. This holds after any add or delete operation.

**Validates: Requirements 3.1, 3.2, 3.3**

---

### Property 5: Chart data reflects category totals

*For any* set of transactions, `getCategoryTotals()` should return an object where each key is a category present in the transactions, its value equals the sum of amounts for that category, and categories with zero total are omitted entirely.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

---

### Property 6: Sort order correctness

*For any* transaction list and any sort configuration (field: `amount` | `category`, direction: `asc` | `desc`), `getSortedTransactions()` should return a list where every adjacent pair of elements satisfies the comparator for the chosen field and direction, and the returned list contains exactly the same elements as the input.

**Validates: Requirements 5.2, 5.3, 5.4**

---

### Property 7: Spending limit highlight correctness

*For any* transaction list and any positive numeric spending limit, after `render()` is called:
- every transaction row whose `amount > spendingLimit` should have the highlight class applied,
- every transaction row whose `amount <= spendingLimit` should not have the highlight class,
- every category whose total spending `> spendingLimit` should be flagged in the chart data,
- every category whose total spending `<= spendingLimit` should not be flagged.

**Validates: Requirements 6.3, 6.4, 6.5**

---

### Property 8: Clearing limit removes all highlights

*For any* state where a spending limit was previously set, calling `clearSpendingLimit()` followed by `render()` should result in no transaction rows having the highlight class and no categories being flagged in the chart data.

**Validates: Requirements 6.6**

---

### Property 9: Theme persistence round-trip

*For any* theme value (`'light'` or `'dark'`), calling `toggleTheme()` to reach that theme should write the value to `localStorage`, and a subsequent call to `initApp()` (simulating a page reload) should read that value and apply the matching class to `document.body`.

**Validates: Requirements 7.3, 7.4**

---

### Property 10: Theme toggle applies correct class

*For any* current theme state, calling `toggleTheme()` should flip the theme to the opposite value and apply exactly the correct CSS class to `document.body` (`body.dark` for dark mode, no dark class for light mode).

**Validates: Requirements 7.2**

---

## Error Handling

| Scenario | Handling |
|---|---|
| Empty name field on form submit | Inline error message below the field; submission blocked |
| Empty or missing amount on form submit | Inline error message; submission blocked |
| Non-numeric or zero amount | Inline error message; submission blocked |
| Non-numeric or zero spending limit | Inline error message; limit unchanged |
| `localStorage` unavailable (private browsing) | Theme defaults to light; no crash — wrapped in try/catch |
| Chart.js not loaded (CDN failure) | Chart container shows a fallback message; rest of app functions normally |
| Delete called with unknown id | No-op; state unchanged |

All validation errors are cleared on the next successful submission or on input focus.

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:

- **Unit tests** cover specific examples, integration points, and edge cases.
- **Property-based tests** verify universal correctness across randomly generated inputs.

### Unit Tests

Focus areas:
- Form renders with correct fields (example test for Requirements 1.1, 5.1, 6.1, 7.1)
- Submitting a known transaction produces the expected DOM output
- Deleting the only transaction leaves an empty list
- Balance displays `$0.00` when no transactions exist (edge case)
- Chart omits a category when its total is zero (edge case for Requirement 4.4)
- Default theme is `light` when `localStorage` is empty (edge case for Requirement 7.5)
- Spending limit validation rejects `0`, `-5`, and `"abc"` (edge cases for Requirement 6.2)

### Property-Based Tests

Library: **fast-check** (JavaScript, browser-compatible via CDN or npm).

Each property test runs a minimum of **100 iterations**.

Each test is tagged with a comment in the format:
`// Feature: personal-finance-tracker, Property N: <property_text>`

| Property | Test Description |
|---|---|
| P1 | Generate random valid (name, amount, category) — assert list grows by 1 and contains the new item |
| P2 | Generate random invalid inputs (empty fields, bad amounts) — assert list is unchanged |
| P3 | Generate random list + random index to delete — assert id absent and length decreases by 1 |
| P4 | Generate random transaction arrays — assert balance equals `amounts.reduce((s,t) => s+t.amount, 0)` |
| P5 | Generate random transaction arrays — assert `getCategoryTotals()` matches manual grouping, zero categories absent |
| P6 | Generate random transaction arrays + random sort config — assert sorted output is ordered and contains same elements |
| P7 | Generate random transactions + random positive limit — assert highlight class presence matches `amount > limit` for each row and category |
| P8 | Generate random transactions + random limit, then clear — assert no highlight classes remain |
| P9 | Generate random theme value — assert `localStorage` contains it after toggle, and `initApp()` applies matching class |
| P10 | Generate random starting theme — assert `toggleTheme()` flips to opposite and applies correct body class |

### Test File Location

```
tests/
  unit/
    app.unit.test.js
  property/
    app.property.test.js
```

Tests can be run with any test runner that supports ES modules in a browser-like environment (e.g., Vitest with jsdom, or Jest with jsdom).

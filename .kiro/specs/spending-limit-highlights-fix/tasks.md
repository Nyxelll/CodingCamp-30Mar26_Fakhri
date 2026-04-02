# Spending Limit Highlights Fix — Tasks

## Task List

- [ ] 1. Write exploratory tests to confirm the root cause on unfixed code
  - [ ] 1.1 Set up test file and mock Chart.js `generateLabels` environment
  - [ ] 1.2 Write test: over-limit category → assert `item.color === '#ff6b35'` (expected to FAIL on unfixed code, confirming bug)
  - [ ] 1.3 Write test: mixed categories (one over, one under) → assert only over-limit item has `item.color` set (expected to FAIL on unfixed code)
  - [ ] 1.4 Write test: boundary — category total exactly equal to limit → assert NOT highlighted (may pass on unfixed code)
  - [ ] 1.5 Run exploratory tests against unfixed code and document observed failures to confirm `item.fontColor` is set instead of `item.color`

- [ ] 2. Apply the fix
  - [ ] 2.1 In `js/app.js`, inside `renderChart` → `generateLabels` callback, replace `item.fontColor = overLimitColor` with `item.color = overLimitColor`

- [ ] 3. Write fix-checking tests (Property 1)
  - [ ] 3.1 Write property-based test: for any `(spendingLimit, categoryTotal)` where `categoryTotal > spendingLimit`, assert `item.color === '#ff6b35'` after fix
  - [ ] 3.2 Write unit test: single over-limit category → `item.color` equals `overLimitColor`
  - [ ] 3.3 Write unit test: multiple over-limit categories → all have `item.color` set to `overLimitColor`
  - [ ] 3.4 Run fix-checking tests against fixed code and confirm they pass

- [ ] 4. Write preservation-checking tests (Property 2)
  - [ ] 4.1 Write property-based test: for any `(spendingLimit, categoryTotal)` where `categoryTotal <= spendingLimit` or `spendingLimit === null`, assert `item.color` is not overridden
  - [ ] 4.2 Write unit test: no spending limit set → no legend item has `item.color` modified
  - [ ] 4.3 Write unit test: all categories under limit → no legend item has `item.color` set to `overLimitColor`
  - [ ] 4.4 Write unit test: spending limit cleared → legend items revert to default (no `item.color` override)
  - [ ] 4.5 Write unit test: empty transactions → no legend items generated, no error thrown
  - [ ] 4.6 Run preservation tests and confirm they pass

- [ ] 5. Verify no regressions
  - [ ] 5.1 Confirm transaction list `.highlight-transaction` tests still pass (existing behavior unchanged)
  - [ ] 5.2 Confirm `item.fontColor` is no longer set anywhere in `generateLabels` (deprecated property removed)
  - [ ] 5.3 Run full test suite and confirm all tests pass

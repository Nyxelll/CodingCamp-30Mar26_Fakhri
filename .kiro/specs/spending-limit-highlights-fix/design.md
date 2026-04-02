# Spending Limit Highlights Fix — Bugfix Design

## Overview

The `renderChart` function in `js/app.js` uses `item.fontColor` inside the `generateLabels` callback to color over-limit chart legend labels. This property was removed in Chart.js 3+; the correct property is `item.color`. As a result, over-limit categories are never visually distinguished in the chart legend. Additionally, the `.highlight-category` CSS class defined in `styles.css` is never applied to any DOM element because Chart.js renders its legend on a `<canvas>`, not as styled HTML — so that class has no effect and is dead code.

The fix is a one-line change: replace `item.fontColor` with `item.color` in the `generateLabels` callback.

## Glossary

- **Bug_Condition (C)**: A spending limit is set AND a category's total spending exceeds that limit — triggering the broken `item.fontColor` assignment that has no effect in Chart.js 3+
- **Property (P)**: When the bug condition holds, the legend item's `color` property SHALL equal `overLimitColor` (`#ff6b35`)
- **Preservation**: All behaviors unrelated to the bug condition — transaction list highlights, non-over-limit legend labels, no-limit rendering — must remain unchanged
- **generateLabels**: The Chart.js legend callback in `js/app.js` (`renderChart`) that builds legend item objects; `item.color` controls label text color in Chart.js 3+
- **overLimitColor**: The constant `'#ff6b35'` used to signal over-limit status visually
- **item.fontColor**: Deprecated Chart.js 2.x property — has no effect in Chart.js 3+
- **item.color**: The correct Chart.js 3+ property for legend label text color

## Bug Details

### Bug Condition

The bug manifests when a spending limit is active and at least one category's total exceeds that limit. Inside `generateLabels`, the code sets `item.fontColor = overLimitColor` — a property that Chart.js 3+ ignores — instead of `item.color = overLimitColor`, which is the property Chart.js 3+ reads to color legend label text.

**Formal Specification:**
```
FUNCTION isBugCondition(input)
  INPUT: input = { spendingLimit: number | null, categoryTotal: number, legendItem: object }
  OUTPUT: boolean

  RETURN input.spendingLimit IS NOT NULL
         AND input.categoryTotal > input.spendingLimit
         AND input.legendItem.color IS NOT SET to overLimitColor
         AND input.legendItem.fontColor IS SET to overLimitColor  // the broken assignment
END FUNCTION
```

### Examples

- Spending limit = $50, Food total = $75 → `item.fontColor` set to `#ff6b35` (no visual effect); legend label appears in default color — **BUG**
- Spending limit = $50, Food total = $75 → `item.color` set to `#ff6b35` → legend label appears orange — **EXPECTED**
- Spending limit = $50, Transport total = $30 → no color override; legend label appears in default color — **CORRECT (preserved)**
- No spending limit set → no color override on any legend item — **CORRECT (preserved)**

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- Transaction list `.highlight-transaction` highlighting must continue to work exactly as before
- Chart legend labels for categories whose total does NOT exceed the limit must continue to render in their default color
- When no spending limit is set, all legend labels must render in their default color
- Chart pie slice border colors and widths (already using `borderColor`/`borderWidth`) must remain unchanged
- The ⚠ warning suffix on over-limit display labels must remain unchanged

**Scope:**
All inputs where the bug condition does NOT hold — no spending limit set, or category total ≤ limit — must be completely unaffected by this fix. This includes:
- Mouse interactions with the chart
- Transaction add/delete flows
- Sort and theme toggle behavior

## Hypothesized Root Cause

1. **Deprecated API Usage**: `item.fontColor` was the Chart.js 2.x property for legend label text color. Chart.js 3+ renamed it to `item.color`. The code was written against the old API and never updated.

2. **Dead CSS Class**: `.highlight-category` in `styles.css` was presumably intended for HTML legend elements, but Chart.js renders its legend on `<canvas>` — CSS classes cannot be applied to canvas-drawn text. The class is unreachable and has no effect.

3. **No Runtime Error**: Because assigning to `item.fontColor` is not an error (it just sets an ignored property), the bug is silent — no exception is thrown, making it easy to miss.

## Correctness Properties

Property 1: Bug Condition — Over-Limit Legend Label Color

_For any_ chart render where the bug condition holds (spending limit is set AND a category's total exceeds the limit), the fixed `generateLabels` callback SHALL set `item.color` to `overLimitColor` (`#ff6b35`) for that legend item, making the label visually distinct.

**Validates: Requirements 2.2, 2.3**

Property 2: Preservation — Non-Over-Limit Legend Label Color

_For any_ chart render where the bug condition does NOT hold (no spending limit set, OR category total ≤ limit), the fixed `generateLabels` callback SHALL NOT modify `item.color` for those legend items, preserving their default appearance identical to the original function's output.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**

## Fix Implementation

### Changes Required

**File**: `js/app.js`

**Function**: `renderChart` → `options.plugins.legend.labels.generateLabels`

**Specific Changes**:

1. **Replace deprecated property**: Change `item.fontColor = overLimitColor` to `item.color = overLimitColor`
   - This is the only code change needed
   - Line is inside the `generateLabels` callback, in the `forEach` loop over legend items

2. **No CSS change needed**: The `.highlight-category` class in `styles.css` is dead code (canvas-rendered legend cannot receive CSS classes). It can be left as-is or removed as a cleanup — it has no functional impact either way. The fix does NOT require applying this class.

**Before:**
```js
item.fontColor = overLimitColor;
```

**After:**
```js
item.color = overLimitColor;
```

## Testing Strategy

### Validation Approach

Two-phase approach: first run exploratory tests against the unfixed code to confirm the root cause, then verify the fix satisfies Property 1 and Property 2.

### Exploratory Bug Condition Checking

**Goal**: Surface counterexamples demonstrating the bug on unfixed code. Confirm that `item.fontColor` is set but `item.color` is not, and that the legend item color is therefore not `overLimitColor`.

**Test Plan**: Call `generateLabels` with a mocked Chart.js chart object where a category total exceeds the spending limit. Assert that the returned legend item's `color` equals `overLimitColor`. This will FAIL on unfixed code, confirming the root cause.

**Test Cases**:
1. **Over-limit single category**: Set limit = 50, Food total = 75 → assert `legendItem.color === '#ff6b35'` (fails on unfixed code — `fontColor` is set instead)
2. **Over-limit multiple categories**: Set limit = 20, Food = 30, Transport = 25 → assert both legend items have `color === '#ff6b35'` (fails on unfixed code)
3. **Mixed categories**: Set limit = 50, Food = 75 (over), Transport = 30 (under) → assert Food item has `color === '#ff6b35'`, Transport item does not (fails on unfixed code for Food item)
4. **Boundary — exactly at limit**: Set limit = 50, Food = 50 → assert Food item does NOT have `color === '#ff6b35'` (may pass on unfixed code since condition is `>`, not `>=`)

**Expected Counterexamples**:
- `legendItem.color` is `undefined` or default, not `'#ff6b35'`
- `legendItem.fontColor` is `'#ff6b35'` (confirming the wrong property is being set)

### Fix Checking

**Goal**: Verify that for all inputs where the bug condition holds, the fixed function sets `item.color` correctly.

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  legendItems := generateLabels_fixed(mockChart(input))
  overLimitItem := legendItems[indexOf(input.category)]
  ASSERT overLimitItem.color === overLimitColor
END FOR
```

### Preservation Checking

**Goal**: Verify that for all inputs where the bug condition does NOT hold, the fixed `generateLabels` produces the same legend items as the original.

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT generateLabels_original(mockChart(input)) = generateLabels_fixed(mockChart(input))
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because:
- It generates many random spending limits and category totals automatically
- It catches edge cases (zero totals, null limit, limit exactly equal to total)
- It provides strong guarantees that non-buggy inputs are unaffected

**Test Cases**:
1. **No limit set**: Verify legend items have no `color` override after fix
2. **All categories under limit**: Verify no legend item has `color` set to `overLimitColor`
3. **Limit cleared after being set**: Verify legend items revert to default color
4. **Empty transactions**: Verify no legend items are generated and no error is thrown

### Unit Tests

- Test `generateLabels` returns `item.color = overLimitColor` for over-limit categories
- Test `generateLabels` does not set `item.color` for under-limit categories
- Test `generateLabels` does not set `item.color` when no spending limit is active
- Test boundary: category total exactly equal to limit is NOT highlighted

### Property-Based Tests

- Generate random `(spendingLimit, categoryTotal)` pairs; for all where `categoryTotal > spendingLimit`, assert `item.color === overLimitColor`
- Generate random `(spendingLimit, categoryTotal)` pairs; for all where `categoryTotal <= spendingLimit` or `spendingLimit === null`, assert `item.color` is unchanged from the original `generateLabels` output
- Generate random category configurations and verify that `item.fontColor` is never set (confirming the deprecated property is no longer used)

### Integration Tests

- Add transactions exceeding the spending limit and verify the chart legend label color changes visually (manual or DOM snapshot)
- Clear the spending limit and verify legend labels return to default color
- Verify transaction list highlights continue to work alongside the chart fix

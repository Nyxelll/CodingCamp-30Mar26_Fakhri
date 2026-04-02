# Bugfix Requirements Document

## Introduction

The "Implement Spending Limit Highlights" feature (Task 9.1 in the personal-finance-tracker spec) is not working correctly. While transaction rows in the list are highlighted as expected when their amount exceeds the spending limit, the chart legend labels for over-limit categories are never visually highlighted. The `.highlight-category` CSS class is defined in `styles.css` but is never applied to any DOM element, and the Chart.js legend label coloring uses the deprecated `item.fontColor` property (removed in Chart.js 3+) instead of `item.color`, so over-limit categories appear identical to normal ones in the chart legend.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a spending limit is set and a transaction's amount exceeds the limit THEN the system correctly applies `.highlight-transaction` to the corresponding `<li>` element in the transaction list

1.2 WHEN a spending limit is set and a category's total spending exceeds the limit THEN the system attempts to color the chart legend label using `item.fontColor` (a Chart.js 2.x property) which has no effect in Chart.js 3+, leaving the legend label visually indistinguishable from non-over-limit categories

1.3 WHEN a spending limit is set and a category's total spending exceeds the limit THEN the system never applies the `.highlight-category` CSS class to any DOM element, so the CSS rule defined in `styles.css` for `.highlight-category` has no effect

1.4 WHEN the spending limit is cleared THEN the system re-renders correctly and transaction highlights are removed, but chart legend labels were never highlighted to begin with so no visual change occurs in the chart legend

### Expected Behavior (Correct)

2.1 WHEN a spending limit is set and a transaction's amount exceeds the limit THEN the system SHALL apply `.highlight-transaction` to the corresponding `<li>` element in the transaction list (existing correct behavior — must be preserved)

2.2 WHEN a spending limit is set and a category's total spending exceeds the limit THEN the system SHALL color the chart legend label using `item.color` (the Chart.js 3+ property) so the label is visually distinct from non-over-limit categories

2.3 WHEN a spending limit is set and a category's total spending exceeds the limit THEN the system SHALL produce a visible highlight on the chart legend entry, either via `item.color` in `generateLabels` or an equivalent Chart.js 3+-compatible mechanism

2.4 WHEN the spending limit is cleared THEN the system SHALL remove all highlights from both the transaction list and the chart legend, restoring all legend labels to their default color

### Unchanged Behavior (Regression Prevention)

3.1 WHEN a spending limit is set and a transaction's amount is less than or equal to the limit THEN the system SHALL CONTINUE TO render that transaction row without the `.highlight-transaction` class

3.2 WHEN a spending limit is set and a category's total spending is less than or equal to the limit THEN the system SHALL CONTINUE TO render that chart legend label without any highlight styling

3.3 WHEN no spending limit is set THEN the system SHALL CONTINUE TO render all transaction rows and chart legend labels without any highlight styling

3.4 WHEN transactions are added or deleted while a spending limit is active THEN the system SHALL CONTINUE TO immediately re-evaluate and update highlights in both the transaction list and the chart

3.5 WHEN the chart is rendered with no transactions THEN the system SHALL CONTINUE TO display no chart data and no highlights

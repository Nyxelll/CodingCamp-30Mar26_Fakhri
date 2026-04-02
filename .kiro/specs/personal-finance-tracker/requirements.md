# Requirements Document

## Introduction

A personal finance tracker web app built with vanilla HTML, CSS, and JavaScript. The app allows users to log expense transactions, view them in a scrollable list, see a running total balance, and visualize spending by category in a pie chart. All data is session-only (no persistence). No backend, no frameworks, no build tools required.

## Glossary

- **App**: The personal finance tracker web application running in the browser.
- **Transaction**: A single expense record with a name, amount, and category.
- **Category**: A fixed label grouping transactions. Valid values are "Food", "Transport", and "Fun".
- **Transaction_List**: The rendered scrollable list of transactions displayed to the user.
- **Balance**: The running total of all transaction amounts currently in the Transaction_List.
- **Chart**: A pie chart visualizing the spending distribution across categories.

---

## Requirements

### Requirement 1: Input Form

**User Story:** As a user, I want to fill in a form to add an expense, so that I can record my spending quickly.

#### Acceptance Criteria

1. THE App SHALL provide a form with fields for Item Name (text), Amount (numeric), and Category (select with options: Food, Transport, Fun).
2. WHEN the user submits the form with all fields filled and a valid amount, THE App SHALL add the transaction to the Transaction_List.
3. IF the user submits the form with any field empty, THEN THE App SHALL display a validation error and reject the submission.
4. IF the user enters a non-numeric or zero value for Amount, THEN THE App SHALL display a validation error and reject the submission.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see all my recorded transactions in a list, so that I can review my spending.

#### Acceptance Criteria

1. THE App SHALL display all transactions in a scrollable Transaction_List, showing Item Name, Amount, and Category for each entry.
2. WHEN a new transaction is added, THE App SHALL append it to the Transaction_List immediately.
3. THE App SHALL provide a delete control for each transaction in the Transaction_List.
4. WHEN the user activates the delete control on a transaction, THE App SHALL remove that transaction from the Transaction_List immediately.

---

### Requirement 3: Total Balance

**User Story:** As a user, I want to see my total spending at a glance, so that I know how much I have spent overall.

#### Acceptance Criteria

1. THE App SHALL display the Balance as the sum of all transaction amounts at the top of the page.
2. WHEN a transaction is added, THE App SHALL update the Balance immediately to reflect the new total.
3. WHEN a transaction is deleted, THE App SHALL update the Balance immediately to reflect the new total.

---

### Requirement 4: Visual Chart

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. THE App SHALL display a pie Chart showing the proportion of total spending for each Category.
2. WHEN a transaction is added, THE App SHALL update the Chart immediately to reflect the new spending distribution.
3. WHEN a transaction is deleted, THE App SHALL update the Chart immediately to reflect the updated spending distribution.
4. WHERE no transactions exist for a Category, THE App SHALL omit that Category from the Chart.

---

### Requirement 5: Sort Transactions

**User Story:** As a user, I want to sort my transaction list by amount or category, so that I can find and compare entries more easily.

#### Acceptance Criteria

1. THE App SHALL provide controls to sort the Transaction_List by Amount (ascending and descending) and by Category (alphabetical ascending and descending).
2. WHEN the user selects a sort option, THE App SHALL reorder the Transaction_List immediately to reflect the chosen sort order.
3. WHEN a new transaction is added while a sort order is active, THE App SHALL insert the transaction into the Transaction_List in the correct position for the active sort order.
4. WHEN a transaction is deleted while a sort order is active, THE App SHALL maintain the active sort order in the remaining Transaction_List.

---

### Requirement 6: Highlight Spending Over a Set Limit

**User Story:** As a user, I want to set a spending limit and see which transactions or categories exceed it, so that I can identify overspending at a glance.

#### Acceptance Criteria

1. THE App SHALL provide an input field that allows the user to set a numeric spending limit in the same currency unit as transaction amounts.
2. IF the user enters a non-numeric or zero value for the spending limit, THEN THE App SHALL display a validation error and reject the value.
3. WHEN a spending limit is set, THE App SHALL visually highlight any transaction in the Transaction_List whose Amount exceeds the spending limit.
4. WHEN a spending limit is set, THE App SHALL visually highlight any Category in the Chart whose total spending exceeds the spending limit.
5. WHEN a transaction is added or deleted while a spending limit is active, THE App SHALL immediately re-evaluate and update all highlights in the Transaction_List and Chart.
6. WHEN the user clears the spending limit, THE App SHALL remove all highlights from the Transaction_List and Chart.

---

### Requirement 7: Dark/Light Mode Toggle

**User Story:** As a user, I want to toggle between dark and light themes, so that I can use the app comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE App SHALL provide a toggle control that switches the visual theme between dark mode and light mode.
2. WHEN the user activates the theme toggle, THE App SHALL apply the selected theme to all visible UI elements immediately.
3. THE App SHALL persist the user's theme preference in browser local storage.
4. WHEN the App is loaded, THE App SHALL read the stored theme preference from local storage and apply it before rendering any content.
5. IF no stored theme preference exists, THEN THE App SHALL apply the light theme as the default.

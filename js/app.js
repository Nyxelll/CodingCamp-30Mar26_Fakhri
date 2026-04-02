// Personal Finance Tracker

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------

const VALID_CATEGORIES = ['Food', 'Transport', 'Fun'];

/**
 * Displays an inline validation error beneath the given field.
 * @param {string} fieldId - The id of the error <span> element (e.g. 'name-error')
 * @param {string} message - The error text to display
 */
function showError(fieldId, message) {
  const el = document.getElementById(fieldId);
  if (el) {
    el.textContent = message;
  }
}

/**
 * Clears all inline validation error messages in the transaction form.
 */
function clearErrors() {
  ['name-error', 'amount-error', 'category-error'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  });
}

/**
 * Validates inputs and, if valid, pushes a new transaction to AppState.
 * @param {string} name
 * @param {string|number} amount
 * @param {string} category
 * @returns {boolean} true if the transaction was added, false if validation failed
 */
function addTransaction(name, amount, category) {
  clearErrors();

  let valid = true;

  if (!name || name.trim() === '') {
    showError('name-error', 'Item name is required.');
    valid = false;
  }

  const parsedAmount = parseFloat(amount);
  if (amount === '' || amount === null || amount === undefined || isNaN(parsedAmount) || parsedAmount <= 0) {
    showError('amount-error', 'Please enter a valid positive amount.');
    valid = false;
  }

  if (!category || !VALID_CATEGORIES.includes(category)) {
    showError('category-error', 'Please select a valid category.');
    valid = false;
  }

  if (!valid) return false;

  AppState.transactions.push({
    id: AppState.nextId++,
    name: name.trim(),
    amount: parsedAmount,
    category
  });

  render();
  return true;
}

// ---------------------------------------------------------------------------
// Render functions
// ---------------------------------------------------------------------------

/**
 * Updates #balance-display with the sum of all transaction amounts.
 */
function renderBalance() {
  const total = AppState.transactions.reduce((sum, t) => sum + t.amount, 0);
  const formatted = '$' + total.toFixed(2);
  const el = document.querySelector('#balance-display .balance-amount');
  if (el) el.textContent = formatted;
}

/**
 * Returns a sorted copy of AppState.transactions based on AppState.sort.
 * @returns {Transaction[]}
 */
function getSortedTransactions() {
  const copy = [...AppState.transactions];
  const { field, direction } = AppState.sort;
  if (!field) return copy;

  copy.sort((a, b) => {
    let cmp = 0;
    if (field === 'amount') {
      cmp = a.amount - b.amount;
    } else if (field === 'category') {
      cmp = a.category.localeCompare(b.category);
    }
    return direction === 'asc' ? cmp : -cmp;
  });

  return copy;
}

/**
 * Validates and sets AppState.spendingLimit.
 * Calls showError('limit-error', ...) and returns false if invalid.
 * @param {string|number} value
 * @returns {boolean} true if limit was set, false if validation failed
 */
function setSpendingLimit(value) {
  const parsed = parseFloat(value);
  if (value === '' || value === null || value === undefined || isNaN(parsed) || parsed <= 0) {
    showError('limit-error', 'Please enter a valid positive spending limit.');
    return false;
  }
  showError('limit-error', '');
  AppState.spendingLimit = parsed;
  render();
  return true;
}

/**
 * Clears AppState.spendingLimit and re-renders (removes all highlights).
 */
function clearSpendingLimit() {
  AppState.spendingLimit = null;
  showError('limit-error', '');
  render();
}

/**
 * Flips AppState.theme between 'light' and 'dark', toggles body.dark class,
 * and persists the new value to localStorage.
 */
function toggleTheme() {
  AppState.theme = AppState.theme === 'light' ? 'dark' : 'light';
  document.body.classList.toggle('dark', AppState.theme === 'dark');
  try {
    localStorage.setItem('theme', AppState.theme);
  } catch (e) {
    // localStorage unavailable — theme change still applies for this session
  }
}

/**
 * Updates AppState.sort and re-renders.
 * @param {'amount'|'category'|null} field
 * @param {'asc'|'desc'} direction
 */
function setSortOrder(field, direction) {
  AppState.sort.field = field;
  AppState.sort.direction = direction;
}

/**
 * Removes the transaction with the given id from AppState and re-renders.
 * @param {number} id
 */
function deleteTransaction(id) {
  AppState.transactions = AppState.transactions.filter(t => t.id !== id);
  render();
}

/**
 * Rebuilds #transaction-list from getSortedTransactions().
 * Applies .highlight-transaction to rows where amount > spendingLimit.
 */
function renderTransactionList() {
  const list = document.getElementById('transaction-list');
  if (!list) return;

  list.innerHTML = '';

  const transactions = getSortedTransactions();

  transactions.forEach(t => {
    const li = document.createElement('li');

    if (AppState.spendingLimit !== null && t.amount > AppState.spendingLimit) {
      li.classList.add('highlight-transaction');
    }

    li.innerHTML = `
      <span class="t-name">${t.name}</span>
      <span class="t-amount">$${t.amount.toFixed(2)}</span>
      <span class="t-category">${t.category}</span>
      <button type="button" class="delete-btn" data-id="${t.id}" aria-label="Delete ${t.name}">Delete</button>
    `;

    li.querySelector('.delete-btn').addEventListener('click', function () {
      deleteTransaction(Number(this.dataset.id));
    });

    list.appendChild(li);
  });
}

/**
 * Groups AppState.transactions by category and sums amounts.
 * Categories with a zero total are omitted from the result.
 * @returns {Object} e.g. { Food: 12.5, Transport: 8 }
 */
function getCategoryTotals() {
  const totals = {};
  AppState.transactions.forEach(t => {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  });
  // Omit zero-total categories
  Object.keys(totals).forEach(cat => {
    if (totals[cat] === 0) delete totals[cat];
  });
  return totals;
}

// Module-level reference so the chart instance can be updated rather than recreated
let _chartInstance = null;

/**
 * Creates or updates a Chart.js pie chart inside #chart-container canvas.
 * Falls back to a text message if Chart.js is unavailable.
 */
function renderChart() {
  const container = document.getElementById('chart-container');
  if (!container) return;

  const totals = getCategoryTotals();
  const labels = Object.keys(totals);
  const data = Object.values(totals);

  try {
    if (typeof Chart === 'undefined') {
      throw new Error('Chart.js not loaded');
    }

    const canvas = container.querySelector('canvas');
    if (!canvas) throw new Error('Canvas element not found');

    const categoryColors = {
      Food: '#FF6384',
      Transport: '#36A2EB',
      Fun: '#FFCE56'
    };
    const backgroundColors = labels.map(l => categoryColors[l] || '#AAAAAA');

    // Flag over-limit categories with a distinct border color
    const overLimitColor = '#ff6b35';
    const borderColors = labels.map(l =>
      AppState.spendingLimit !== null && totals[l] > AppState.spendingLimit
        ? overLimitColor
        : 'transparent'
    );
    const borderWidths = labels.map(l =>
      AppState.spendingLimit !== null && totals[l] > AppState.spendingLimit ? 4 : 0
    );

    // Build display labels: append ⚠ for over-limit categories
    const displayLabels = labels.map(l =>
      AppState.spendingLimit !== null && totals[l] > AppState.spendingLimit
        ? `${l} ⚠`
        : l
    );

    if (_chartInstance) {
      // Update existing chart
      _chartInstance.data.labels = displayLabels;
      _chartInstance.data.datasets[0].data = data;
      _chartInstance.data.datasets[0].backgroundColor = backgroundColors;
      _chartInstance.data.datasets[0].borderColor = borderColors;
      _chartInstance.data.datasets[0].borderWidth = borderWidths;
      _chartInstance.update();
    } else {
      // Create new chart
      _chartInstance = new Chart(canvas, {
        type: 'pie',
        data: {
          labels: displayLabels,
          datasets: [{
            data,
            backgroundColor: backgroundColors,
            borderColor: borderColors,
            borderWidth: borderWidths
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                generateLabels(chart) {
                  const original = Chart.overrides.pie.plugins.legend.labels.generateLabels(chart);
                  original.forEach((item, i) => {
                    const rawLabel = labels[i];
                    if (
                      AppState.spendingLimit !== null &&
                      totals[rawLabel] > AppState.spendingLimit
                    ) {
                      item.fontColor = overLimitColor;
                    }
                  });
                  return original;
                }
              }
            }
          }
        }
      });
    }
  } catch (e) {
    // Chart.js unavailable or canvas error — show fallback message
    if (_chartInstance) {
      try { _chartInstance.destroy(); } catch (_) {}
      _chartInstance = null;
    }
    container.innerHTML = '<p id="chart-fallback">Chart unavailable. Please check your internet connection.</p>';
  }
}

function render() {
  renderBalance();
  renderTransactionList();
  renderChart();
}

// ---------------------------------------------------------------------------
// App init
// ---------------------------------------------------------------------------

function initApp() {
  // Read persisted theme from localStorage
  try {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark') {
      AppState.theme = 'dark';
      document.body.classList.add('dark');
    }
  } catch (e) {
    // localStorage unavailable (e.g. private browsing) — default to light
  }

  // Wire transaction form submit handler
  const transactionForm = document.getElementById('transaction-form');
  if (transactionForm) {
    transactionForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = document.getElementById('item-name').value;
      const amount = document.getElementById('item-amount').value;
      const category = document.getElementById('item-category').value;

      const added = addTransaction(name, amount, category);

      if (added) {
        // Clear form fields on success
        transactionForm.reset();
      }
    });
  }

  // Wire sort controls
  const sortField = document.getElementById('sort-field');
  const sortDirection = document.getElementById('sort-direction');

  if (sortField && sortDirection) {
    sortField.addEventListener('change', function () {
      const field = this.value || null;
      const direction = sortDirection.dataset.direction || 'asc';
      setSortOrder(field, direction);
      render();
    });

    sortDirection.addEventListener('click', function () {
      const newDir = this.dataset.direction === 'asc' ? 'desc' : 'asc';
      this.dataset.direction = newDir;
      this.textContent = newDir === 'asc' ? 'Ascending' : 'Descending';
      const field = sortField.value || null;
      setSortOrder(field, newDir);
      render();
    });
  }

  // Wire spending limit form
  const limitForm = document.getElementById('limit-form');
  const clearLimitBtn = document.getElementById('clear-limit');

  if (limitForm) {
    limitForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const value = document.getElementById('limit-input').value;
      const set = setSpendingLimit(value);
      if (set) {
        limitForm.reset();
      }
    });
  }

  if (clearLimitBtn) {
    clearLimitBtn.addEventListener('click', function () {
      clearSpendingLimit();
      if (limitForm) limitForm.reset();
    });
  }

  // Wire theme toggle button
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  render();
}

document.addEventListener('DOMContentLoaded', initApp);

// helpers.js
// Colors, plus small functions that more than one file uses.
// (Lesson 1: variables, loops, if-statements, functions.  Lesson 2: ES6 export.)

// ---------- Colors ----------
// The look of the app lives in theme.js. We re-export it here so screens can
// keep importing { colors, shadow } from './helpers'.
import { colors } from './theme';
export { colors, shadow } from './theme';

// ---------- Category look ----------
// Every category gets an icon (Ionicons name) and a color so lists are easy to scan.
// A category the user typed themselves falls back to a gold tag.
const CATEGORY_ICONS = {
  Food: 'restaurant',
  Transportation: 'bus',
  Education: 'school',
  Bills: 'flash',
  Entertainment: 'game-controller',
  Shopping: 'bag',
  Health: 'medkit',
  Other: 'ellipsis-horizontal-circle',
};

const CATEGORY_COLORS = {
  Food: '#F59E0B',
  Transportation: '#3B82F6',
  Education: '#8B5CF6',
  Bills: '#F97316',
  Entertainment: '#EC4899',
  Shopping: '#14B8A6',
  Health: '#06B6D4',
  Other: '#94A3B8',
};

export function getCategoryIconName(name) {
  return CATEGORY_ICONS[name] || 'pricetag';
}

export function getCategoryColor(name) {
  return CATEGORY_COLORS[name] || colors.gold;
}

// ---------- Payment methods ----------
// (the list of names is in data.js; this gives each one an icon)
const PAYMENT_ICONS = {
  Cash: 'cash-outline',
  GCash: 'phone-portrait-outline',
  Maya: 'wallet-outline',
  Card: 'card-outline',
  'Bank transfer': 'business-outline',
  Other: 'ellipsis-horizontal-circle-outline',
};

export function getPaymentIconName(name) {
  return PAYMENT_ICONS[name] || 'ellipsis-horizontal-circle-outline';
}

// ---------- Money ----------

// 5000 -> "₱5,000.00"
export function formatMoney(amount) {
  const number = Number(amount);
  return '₱' + number.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ---------- Dates ----------
// A date is text like "2026-09-30". A month is text like "2026-09".

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December', 
]; 

// Today as "2026-09-30"
export function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return now.getFullYear() + '-' + month + '-' + day; // logic san date arrangement
}

// This month as "2026-09"
export function getThisMonth() {
  return getToday().slice(0, 7);
}

// "2026-09" -> "September 2026"
export function formatMonth(month) {
  const name = MONTH_NAMES[Number(month.slice(5, 7)) - 1];
  return name + ' ' + month.slice(0, 4);
}

// "2026-09-02" -> "Sep 2, 2026"
export function formatDate(date) {
  const name = MONTH_NAMES[Number(date.slice(5, 7)) - 1].slice(0, 3);
  return name + ' ' + Number(date.slice(8, 10)) + ', ' + date.slice(0, 4);
}

// Move a month forward (change = 1) or back (change = -1).
// shiftMonth("2026-12", 1) -> "2027-01"
export function shiftMonth(month, change) {
  let year = Number(month.slice(0, 4));
  let number = Number(month.slice(5, 7)) + change;

  if (number > 12) {
    number = 1;
    year = year + 1;
  }
  if (number < 1) {
    number = 12;
    year = year - 1;
  }

  return year + '-' + String(number).padStart(2, '0'); // logic san  bago san month sa dashboard
}

// Is the text a REAL calendar date like "2026-09-30"? ("2026-02-31" is not.)
export function isValidDate(text) {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return false;
  }
  const year = Number(text.slice(0, 4));
  const month = Number(text.slice(5, 7));
  const day = Number(text.slice(8, 10));

  // Build the date and check it did not "roll over" into the next month.
  const check = new Date(Date.UTC(year, month - 1, day));
  return check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day;
}

// Move a date forward / back by whole days. addDays("2026-02-28", 1) -> "2026-03-01"
export function addDays(date, change) {
  const moved = new Date(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10)) + change));
  return (
    moved.getUTCFullYear() +
    '-' +
    String(moved.getUTCMonth() + 1).padStart(2, '0') +
    '-' +
    String(moved.getUTCDate()).padStart(2, '0')
  );
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// "2026-09-02" -> "Wednesday, Sep 2, 2026"
export function formatLongDate(date) {
  const day = new Date(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))));
  return WEEKDAYS[day.getUTCDay()] + ', ' + formatDate(date);
}

// "Today" / "Yesterday" / "Sep 2, 2026" - used on the list's date headers
export function getDateLabel(date, today) {
  if (date === today) {
    return 'Today';
  }
  if (date === addDays(today, -1)) {
    return 'Yesterday';
  }
  return formatDate(date);
}

// "Good morning" / "Good afternoon" / "Good evening" depending on the hour
export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

// ---------- Budgets ----------

// How much was spent on one category in one month?
// We look at every transaction and add up the ones that match.
export function getSpent(transactions, category, month) {
  let total = 0;

  for (const t of transactions) {
    const isExpense = t.type === 'expense';
    const sameCategory = t.category === category;
    const sameMonth = t.date.slice(0, 7) === month;

    if (isExpense && sameCategory && sameMonth) {
      total = total + t.amount;
    }
  }

  return total;
}

// How close to the limit? Returns the label and colors to show.
//   color = the progress bar, tint = pill background, textColor = pill text
export function getBudgetStatus(spent, limit) {
  const percent = limit > 0 ? (spent / limit) * 100 : 0;

  if (percent >= 100) {
    return { label: 'Exceeded', color: colors.expense, tint: '#FEE2E2', textColor: '#B91C1C', icon: 'alert-circle' };
  }
  if (percent >= 90) {
    return { label: 'Almost exceeded', color: colors.orange, tint: '#FFEDD5', textColor: '#C2410C', icon: 'warning' };
  }
  if (percent >= 70) {
    return { label: 'Approaching limit', color: colors.warning, tint: '#FEF3C7', textColor: '#B45309', icon: 'alert-circle-outline' };
  }
  return { label: 'Within budget', color: colors.primary, tint: colors.light, textColor: '#047857', icon: 'checkmark-circle' };
}

// ---------- Dashboard numbers ----------
// These read the real transactions and budgets. Nothing here is made up.

// Income, expenses and per-category expense totals for ONE month.
// categoryTotals looks like { Food: 150, Bills: 899 }
export function getMonthTotals(transactions, month) {
  let income = 0;
  let expenses = 0;
  const categoryTotals = {};

  for (const t of transactions) {
    if (t.date.slice(0, 7) !== month) {
      continue;
    }
    if (t.type === 'income') {
      income = income + t.amount;
    } else {
      expenses = expenses + t.amount;
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    }
  }

  return { income, expenses, categoryTotals };
}

// Money in minus money out across ALL months = what you have left overall.
export function getTotalBalance(transactions) {
  let balance = 0;
  for (const t of transactions) {
    balance = t.type === 'income' ? balance + t.amount : balance - t.amount;
  }
  return balance;
}

// Budget numbers for one month. Only spending in categories that HAVE a
// budget is counted, so "remaining" is a fair comparison.
export function getBudgetTotals(budgets, transactions, month) {
  let limit = 0;
  let spent = 0;
  const counted = {}; // so two budgets for the same category do not count the spending twice

  for (const b of budgets) {
    if (b.month !== month) {
      continue;
    }
    limit = limit + b.limit;
    if (!counted[b.category]) {
      counted[b.category] = true;
      spent = spent + getSpent(transactions, b.category, month);
    }
  }

  return { limit, spent, remaining: limit - spent };
}

// Budgets of one month that are at 70% or more, biggest percentage first.
// The bell icon in the header uses this.
export function getBudgetAlerts(budgets, transactions, month) {
  const alerts = [];

  for (const b of budgets) {
    if (b.month !== month) {
      continue;
    }
    const spent = getSpent(transactions, b.category, month);
    const percent = Math.round((spent / b.limit) * 100);
    if (percent >= 70) {
      alerts.push({ id: b.id, category: b.category, percent, status: getBudgetStatus(spent, b.limit) });
    }
  }

  alerts.sort((a, b) => b.percent - a.percent);
  return alerts;
}

// Expenses for the last `count` months, ending at `month` (oldest first).
// Example result: [{ month: '2026-08', label: 'Aug', expenses: 1200 }, ...]
export function getTrend(transactions, month, count) {
  const months = [month];
  let current = month;
  for (let i = 1; i < count; i++) {
    current = shiftMonth(current, -1);
    months.unshift(current);
  }

  return months.map((m) => ({
    month: m,
    label: MONTH_NAMES[Number(m.slice(5, 7)) - 1].slice(0, 3),
    expenses: getMonthTotals(transactions, m).expenses,
  }));
}

// How much did a number change compared with the one before? 120 vs 100 -> 20.
// Returns null when there is nothing to compare with.
export function percentChange(current, previous) {
  if (previous === 0) {
    return null;
  }
  return Math.round(((current - previous) / previous) * 100);
}

// 1250 -> "1.3k", 2500000 -> "2.5M". Used for small chart labels.
export function formatCompact(amount) {
  if (amount >= 1000000) {
    return (amount / 1000000).toFixed(1).replace('.0', '') + 'M';
  }
  if (amount >= 1000) {
    return (amount / 1000).toFixed(amount >= 10000 ? 0 : 1).replace('.0', '') + 'k';
  }
  return String(Math.round(amount));
}

// ---------- Recent activity + budget overview (Home screen) ----------

// The newest `count` transactions of ALL months. Newest date first; when two
// share a date, the one added later (bigger id) comes first.
export function getRecentTransactions(transactions, count) {
  const sorted = [...transactions].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date);
    return byDate !== 0 ? byDate : Number(b.id) - Number(a.id);
  });
  return sorted.slice(0, count);
}

// One row of numbers per budget of the month, the most-used budget first.
// Each row: { budget, spent, left, percent, status }
export function getBudgetRows(budgets, transactions, month) {
  const rows = [];

  for (const b of budgets) {
    if (b.month !== month) {
      continue;
    }
    const spent = getSpent(transactions, b.category, month);
    rows.push({
      budget: b,
      spent,
      left: b.limit - spent,
      percent: b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0,
      status: getBudgetStatus(spent, b.limit),
    });
  }

  rows.sort((a, b) => b.percent - a.percent);
  return rows;
}

// ---------- Transactions screen: parse, filter, sort, group ----------

// Turn what the user typed into a number, or null if it is not a valid amount.
//   "250" -> 250     "1,250.50" -> 1250.5     "12.345" -> null     "abc" -> null
export function parseAmount(text) {
  const cleaned = String(text).replace(/,/g, '').trim();
  if (!/^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(cleaned)) {
    return null;
  }
  return Number(cleaned);
}

// Which transactions match what the user chose on the Transactions screen?
// options: { search, type, category, month, datePreset, exactDate, today }
//   search    - typed text. EVERY word must appear in the description, category
//               or payment method, so it works from the very first letter.
//   type      - '' (all) | 'income' | 'expense'
//   category  - '' (all) or a category name
//   datePreset- 'any' | 'today' | '7d' | '30d'      exactDate - "2026-09-30" or ''
//   month     - '' (all months) or "2026-09". Ignored when a date filter is on.
export function filterTransactions(transactions, options) {
  const { search, type, category, month, datePreset, exactDate, today } = options;

  const words = search.toLowerCase().split(' ').filter((w) => w !== '');
  const exactOn = exactDate !== '' && isValidDate(exactDate);
  const from7 = addDays(today, -6);
  const from30 = addDays(today, -29);

  return transactions.filter((t) => {
    if (type !== '' && t.type !== type) {
      return false;
    }
    if (category !== '' && t.category !== category) {
      return false;
    }

    if (exactOn) {
      if (t.date !== exactDate) return false;
    } else if (datePreset === 'today') {
      if (t.date !== today) return false;
    } else if (datePreset === '7d') {
      if (t.date < from7 || t.date > today) return false;
    } else if (datePreset === '30d') {
      if (t.date < from30 || t.date > today) return false;
    } else if (month !== '' && t.date.slice(0, 7) !== month) {
      return false;
    }

    if (words.length > 0) {
      const haystack = (t.description + ' ' + t.category + ' ' + (t.paymentMethod || '')).toLowerCase();
      for (const word of words) {
        if (!haystack.includes(word)) {
          return false;
        }
      }
    }
    return true;
  });
}

// A sorted COPY. sortKey: 'newest' | 'oldest' | 'highest' | 'lowest'.
// Ties are broken by id (the one added later is "newer"), so the order never jumps around.
export function sortTransactions(transactions, sortKey) {
  const list = [...transactions];
  list.sort((a, b) => {
    let result = 0;
    if (sortKey === 'newest') result = b.date.localeCompare(a.date);
    else if (sortKey === 'oldest') result = a.date.localeCompare(b.date);
    else if (sortKey === 'highest') result = b.amount - a.amount;
    else result = a.amount - b.amount;

    if (result !== 0) {
      return result;
    }
    return sortKey === 'oldest' ? Number(a.id) - Number(b.id) : Number(b.id) - Number(a.id);
  });
  return list;
}

// Income, expenses and count of a list of transactions.
export function summarize(transactions) {
  let income = 0;
  let expenses = 0;
  for (const t of transactions) {
    if (t.type === 'income') {
      income = income + t.amount;
    } else {
      expenses = expenses + t.amount;
    }
  }
  return { income, expenses, count: transactions.length };
}

// Put date headers into an already date-sorted list for the FlatList:
//   [{ kind: 'header', date, net }, { kind: 'item', item }, ...]
export function groupByDate(sortedTransactions) {
  const rows = [];
  let lastDate = '';
  let headerRow = null;

  for (const t of sortedTransactions) {
    if (t.date !== lastDate) {
      lastDate = t.date;
      headerRow = { kind: 'header', date: t.date, net: 0 };
      rows.push(headerRow);
    }
    headerRow.net = headerRow.net + (t.type === 'income' ? t.amount : -t.amount);
    rows.push({ kind: 'item', item: t });
  }
  return rows;
}

// main.js — Hearth Ledger's entrypoint.
//
// Owns the store: the month on show, the household's records from data.js,
// and the household's own edits, kept in localStorage under one key so an
// edit survives a reload. Owns the hash router: #/overview, #/budget,
// #/transactions, #/goals, #/plan. After a route renders, sets
// window.__shotReady so a screenshot run knows the page — charts included —
// is drawn.

import { CATEGORIES, PLAN, MONTHS, ACTUALS, TRANSACTIONS, GOALS } from './data.js';
import {
  renderOverview,
  renderBudget,
  renderTransactions,
  renderGoals,
  renderPlan,
} from './views.js';

const STORAGE_KEY = 'hearth-ledger-v1';
const DEFAULT_MONTH = '2026-11';

const ROUTES = {
  '': renderOverview,
  budget: renderBudget,
  transactions: renderTransactions,
  goals: renderGoals,
  plan: renderPlan,
};

// ---- persisted edits -----------------------------------------------------

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { plan: {}, added: [], updated: {}, deleted: [], goals: {}, newGoals: [] };
    const parsed = JSON.parse(raw);
    return {
      plan: parsed.plan || {},
      added: Array.isArray(parsed.added) ? parsed.added : [],
      updated: parsed.updated || {},
      deleted: Array.isArray(parsed.deleted) ? parsed.deleted : [],
      goals: parsed.goals || {},
      newGoals: Array.isArray(parsed.newGoals) ? parsed.newGoals : [],
    };
  } catch {
    return { plan: {}, added: [], updated: {}, deleted: [], goals: {}, newGoals: [] };
  }
}

let saved = loadSaved();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Private mode or full storage: the site still works for the session.
  }
}

// ---- the store -----------------------------------------------------------

const store = {
  month: DEFAULT_MONTH,

  monthRecord() {
    return MONTHS.find((m) => m.key === this.month) || MONTHS[MONTHS.length - 1];
  },

  income() {
    return this.monthRecord().income;
  },

  saved() {
    return this.monthRecord().saved;
  },

  // Spending actuals for a category in the month on show. November is the
  // receipt-level month, so its actuals are the sum of its (edited) ledger;
  // other months are their recorded category totals plus any receipts the
  // household added to them.
  actual(categoryId) {
    const cents = this.transactions()
      .filter((t) => t.kind === 'txn' && t.category === categoryId)
      .reduce((sum, t) => sum + t.amount, 0);
    if (this.month === '2026-11') return cents / 100;
    const index = CATEGORIES.findIndex((c) => c.id === categoryId);
    const base = ACTUALS[this.month] ? ACTUALS[this.month][index] : 0;
    return base + cents / 100;
  },

  spendingTotal() {
    return CATEGORIES.reduce((sum, c) => sum + this.actual(c.id), 0);
  },

  left() {
    return this.income() - this.spendingTotal() - this.saved();
  },

  planned(categoryId) {
    const key = this.month + ':' + categoryId;
    if (Object.prototype.hasOwnProperty.call(saved.plan, key)) return saved.plan[key];
    return PLAN[categoryId];
  },

  plannedSpendingTotal() {
    return CATEGORIES.reduce((sum, c) => sum + this.planned(c.id), 0);
  },

  setPlanned(categoryId, value) {
    saved.plan[this.month + ':' + categoryId] = value;
    persist();
    render();
  },

  // Transactions for the month on show. November returns its receipts with
  // edits applied; other months return a category-total row per category
  // plus any receipts added to that month.
  transactions() {
    if (this.month === '2026-11') {
      // Apply updates on top of the base rows, keeping each base id.
      const merged = TRANSACTIONS
        .filter((t) => !saved.deleted.includes(t.id))
        .map((t) => ({ kind: 'txn', ...t, ...(saved.updated[t.id] || {}) }));
      const added = saved.added
        .filter((t) => t.month === '2026-11')
        .map((t) => ({ kind: 'txn', ...t }));
      return [...merged, ...added].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    }
    const summary = CATEGORIES
      .map((c, i) => ({
        kind: 'summary',
        id: 'sum-' + c.id,
        date: this.month + '-01',
        category: c.id,
        payee: c.label + ' — month total',
        note: 'Category total from the ledger history',
        amount: (ACTUALS[this.month] ? ACTUALS[this.month][i] : 0) * 100,
      }))
      .filter((t) => t.amount > 0);
    const added = saved.added
      .filter((t) => t.month === this.month)
      .map((t) => ({ kind: 'txn', ...t }));
    return [...summary, ...added];
  },

  addTransaction(fields) {
    const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
    saved.added.push({ id, month: this.month, ...fields });
    persist();
    render();
    return id;
  },

  updateTransaction(id, fields) {
    const addedIndex = saved.added.findIndex((t) => t.id === id);
    if (addedIndex !== -1) {
      saved.added[addedIndex] = { ...saved.added[addedIndex], ...fields };
    } else {
      saved.updated[id] = { ...(saved.updated[id] || {}), ...fields };
    }
    persist();
    render();
  },

  deleteTransaction(id) {
    const addedIndex = saved.added.findIndex((t) => t.id === id);
    if (addedIndex !== -1) {
      saved.added.splice(addedIndex, 1);
    } else if (!saved.deleted.includes(id)) {
      saved.deleted.push(id);
    }
    persist();
    render();
  },

  goals() {
    const base = GOALS.map((g) => ({
      ...g,
      saved: g.saved + (saved.goals[g.id] || 0),
    }));
    return [...base, ...saved.newGoals];
  },

  contribute(goalId, amount) {
    const addedGoal = saved.newGoals.find((g) => g.id === goalId);
    if (addedGoal) {
      addedGoal.saved += amount;
    } else {
      saved.goals[goalId] = (saved.goals[goalId] || 0) + amount;
    }
    persist();
    render();
  },

  addGoal(fields) {
    const id = 'g' + Date.now().toString(36);
    saved.newGoals.push({ id, saved: 0, ...fields });
    persist();
    render();
    return id;
  },

  reset() {
    saved = { plan: {}, added: [], updated: {}, deleted: [], goals: {}, newGoals: [] };
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore: the in-memory reset still applies for the session.
    }
    this.month = DEFAULT_MONTH;
    render();
  },

  toast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(() => { toast.hidden = true; }, 3200);
  },
};

// ---- routing -------------------------------------------------------------

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return ROUTES[hash] ? hash : '';
}

let renderToken = 0;

async function render() {
  const token = ++renderToken;
  const route = currentRoute();
  document.querySelectorAll('.nav a').forEach((a) => {
    if (a.dataset.route === route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const picker = document.getElementById('month-picker');
  if (picker.value !== store.month) picker.value = store.month;
  window.__shotReady = false;
  await ROUTES[route](store);
  if (token === renderToken) window.__shotReady = true;
}

function initMonthPicker() {
  const picker = document.getElementById('month-picker');
  picker.innerHTML = MONTHS.map((m) =>
    '<option value="' + m.key + '"' + (m.key === store.month ? ' selected' : '') + '>' +
    m.label + '</option>').join('');
  picker.addEventListener('change', () => {
    store.month = picker.value;
    render();
  });
}

document.getElementById('reset-data').addEventListener('click', () => {
  store.reset();
  store.toast('Example data reset to the original ledger.');
});

initMonthPicker();
window.addEventListener('hashchange', render);
render();

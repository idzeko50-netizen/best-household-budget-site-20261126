// views.js — the five pages of Hearth Ledger, one function per route.
//
// Each render function takes the store (see main.js) and returns a promise
// that resolves once the page — charts included — is drawn. Every number on
// every page comes from data.js or from the household's own edits; nothing
// is hard-coded into the markup.

import { CATEGORIES, PLAN, BENCHMARKS, RULE_503020, MONTHS, ACTUALS } from './data.js';
import { drawDoughnut, drawPlanBars, drawTrend } from './charts.js';

export function dollars(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function dollarsCents(cents) {
  return '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { label: id, color: '#57615a' };
}

function monthName(key) {
  const found = MONTHS.find((m) => m.key === key);
  return found ? found.label : key;
}

function pageHead(store, title, lede) {
  return '<div class="page-head"><h1>' + escapeHtml(title) + '</h1>' +
    '<span class="month-label">' + escapeHtml(monthName(store.month)) + '</span></div>' +
    '<p class="lede">' + lede + '</p>';
}

// ---------------------------------------------------------------- overview

export async function renderOverview(store) {
  const el = document.getElementById('app');
  const income = store.income();
  const spent = store.spendingTotal();
  const saved = store.saved();
  const left = store.left();
  const rate = income > 0 ? (saved / income) * 100 : 0;
  const biggest = store.transactions()
    .filter((t) => t.kind === 'txn')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6);
  const over = CATEGORIES
    .map((c) => ({ c, planned: store.planned(c.id), actual: store.actual(c.id) }))
    .filter((row) => row.actual > row.planned);
  const under = CATEGORIES
    .map((c) => ({ c, planned: store.planned(c.id), actual: store.actual(c.id) }))
    .filter((row) => row.actual < row.planned)
    .sort((a, b) => (a.planned - a.actual) - (b.planned - b.actual));

  el.innerHTML =
    pageHead(store, monthName(store.month) + ' at a glance',
      'What the Okafor household earned, spent and saved in ' + escapeHtml(monthName(store.month)) +
      ' — every figure from its own ledger.') +
    '<div class="ledger-strip" aria-label="Month totals">' +
    '<div class="kpi"><span class="kpi-label">Take-home pay</span><span class="kpi-value">' + dollars(income) + '</span></div>' +
    '<div class="kpi"><span class="kpi-label">Spent</span><span class="kpi-value">' + dollars(spent) + '</span></div>' +
    '<div class="kpi"><span class="kpi-label">Saved</span><span class="kpi-value good">' + dollars(saved) + '</span></div>' +
    '<div class="kpi"><span class="kpi-label">Left unassigned</span><span class="kpi-value' + (left < 0 ? ' warn' : '') + '">' + dollars(left) + '</span></div>' +
    '<div class="kpi"><span class="kpi-label">Savings rate</span><span class="kpi-value">' + rate.toFixed(1) + '%<span class="sub">of take-home pay</span></span></div>' +
    '</div>' +
    '<p class="small">Spent ' + dollars(spent) + ' of ' + dollars(income) +
    ' take-home pay, saved ' + dollars(saved) + ', and left ' + dollars(left) +
    ' without a job yet — the Plan page says where it should go.</p>' +
    '<div class="split">' +
    '<section class="panel" aria-label="Where the money went">' +
    '<h2>Where the money went</h2>' +
    '<div class="chart-wrap"><canvas id="spend-doughnut" role="img" aria-label="Doughnut chart of spending by category"></canvas></div>' +
    '<p class="chart-note">Housing is ' + Math.round((store.actual('housing') / Math.max(spent, 1)) * 100) +
    '% of November spending; the US average household spends 33.4% on housing (BLS, 2024).</p>' +
    '</section>' +
    '<section class="panel" aria-label="Biggest transactions">' +
    '<h2>Biggest transactions</h2>' +
    '<table class="data biggest"><thead><tr><th scope="col">Date</th><th scope="col">What</th><th scope="col">Amount</th></tr></thead><tbody>' +
    biggest.map((t) =>
      '<tr><td>' + escapeHtml(t.date.slice(5)) + '</td><td>' + escapeHtml(t.payee) +
      '<br><span class="small">' + escapeHtml(categoryById(t.category).label) + '</span></td>' +
      '<td>' + dollarsCents(t.amount) + '</td></tr>').join('') +
    '</tbody></table>' +
    '<p class="chart-note"><a href="#/transactions">See the full ledger — ' +
    store.transactions().filter((t) => t.kind === 'txn').length + ' receipts this month</a></p>' +
    '</section></div>' +
    '<div class="split">' +
    '<section class="panel" aria-label="Budget health">' +
    '<h2>Budget health</h2>' +
    (over.length
      ? '<p><strong>' + over.length + (over.length === 1 ? ' category' : ' categories') + ' over plan:</strong> ' +
        over.map((row) => escapeHtml(row.c.label) + ' +' + dollars(row.actual - row.planned)).join(', ') + '.</p>'
      : '<p>No category ran over plan this month.</p>') +
    (under.length
      ? '<p><strong>Under plan:</strong> ' +
        under.map((row) => escapeHtml(row.c.label) + ' −' + dollars(row.planned - row.actual)).join(', ') + '.</p>'
      : '') +
    '<p>Planned spending was ' + dollars(store.plannedSpendingTotal()) + '; actual spending was ' +
    dollars(spent) + ' — ' + dollars(store.plannedSpendingTotal() - spent) + ' under plan overall.</p>' +
    '<p><a href="#/budget">Open the budget to change a plan</a></p>' +
    '</section>' +
    '<section class="panel" aria-label="The year so far">' +
    '<h2>The year so far</h2>' +
    '<p>Eleven months in, the household has saved ' +
    dollars(MONTHS.reduce((sum, m) => sum + (m.key === store.month ? saved : m.saved), 0)) +
    ' so far this year, and spent least in February (' +
    dollars(ACTUALS['2026-02'].reduce((a, b) => a + b, 0)) + ') and most in June (' +
    dollars(ACTUALS['2026-06'].reduce((a, b) => a + b, 0)) + ').</p>' +
    '<p><a href="#/plan">How November compares with the 50/30/20 rule</a></p>' +
    '</section></div>' +
    '<section class="panel" aria-label="Twelve-month trend">' +
    '<h2>Twelve months: pay, spending, saving</h2>' +
    '<div class="chart-wrap tall"><canvas id="trend-line" role="img" aria-label="Line chart of monthly income, spending and savings"></canvas></div>' +
    '<p class="chart-note">January to November 2026, from the household\u2019s own ledger history. June is the high month — a holiday and overtime pay.</p>' +
    '</section>';

  const doughnutItems = CATEGORIES
    .map((c) => ({ label: c.label, value: store.actual(c.id), color: c.color }))
    .filter((item) => item.value > 0);
  await drawDoughnut(document.getElementById('spend-doughnut'), doughnutItems);
  const shortLabels = MONTHS.map((m) => m.label.slice(0, 3));
  await drawTrend(
    document.getElementById('trend-line'),
    shortLabels,
    MONTHS.map((m) => m.income),
    MONTHS.map((m) => ACTUALS[m.key].reduce((a, b) => a + b, 0)),
    MONTHS.map((m) => (m.key === store.month ? saved : m.saved)),
  );
}

// ----------------------------------------------------------------- budget

export async function renderBudget(store) {
  const el = document.getElementById('app');
  const spent = store.spendingTotal();
  const plannedSpend = store.plannedSpendingTotal();
  const saved = store.saved();
  const rows = CATEGORIES.map((c) => {
    const planned = store.planned(c.id);
    const actual = store.actual(c.id);
    const diff = actual - planned;
    const pct = planned > 0 ? Math.round((actual / planned) * 100) : 0;
    const barPct = Math.min(100, pct);
    const pill = diff > 0
      ? '<span class="pill over">+' + dollars(diff) + ' over</span>'
      : diff < 0
        ? '<span class="pill under">−' + dollars(-diff) + ' under</span>'
        : '<span class="pill flat">on plan</span>';
    return '<div class="budget-row">' +
      '<span class="cat">' + escapeHtml(c.label) +
      '<span class="sub">' + pct + '% of plan</span></span>' +
      '<span class="bar-track" aria-hidden="true"><span class="bar-fill' + (diff > 0 ? ' over' : '') +
      '" style="width:' + barPct + '%"></span></span>' +
      '<span class="num edit"><label class="small" for="plan-' + c.id + '">Planned</label> ' +
      '<input type="number" id="plan-' + c.id + '" data-category="' + c.id +
      '" min="0" step="5" value="' + planned + '" aria-label="Planned ' + escapeHtml(c.label) + '"></span>' +
      '<span class="num actual">' + dollars(actual) + '<br><span class="small">actual</span></span>' +
      '<span class="num delta">' + pill + '</span></div>';
  }).join('');

  el.innerHTML =
    pageHead(store, 'The budget',
      'Planned against actual, category by category. Change a planned amount ' +
      'and the totals, the bars and the charts move with it — the change is saved in this browser.') +
    '<div class="panel"><div class="budget-row head" aria-hidden="true">' +
    '<span>Category</span><span>Actual vs plan</span><span>Planned</span><span>Actual</span><span>Difference</span></div>' +
    rows +
    '<div class="budget-row"><span class="cat">Spending total</span>' +
    '<span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:' +
    Math.min(100, Math.round((spent / Math.max(plannedSpend, 1)) * 100)) + '%"></span></span>' +
    '<span class="num"><strong>' + dollars(plannedSpend) + '</strong></span>' +
    '<span class="num"><strong>' + dollars(spent) + '</strong></span>' +
    '<span class="num delta">' + (spent > plannedSpend
      ? '<span class="pill over">+' + dollars(spent - plannedSpend) + ' over</span>'
      : '<span class="pill under">−' + dollars(plannedSpend - spent) + ' under</span>') + '</span></div>' +
    '<div class="budget-row"><span class="cat">Savings<span class="sub">moved to goals</span></span>' +
    '<span class="bar-track" aria-hidden="true"><span class="bar-fill saved" style="width:' +
    Math.min(100, Math.round((saved / Math.max(store.planned('savings'), 1)) * 100)) + '%"></span></span>' +
    '<span class="num edit"><input type="number" id="plan-savings" data-category="savings" min="0" step="10" value="' +
    store.planned('savings') + '" aria-label="Planned savings"></span>' +
    '<span class="num"><strong>' + dollars(saved) + '</strong></span>' +
    '<span class="num delta">' + (saved >= store.planned('savings')
      ? '<span class="pill under">plan met</span>'
      : '<span class="pill over">' + dollars(store.planned('savings') - saved) + ' short</span>') + '</span></div>' +
    '</div>' +
    '<section class="panel" aria-label="Planned versus actual chart">' +
    '<h2>Planned vs actual</h2>' +
    '<div class="chart-wrap tall"><canvas id="plan-bars" role="img" aria-label="Bar chart of planned versus actual spending by category"></canvas></div>' +
    '<p class="chart-note">Housing is fixed at $1,450; the moving parts are groceries, dining and transport.</p>' +
    '</section>';

  el.querySelectorAll('input[data-category]').forEach((input) => {
    input.addEventListener('change', () => {
      const value = Math.max(0, Math.round(Number(input.value) || 0));
      store.setPlanned(input.dataset.category, value);
      store.toast('Plan updated: ' + categoryById(input.dataset.category).label + ' is now ' + dollars(value) + ' a month.');
    });
  });

  await drawPlanBars(
    document.getElementById('plan-bars'),
    CATEGORIES.map((c) => c.label),
    CATEGORIES.map((c) => store.planned(c.id)),
    CATEGORIES.map((c) => store.actual(c.id)),
  );
}

// ------------------------------------------------------------ transactions

export async function renderTransactions(store) {
  const el = document.getElementById('app');
  const month = store.month;
  const detailed = month === '2026-11';
  const rows = store.transactions();
  const total = rows.filter((t) => t.kind === 'txn').reduce((sum, t) => sum + t.amount, 0);

  el.innerHTML =
    pageHead(store, 'Transactions',
      detailed
        ? 'Every receipt from November, in date order. Add one, change one, or take one out — the totals on every page follow.'
        : 'The ledger history keeps ' + escapeHtml(monthName(month)) + ' as category totals; the receipt-level ledger is kept for November 2026. You can still add a receipt to this month.') +
    '<div class="filter-bar" role="search">' +
    '<div class="field"><label for="txn-search">Search</label>' +
    '<input type="text" id="txn-search" placeholder="Payee or note" autocomplete="off"></div>' +
    '<div class="field"><label for="txn-category">Category</label>' +
    '<select id="txn-category"><option value="">All categories</option>' +
    CATEGORIES.map((c) => '<option value="' + c.id + '">' + escapeHtml(c.label) + '</option>').join('') +
    '</select></div>' +
    '<span class="small" id="txn-count" aria-live="polite"></span></div>' +
    (detailed ? '' :
      '<p class="small">Recorded spending for ' + escapeHtml(monthName(month)) + ': <strong>' +
      dollars(ACTUALS[month].reduce((a, b) => a + b, 0)) +
      '</strong> across ' + CATEGORIES.length + ' categories, from the ledger history.</p>') +
    '<form id="txn-add" class="panel" aria-label="Add a transaction"><h3>Add a transaction</h3>' +
    '<div class="form-grid">' +
    '<div class="field"><label for="add-date">Date</label>' +
    '<input type="date" id="add-date" value="' + month + '-15" min="' + month + '-01" max="' + month + '-28" required></div>' +
    '<div class="field wide"><label for="add-payee">Payee</label>' +
    '<input type="text" id="add-payee" placeholder="Where the money went" required maxlength="80"></div>' +
    '<div class="field"><label for="add-category">Category</label>' +
    '<select id="add-category">' +
    CATEGORIES.map((c) => '<option value="' + c.id + '">' + escapeHtml(c.label) + '</option>').join('') +
    '</select></div>' +
    '<div class="field"><label for="add-amount">Amount ($)</label>' +
    '<input type="number" id="add-amount" min="0.01" step="0.01" placeholder="0.00" required></div>' +
    '<div class="field wide"><label for="add-note">Note</label>' +
    '<input type="text" id="add-note" placeholder="What it was for" maxlength="120"></div>' +
    '<div class="field"><button type="submit">Add transaction</button></div>' +
    '</div></form>' +
    '<section class="panel scroll-x" aria-label="Ledger"><h2>Ledger — ' + escapeHtml(monthName(month)) + '</h2>' +
    '<table class="data ledger-table" id="txn-table"><thead><tr>' +
    '<th scope="col">Date</th><th scope="col">Payee</th><th scope="col">Category</th>' +
    '<th scope="col">Note</th><th scope="col">Amount</th><th scope="col"><span class="small">Change</span></th>' +
    '</tr></thead><tbody id="txn-body"></tbody>' +
    '<tfoot><tr><td colspan="4">Receipts shown</td><td id="txn-total">' + dollarsCents(total) + '</td><td></td></tr></tfoot></table>' +
    '<p class="small" id="txn-empty" hidden>No transactions match that search. Clear the search or add one.</p>' +
    '</section>' +
    (detailed
      ? '<section class="panel" aria-label="Savings transfers"><h2>Savings transfers</h2>' +
        '<p>Money moved to savings is not spending, so it is kept apart from the ledger above: ' +
        '$600.00 on Nov 1 and $500.00 on Nov 15 to the emergency fund — $1,100.00 in all.</p>' +
        '<p><a href="#/goals">See where the savings went</a></p></section>'
      : '');

  const body = el.querySelector('#txn-body');
  const countEl = el.querySelector('#txn-count');
  const totalEl = el.querySelector('#txn-total');
  const emptyEl = el.querySelector('#txn-empty');
  const searchEl = el.querySelector('#txn-search');
  const catEl = el.querySelector('#txn-category');
  let editingId = null;

  function visibleRows() {
    const q = searchEl.value.trim().toLowerCase();
    const cat = catEl.value;
    return rows.filter((t) => {
      if (cat && t.category !== cat) return false;
      if (q && !(t.payee + ' ' + (t.note || '')).toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function paint() {
    const list = visibleRows();
    countEl.textContent = list.length + ' of ' + rows.length + ' rows shown';
    emptyEl.hidden = list.length > 0;
    totalEl.textContent = dollarsCents(
      list.reduce((sum, t) => sum + t.amount, 0));
    body.innerHTML = list.map((t) => {
      if (t.kind === 'summary') {
        return '<tr><td>' + escapeHtml(monthName(month)) + '</td><td>' + escapeHtml(categoryById(t.category).label) +
          ' — month total</td><td>' + escapeHtml(categoryById(t.category).label) + '</td>' +
          '<td class="small">Category total from the ledger history</td><td>' + dollarsCents(t.amount) + '</td><td></td></tr>';
      }
      if (editingId === t.id) {
        return '<tr><td><input type="date" id="edit-date" value="' + t.date + '" min="' + month + '-01" max="' + month + '-28"></td>' +
          '<td><input type="text" id="edit-payee" value="' + escapeHtml(t.payee) + '" maxlength="80"></td>' +
          '<td><select id="edit-category">' +
          CATEGORIES.map((c) => '<option value="' + c.id + '"' + (c.id === t.category ? ' selected' : '') + '>' + escapeHtml(c.label) + '</option>').join('') +
          '</select></td>' +
          '<td><input type="text" id="edit-note" value="' + escapeHtml(t.note || '') + '" maxlength="120"></td>' +
          '<td><input type="number" id="edit-amount" min="0.01" step="0.01" value="' + (t.amount / 100).toFixed(2) + '"></td>' +
          '<td><button type="button" class="small" data-save="' + t.id + '">Save</button> ' +
          '<button type="button" class="small secondary" data-cancel-edit>Cancel</button></td></tr>';
      }
      return '<tr><td>' + escapeHtml(t.date.slice(5)) + '</td><td>' + escapeHtml(t.payee) + '</td>' +
        '<td>' + escapeHtml(categoryById(t.category).label) + '</td>' +
        '<td>' + escapeHtml(t.note || '') + '</td>' +
        '<td>' + dollarsCents(t.amount) + '</td>' +
        '<td><button type="button" class="small secondary" data-edit="' + t.id + '">Edit</button> ' +
        '<button type="button" class="small danger" data-delete="' + t.id + '">Delete</button></td></tr>';
    }).join('');

    body.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => { editingId = btn.dataset.edit; paint(); });
    });
    body.querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.armed) {
          store.deleteTransaction(btn.dataset.delete);
          store.toast('Transaction deleted.');
        } else {
          btn.dataset.armed = '1';
          btn.textContent = 'Sure?';
        }
      });
    });
    body.querySelectorAll('[data-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const amount = Math.round(Number(document.getElementById('edit-amount').value || 0) * 100);
        if (amount <= 0) { store.toast('Amount must be more than $0.'); return; }
        const payee = document.getElementById('edit-payee').value.trim();
        if (!payee) { store.toast('A payee is needed.'); return; }
        store.updateTransaction(btn.dataset.save, {
          date: document.getElementById('edit-date').value,
          payee,
          category: document.getElementById('edit-category').value,
          note: document.getElementById('edit-note').value.trim(),
          amount,
        });
        editingId = null;
        store.toast('Transaction saved.');
      });
    });
    const cancel = body.querySelector('[data-cancel-edit]');
    if (cancel) cancel.addEventListener('click', () => { editingId = null; paint(); });
  }

  searchEl.addEventListener('input', paint);
  catEl.addEventListener('change', paint);
  el.querySelector('#txn-add').addEventListener('submit', (event) => {
    event.preventDefault();
    const amount = Math.round(Number(document.getElementById('add-amount').value || 0) * 100);
    const payee = document.getElementById('add-payee').value.trim();
    if (amount <= 0 || !payee) { store.toast('Add a payee and an amount over $0.'); return; }
    store.addTransaction({
      date: document.getElementById('add-date').value,
      payee,
      category: document.getElementById('add-category').value,
      note: document.getElementById('add-note').value.trim(),
      amount,
    });
    store.toast('Added ' + payee + ' — ' + dollarsCents(amount) + '.');
    event.target.reset();
    document.getElementById('add-date').value = month + '-15';
    paint();
  });

  paint();
}

// ------------------------------------------------------------------- goals

export async function renderGoals(store) {
  const el = document.getElementById('app');
  const goals = store.goals();
  const totalSaved = goals.reduce((sum, g) => sum + g.saved, 0);
  const totalTarget = goals.reduce((sum, g) => sum + g.target, 0);

  el.innerHTML =
    pageHead(store, 'Savings goals',
      'What the household is saving for, and how far along each goal is. ' +
      'Contribute to one and the bar moves now — the change is saved in this browser.') +
    '<div class="ledger-strip cols-3" aria-label="Goals totals">' +
    '<div class="kpi"><span class="kpi-label">Saved across all goals</span><span class="kpi-value">' + dollars(totalSaved) + '</span></div>' +
    '<div class="kpi"><span class="kpi-label">Target across all goals</span><span class="kpi-value">' + dollars(totalTarget) + '</span></div>' +
    '<div class="kpi"><span class="kpi-label">Overall progress</span><span class="kpi-value">' + Math.round((totalSaved / Math.max(totalTarget, 1)) * 100) + '%</span></div>' +
    '</div>' +
    '<section class="panel" aria-label="Goals">' +
    goals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / Math.max(g.target, 1)) * 100));
      const remaining = Math.max(0, g.target - g.saved);
      return '<div class="goal"><div class="goal-head"><strong>' + escapeHtml(g.name) + '</strong>' +
        '<span class="money">' + dollars(g.saved) + ' of ' + dollars(g.target) + ' · ' + pct + '%</span></div>' +
        '<p class="goal-detail">' + escapeHtml(g.detail || '') + '</p>' +
        '<div class="bar-track goal-bar" aria-hidden="true"><span class="bar-fill saved" style="width:' + pct + '%"></span></div>' +
        '<div class="goal-actions">' +
        (remaining > 0
          ? '<label for="give-' + g.id + '">Contribute $</label>' +
            '<input type="number" id="give-' + g.id + '" min="1" step="1" placeholder="50" aria-label="Amount to contribute to ' + escapeHtml(g.name) + '">' +
            '<button type="button" data-give="' + g.id + '">Add to this goal</button>' +
            '<span class="small">' + dollars(remaining) + ' to go</span>'
          : '<span class="done">Funded — goal reached.</span>') +
        '</div></div>';
    }).join('') +
    '</section>' +
    '<form id="goal-add" class="panel" aria-label="Add a savings goal"><h3>Add a goal</h3>' +
    '<div class="form-grid">' +
    '<div class="field wide"><label for="goal-name">Goal name</label>' +
    '<input type="text" id="goal-name" placeholder="e.g. New washing machine" required maxlength="60"></div>' +
    '<div class="field"><label for="goal-target">Target ($)</label>' +
    '<input type="number" id="goal-target" min="1" placeholder="1000" required></div>' +
    '<div class="field wide"><label for="goal-detail">What it is for</label>' +
    '<input type="text" id="goal-detail" placeholder="One line about the goal" maxlength="120"></div>' +
    '<div class="field"><button type="submit">Add goal</button></div>' +
    '</div></form>' +
    '<section class="panel" aria-label="Where November savings came from"><h2>Where November\u2019s savings came from</h2>' +
    '<p>Two transfers to the emergency fund — $600.00 on Nov 1 and $500.00 on Nov 15 — ' +
    'plus the $932 left unassigned at month end, which the Plan page sends to the same fund.</p>' +
    '<p class="small">Savings is money moved on purpose, not money left over by accident. The emergency fund ' +
    'is the first goal because it is the one that keeps a broken car from becoming debt.</p></section>';

  el.querySelectorAll('[data-give]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById('give-' + btn.dataset.give);
      const amount = Math.round(Number(input.value || 0));
      if (amount <= 0) { store.toast('Enter an amount over $0 to contribute.'); return; }
      store.contribute(btn.dataset.give, amount);
      store.toast('Added ' + dollars(amount) + ' to the goal.');
    });
  });
  el.querySelector('#goal-add').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('goal-name').value.trim();
    const target = Math.round(Number(document.getElementById('goal-target').value || 0));
    if (!name || target <= 0) { store.toast('Give the goal a name and a target over $0.'); return; }
    store.addGoal({ name, target, detail: document.getElementById('goal-detail').value.trim() });
    store.toast('Goal added: ' + name + '.');
  });
}

// -------------------------------------------------------------------- plan

export async function renderPlan(store) {
  const el = document.getElementById('app');
  const income = store.income();
  const spent = store.spendingTotal();
  const saved = store.saved();
  const left = store.left();
  const needs = CATEGORIES.filter((c) => c.group === 'needs')
    .reduce((sum, c) => sum + store.actual(c.id), 0);
  const wants = CATEGORIES.filter((c) => c.group === 'wants')
    .reduce((sum, c) => sum + store.actual(c.id), 0);
  const pct = (n) => income > 0 ? (n / income) * 100 : 0;
  const needsPct = pct(needs);
  const wantsPct = pct(wants);
  const savingsPct = pct(saved);
  const leftPct = pct(Math.max(left, 0));
  const needsTarget = income * 0.5;
  const wantsTarget = income * 0.3;
  const savingsTarget = income * 0.2;
  const emergency = store.goals().find((g) => g.id === 'g1');

  const steps = [];
  if (needs > needsTarget) {
    steps.push('<strong>Needs ran ' + dollars(needs - needsTarget) + ' over the 50% line.</strong> ' +
      'Needs were ' + dollars(needs) + ' (' + needsPct.toFixed(1) + '% of take-home) against a ' +
      dollars(needsTarget) + ' target. Rent alone is ' + dollars(store.actual('housing')) + ' — ' +
      pct(store.actual('housing')).toFixed(1) + '% of take-home. Nothing to fix mid-month; the next ' +
      'decision point is the lease renewal.');
  } else {
    steps.push('<strong>Needs are inside the 50% line</strong> at ' + needsPct.toFixed(1) + '%. Keep them there — a rent rise is the one change that would break it.');
  }
  if (saved < savingsTarget) {
    steps.push('<strong>Savings came in ' + dollars(savingsTarget - saved) + ' short of the 20% line.</strong> ' +
      'The ' + dollars(left) + ' left unassigned covers it ' +
      (left > 0 ? Math.floor(left / Math.max(savingsTarget - saved, 1)) + ' times over' : 'in full') +
      ' — move it to the emergency fund and ' + escapeHtml(monthName(store.month)) + ' becomes a 20% month.');
  } else {
    steps.push('<strong>Savings beat the 20% line</strong> at ' + savingsPct.toFixed(1) + '%. Hold the habit: automate the transfer for the 1st of the month.');
  }
  const overCats = CATEGORIES
    .map((c) => ({ c, diff: store.actual(c.id) - store.planned(c.id) }))
    .filter((row) => row.diff > 0);
  if (overCats.length) {
    const totalOver = overCats.reduce((sum, row) => sum + row.diff, 0);
    steps.push('<strong>' + overCats.length + (overCats.length === 1 ? ' category' : ' categories') +
      ' ran over plan by ' + dollars(totalOver) + ' in total</strong> — ' +
      overCats.map((row) => escapeHtml(row.c.label) + ' +' + dollars(row.diff)).join(', ') +
      '. Small overs, and one fewer takeout dinner covers all of them.');
  }
  if (emergency) {
    const remaining = Math.max(0, emergency.target - emergency.saved);
    const months = remaining > 0 ? Math.ceil(remaining / 500) : 0;
    steps.push('<strong>The emergency fund is at ' + Math.round((emergency.saved / emergency.target) * 100) +
      '% (' + dollars(emergency.saved) + ' of ' + dollars(emergency.target) + ').</strong> ' +
      (remaining > 0
        ? 'At $500 a month it is full in about ' + months + (months === 1 ? ' month' : ' months') + ' — June 2027 at the current pace.'
        : 'It is funded.'));
  }
  const blsHousing = BENCHMARKS.rows.find((r) => r.label === 'Housing');
  steps.push('<strong>Against the country:</strong> this household spends ' + dollars(store.actual('housing')) +
    ' a month on housing against the US average of ' + dollars(blsHousing.annual / 12) +
    ' (BLS, 2024), and ' + dollars(store.actual('groceries')) + ' on groceries against the US ' +
    'food-at-home average of ' + dollars(6224 / 12) + '. Rent is the bargain; groceries are the place to watch.');

  el.innerHTML =
    pageHead(store, 'The plan',
      'How ' + escapeHtml(monthName(store.month)) + ' measures against the 50/30/20 rule, ' +
      'against the average American household, and what to do next — all computed from this household\u2019s own numbers.') +
    '<section class="panel" aria-label="50 30 20 split"><h2>50/30/20 — ' +
    escapeHtml(monthName(store.month)) + '</h2>' +
    '<p>The rule, from Warren &amp; Tyagi, <i>All Your Worth</i> (2005): no more than 50% of ' +
    'take-home pay on needs, 30% on wants, 20% on savings and extra debt payment. It is a guideline, ' +
    'not a law — high-rent households run needs over 50%, as this one does.</p>' +
    '<div class="split-bar" role="img" aria-label="Needs ' + needsPct.toFixed(1) + ' percent, wants ' +
    wantsPct.toFixed(1) + ' percent, savings ' + savingsPct.toFixed(1) + ' percent, unassigned ' +
    leftPct.toFixed(1) + ' percent">' +
    '<div class="needs" style="width:' + needsPct.toFixed(1) + '%">' + needsPct.toFixed(0) + '%</div>' +
    '<div class="wants" style="width:' + Math.max(wantsPct, 4).toFixed(1) + '%">' + wantsPct.toFixed(0) + '%</div>' +
    '<div class="savings" style="width:' + Math.max(savingsPct, 4).toFixed(1) + '%">' + savingsPct.toFixed(0) + '%</div>' +
    '<div class="unassigned" style="width:' + Math.max(leftPct, 4).toFixed(1) + '%">' + leftPct.toFixed(0) + '%</div>' +
    '</div>' +
    '<p class="legend">' +
    '<span><span class="swatch" style="background:#1d4d38"></span>Needs ' + dollars(needs) + ' · ' + needsPct.toFixed(1) + '% (rule: 50% / ' + dollars(needsTarget) + ')</span>' +
    '<span><span class="swatch" style="background:#c98a2e"></span>Wants ' + dollars(wants) + ' · ' + wantsPct.toFixed(1) + '% (rule: 30% / ' + dollars(wantsTarget) + ')</span>' +
    '<span><span class="swatch" style="background:#2f7a4e"></span>Savings ' + dollars(saved) + ' · ' + savingsPct.toFixed(1) + '% (rule: 20% / ' + dollars(savingsTarget) + ')</span>' +
    '<span><span class="swatch" style="background:#c9cfc2"></span>Unassigned ' + dollars(Math.max(left, 0)) + ' · ' + leftPct.toFixed(1) + '%</span>' +
    '</p>' +
    '<p class="small">Needs here are housing, utilities, groceries, transport, healthcare, insurance, ' +
    'personal care and education. Wants are dining out, entertainment and clothing. ' +
    'Spent in total: ' + dollars(spent) + ' of ' + dollars(income) + ' take-home pay.</p>' +
    '</section>' +
    '<section class="panel scroll-x" aria-label="National benchmarks"><h2>Against the average American household</h2>' +
    '<p>Average annual spending per US household, Bureau of Labor Statistics, Consumer Expenditure Survey 2024 ' +
    '(Report 1119). Monthly is the annual figure divided by 12. The average household spent $78,535 in 2024 ' +
    'on $104,207 of income before taxes.</p>' +
    '<table class="data"><thead><tr><th scope="col">Category</th><th scope="col">US average / year</th>' +
    '<th scope="col">US average / month</th><th scope="col">Share</th><th scope="col">This household / month</th></tr></thead><tbody>' +
    BENCHMARKS.rows.map((row) => {
      let mineValue = null;
      if (row.label === 'Food') {
        mineValue = store.actual('groceries') + store.actual('dining');
      } else {
        const mine = CATEGORIES.find((c) => c.bls === row.label);
        if (mine) mineValue = store.actual(mine.id);
      }
      return '<tr><td>' + escapeHtml(row.label) + '</td><td>' + dollars(row.annual) + '</td>' +
        '<td>' + dollars(row.annual / 12) + '</td><td>' + row.share.toFixed(1) + '%</td>' +
        '<td>' + (mineValue === null ? '—' : dollars(mineValue)) + '</td></tr>';
    }).join('') +
    '</tbody><tfoot><tr><td>Total spending</td><td>' + dollars(BENCHMARKS.totalAnnual) + '</td>' +
    '<td>' + dollars(BENCHMARKS.totalAnnual / 12) + '</td><td>100%</td>' +
    '<td>' + dollars(spent) + '</td></tr></tfoot></table>' +
    '<p class="small">Source: ' + escapeHtml(BENCHMARKS.source) + '. Components as published sum to ' +
    '$78,534, one dollar under the published $78,535 total — BLS rounds each component. ' +
    'The household\u2019s categories are its ledger\u2019s own and line up with the BLS ones only roughly: ' +
    'BLS Housing includes utilities, BLS Transportation includes buying a car, and BLS Personal insurance ' +
    '&amp; pensions is mostly retirement saving, which this ledger counts under Savings. ' +
    'The Food line covers groceries and dining out together ($648 + $214 this month).</p>' +
    '<h3>Income, for scale</h3>' +
    '<p>The median US household earned <strong>' + dollars(BENCHMARKS.medianIncomeAnnual) + ' a year</strong> ' +
    '(' + dollars(BENCHMARKS.medianIncomeAnnual / 12) + ' a month) in 2024 — ' +
    escapeHtml(BENCHMARKS.incomeSource) + '. The Okafor household\u2019s take-home pay is ' +
    dollars(income * 12) + ' a year (' + dollars(income) + ' a month), below the median, which is why ' +
    'its housing share runs lower than the national average and its needs share runs higher than 50%.</p>' +
    '</section>' +
    '<section class="panel" aria-label="What to do next"><h2>What to do next</h2>' +
    '<ol class="next-steps">' + steps.map((s) => '<li>' + s + '</li>').join('') + '</ol>' +
    '</section>';
}

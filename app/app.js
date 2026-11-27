// NestEgg app: hash routing, the four views, and every control on the page.
// Views: #/ dashboard, #/transactions, #/budgets, #/goals.
// All figures come from NestEggData; every change is saved to localStorage.

const Data = window.NestEggData;
const Chart = window.NestEggChart;

let state = Data.loadState();
let txSearch = '';
let txCategory = 'all';
let txType = 'all';

const viewEl = document.getElementById('view');

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function monthTransactions(month) {
  return state.transactions.filter((t) => Data.monthOf(t.date) === month);
}

function monthTotals(month) {
  let income = 0;
  let spending = 0;
  for (const t of monthTransactions(month)) {
    if (t.amount >= 0) income += t.amount;
    else spending += -t.amount;
  }
  return { income, spending, remaining: income - spending };
}

function spendByCategory(month) {
  const totals = {};
  for (const t of monthTransactions(month)) {
    if (t.amount < 0) totals[t.category] = (totals[t.category] || 0) + -t.amount;
  }
  return Data.CATEGORIES.map((c) => ({
    key: c.key,
    label: c.label,
    color: c.color,
    value: totals[c.key] || 0,
  }));
}

function monthNavHtml() {
  return (
    `<div class="month-nav">` +
    `<button type="button" class="btn secondary small" data-action="prev-month" aria-label="Previous month">← Prev</button>` +
    `<span class="month-label">${esc(Data.monthLabel(state.month))}</span>` +
    `<button type="button" class="btn secondary small" data-action="next-month" aria-label="Next month">Next →</button>` +
    `<span class="form-note">Seeded data covers September–November 2026; other months start empty.</span>` +
    `</div>`
  );
}

function budgetBarHtml(spent, limit) {
  const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
  const width = Math.min(100, pct);
  const tone = pct > 100 ? 'over' : pct >= 85 ? 'near' : '';
  const left = limit - spent;
  const leftText =
    left >= 0
      ? `${Data.money(left)} left`
      : `${Data.money(-left)} over`;
  return (
    `<div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${pct}% of budget used">` +
    `<span class="${tone}" style="width:${width}%"></span></div>` +
    `<div class="bar-row"><span class="spent">${Data.money(spent)} spent · ${pct}%</span>` +
    `<span class="left ${left < 0 ? 'over' : ''}">${leftText}</span></div>`
  );
}

function renderDashboard() {
  const totals = monthTotals(state.month);
  const rate = totals.income > 0 ? Math.round((totals.remaining / totals.income) * 100) : 0;
  const segments = spendByCategory(state.month);
  const recent = monthTransactions(state.month)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);
  const topBudgets = Data.CATEGORIES.map((c) => {
    const spent = segments.find((s) => s.key === c.key)?.value || 0;
    return { ...c, spent };
  })
    .sort((a, b) => b.spent / b.budget - a.spent / a.budget)
    .slice(0, 4);

  const over = topBudgets.filter((b) => b.spent > b.budget).length;
  const tip =
    over > 0
      ? `<div class="tip"><strong>Heads up:</strong> ${over} categor${over === 1 ? 'y is' : 'ies are'} over budget this month. Look at Budgets to move money around before the month ends.</div>`
      : `<div class="tip"><strong>On track:</strong> every category is inside its limit so far in ${esc(Data.monthLabel(state.month))}. ${Data.money(totals.remaining)} is still unspent.</div>`;

  viewEl.innerHTML =
    `<div class="page-head"><h1>Good evening, Wijaya family</h1>` +
    `<p>Here is where the household budget stands this month.</p></div>` +
    monthNavHtml() +
    `<div class="stats">` +
    `<div class="stat"><div class="label">Income</div><div class="value good">${Data.money(totals.income)}</div><div class="note">3 paychecks &amp; freelance</div></div>` +
    `<div class="stat"><div class="label">Spending</div><div class="value">${Data.money(totals.spending)}</div><div class="note">${monthTransactions(state.month).filter((t) => t.amount < 0).length} expenses</div></div>` +
    `<div class="stat"><div class="label">Remaining</div><div class="value ${totals.remaining < 0 ? 'bad' : 'good'}">${Data.money(totals.remaining)}</div><div class="note">to save or spend</div></div>` +
    `<div class="stat"><div class="label">Savings rate</div><div class="value ${rate >= 20 ? 'good' : 'warn'}">${rate}%</div><div class="note">of income unspent</div></div>` +
    `</div>` +
    tip +
    `<div class="grid-2">` +
    `<section class="card"><h2>Where the money went</h2>` +
    `<div class="donut-wrap">${Chart.donutChart(segments, 180)}${Chart.legendList(segments)}</div>` +
    `<p class="form-note"><a href="#/transactions">See every transaction →</a></p></section>` +
    `<section class="card"><h2>Budgets to watch</h2>` +
    topBudgets
      .map(
        (b) =>
          `<div class="budget-item"><div class="head"><span class="name">${esc(b.label)}</span>` +
          `<span class="limit">limit ${Data.money(b.budget)}</span></div>${budgetBarHtml(b.spent, b.budget)}</div>`,
      )
      .join('') +
    `<p class="form-note"><a href="#/budgets">Manage all budgets →</a></p></section>` +
    `</div>` +
    `<section class="card"><h2>Latest transactions</h2>` +
    (recent.length === 0
      ? `<p class="empty">No transactions in ${esc(Data.monthLabel(state.month))} yet. Add the first one below.</p>`
      : `<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>` +
        recent
          .map(
            (t) =>
              `<tr><td>${esc(t.date)}</td><td><span class="desc">${esc(t.description)}</span></td>` +
              `<td>${t.category === 'income' ? `<span class="cat-chip">${esc(Data.INCOME_LABEL)}</span>` : `<span class="cat-chip">${esc(Data.categoryByKey(t.category).label)}</span>`}</td>` +
              `<td class="num ${t.amount >= 0 ? 'pos' : 'neg'}">${t.amount >= 0 ? '+' : ''}${Data.money(t.amount)}</td></tr>`,
          )
          .join('') +
        `</tbody></table>`) +
    `<p class="form-note"><a href="#/transactions">All transactions →</a></p></section>`;
}

function renderTransactions() {
  const all = monthTransactions(state.month)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const shown = all.filter((t) => {
    if (txCategory !== 'all' && t.category !== txCategory) return false;
    if (txType === 'income' && t.amount < 0) return false;
    if (txType === 'expense' && t.amount >= 0) return false;
    if (txSearch && !t.description.toLowerCase().includes(txSearch.toLowerCase())) return false;
    return true;
  });
  const totals = monthTotals(state.month);

  viewEl.innerHTML =
    `<div class="page-head"><h1>Transactions</h1>` +
    `<p>${esc(Data.monthLabel(state.month))}: ${Data.money(totals.income)} in, ${Data.money(totals.spending)} out.</p></div>` +
    monthNavHtml() +
    `<section class="card"><h2>Add a transaction</h2>` +
    `<form id="add-form"><div class="row">` +
    `<div class="field"><label for="f-date">Date</label><input id="f-date" name="date" type="date" value="${state.month}-15" required></div>` +
    `<div class="field grow"><label for="f-desc">Description</label><input id="f-desc" name="description" type="text" placeholder="e.g. Weekly groceries — GreenMart" maxlength="80" required></div>` +
    `<div class="field"><label for="f-cat">Category</label><select id="f-cat" name="category">` +
    Data.CATEGORIES.map((c) => `<option value="${c.key}">${esc(c.label)}</option>`).join('') +
    `<option value="income">Income</option></select></div>` +
    `<div class="field"><label for="f-type">Type</label><select id="f-type" name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></div>` +
    `<div class="field"><label for="f-amount">Amount ($)</label><input id="f-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>` +
    `</div><button type="submit" class="btn">Add transaction</button> ` +
    `<span class="form-note" id="add-note"></span></form></section>` +
    `<section class="card"><h2>All transactions</h2>` +
    `<div class="filters">` +
    `<div class="field"><label for="f-search">Search</label><input id="f-search" type="search" placeholder="Search descriptions…" value="${esc(txSearch)}"></div>` +
    `<div class="field"><label for="f-filter-cat">Category</label><select id="f-filter-cat"><option value="all">All categories</option>` +
    Data.CATEGORIES.map((c) => `<option value="${c.key}" ${txCategory === c.key ? 'selected' : ''}>${esc(c.label)}</option>`).join('') +
    `<option value="income" ${txCategory === 'income' ? 'selected' : ''}>Income</option></select></div>` +
    `<div class="field"><label for="f-filter-type">Type</label><select id="f-filter-type">` +
    `<option value="all" ${txType === 'all' ? 'selected' : ''}>Income &amp; expenses</option>` +
    `<option value="income" ${txType === 'income' ? 'selected' : ''}>Income only</option>` +
    `<option value="expense" ${txType === 'expense' ? 'selected' : ''}>Expenses only</option></select></div>` +
    `</div>` +
    (shown.length === 0
      ? `<p class="empty">Nothing matches these filters in ${esc(Data.monthLabel(state.month))}.</p>`
      : `<table><thead><tr><th>Date</th><th>What</th><th class="hide-phone">Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>` +
        shown
          .map(
            (t) =>
              `<tr><td>${esc(t.date)}</td><td><span class="desc">${esc(t.description)}</span></td>` +
              `<td class="hide-phone">${t.category === 'income' ? `<span class="cat-chip">${esc(Data.INCOME_LABEL)}</span>` : `<span class="cat-chip">${esc(Data.categoryByKey(t.category).label)}</span>`}</td>` +
              `<td class="num ${t.amount >= 0 ? 'pos' : 'neg'}">${t.amount >= 0 ? '+' : ''}${Data.money(t.amount)}</td>` +
              `<td class="num"><button type="button" class="icon-btn" data-action="delete-tx" data-id="${esc(t.id)}">Delete</button></td></tr>`,
          )
          .join('') +
        `</tbody></table>`) +
    `<p class="form-note">${shown.length} of ${all.length} transactions shown.</p></section>`;

  document.getElementById('add-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    const date = form.date.value;
    const description = form.description.value.trim();
    const kind = form.kind.value;
    const amount = Number(form.amount.value);
    const category = kind === 'income' ? 'income' : form.category.value;
    const note = document.getElementById('add-note');
    if (!date || !description || !Number.isFinite(amount) || amount <= 0) {
      note.textContent = 'Fill in every field with a valid amount.';
      return;
    }
    state.transactions.push({
      id: `user-${Date.now()}`,
      date,
      description,
      category,
      amount: kind === 'income' ? amount : -amount,
    });
    if (Data.monthOf(date) !== state.month) state.month = Data.monthOf(date);
    Data.saveState(state);
    render();
    document.getElementById('add-note').textContent = '';
  });
  document.getElementById('f-search').addEventListener('input', (event) => {
    txSearch = event.target.value;
    renderTransactionsListOnly();
  });
  document.getElementById('f-filter-cat').addEventListener('change', (event) => {
    txCategory = event.target.value;
    render();
  });
  document.getElementById('f-filter-type').addEventListener('change', (event) => {
    txType = event.target.value;
    render();
  });
}

function renderTransactionsListOnly() {
  // Re-render the whole view but keep the search box focused with its text.
  const active = document.activeElement && document.activeElement.id === 'f-search';
  const cursor = active ? document.getElementById('f-search').selectionStart : null;
  render();
  if (active) {
    const box = document.getElementById('f-search');
    box.focus();
    if (cursor !== null) box.setSelectionRange(cursor, cursor);
  }
}

function renderBudgets() {
  const segments = spendByCategory(state.month);
  const totalLimit = Data.CATEGORIES.reduce((sum, c) => sum + (state.budgets[c.key] || 0), 0);
  const totalSpent = segments.reduce((sum, s) => sum + s.value, 0);
  const rows = Data.CATEGORIES.map((c) => ({
    ...c,
    limit: state.budgets[c.key] || 0,
    spent: segments.find((s) => s.key === c.key)?.value || 0,
  }));

  viewEl.innerHTML =
    `<div class="page-head"><h1>Budgets</h1>` +
    `<p>Monthly limits for ${esc(Data.monthLabel(state.month))}. ${Data.money(totalSpent)} of ${Data.money(totalLimit)} spent so far.</p></div>` +
    monthNavHtml() +
    `<section class="card"><h2>Category limits</h2>` +
    rows
      .map(
        (b) =>
          `<div class="budget-item"><div class="head"><span class="name"><span class="dot" style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${b.color};margin-right:6px"></span>${esc(b.label)}</span>` +
          `<span class="limit">limit ${Data.money(b.limit)}</span></div>` +
          budgetBarHtml(b.spent, b.limit) +
          `<form class="limit-form" data-category="${b.key}"><div class="row" style="margin:8px 0 0">` +
          `<div class="field" style="max-width:180px"><label for="limit-${b.key}">Monthly limit ($)</label>` +
          `<input id="limit-${b.key}" name="limit" type="number" min="0" step="1" value="${b.limit}" required></div>` +
          `<div class="field" style="flex:0 0 auto;justify-content:flex-end"><button type="submit" class="btn secondary small">Save limit</button></div>` +
          `</div></form></div>`,
      )
      .join('') +
    `<p class="form-note">Limits are monthly and shared across months; spending is counted for the month shown above.</p></section>`;

  viewEl.querySelectorAll('.limit-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = Number(form.limit.value);
      if (!Number.isFinite(value) || value < 0) return;
      state.budgets[form.dataset.category] = Math.round(value);
      Data.saveState(state);
      render();
    });
  });
}

function renderGoals() {
  const totalSaved = state.goals.reduce((sum, g) => sum + g.saved, 0);
  const totalTarget = state.goals.reduce((sum, g) => sum + g.target, 0);

  viewEl.innerHTML =
    `<div class="page-head"><h1>Savings goals</h1>` +
    `<p>${Data.money(totalSaved)} saved toward ${Data.money(totalTarget)} across ${state.goals.length} goals.</p></div>` +
    `<section class="card"><h2>Your goals</h2>` +
    state.goals
      .map((g) => {
        const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
        return (
          `<div class="goal"><div class="head"><span class="name">${esc(g.name)}</span>` +
          `<span class="target">${Data.money(g.saved)} of ${Data.money(g.target)} · ${pct}%</span></div>` +
          `<div class="bar"><span style="width:${Math.min(100, pct)}%"></span></div>` +
          `<form class="fund-form" data-goal="${esc(g.id)}"><div class="add-funds">` +
          `<input name="amount" type="number" min="0.01" step="0.01" placeholder="Add $…" aria-label="Amount to add to ${esc(g.name)}" required>` +
          `<button type="submit" class="btn small">Add funds</button>` +
          `</div></form></div>`
        );
      })
      .join('') +
    `</section>` +
    `<section class="card"><h2>Start a new goal</h2>` +
    `<form id="goal-form"><div class="row">` +
    `<div class="field grow"><label for="g-name">Goal name</label><input id="g-name" name="name" type="text" placeholder="e.g. New washing machine" maxlength="60" required></div>` +
    `<div class="field"><label for="g-target">Target ($)</label><input id="g-target" name="target" type="number" min="1" step="1" placeholder="500" required></div>` +
    `</div><button type="submit" class="btn">Create goal</button></form></section>`;

  viewEl.querySelectorAll('.fund-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(form.amount.value);
      if (!Number.isFinite(amount) || amount <= 0) return;
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (goal) goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      Data.saveState(state);
      render();
    });
  });
  document.getElementById('goal-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    const name = form.name.value.trim();
    const target = Number(form.target.value);
    if (!name || !Number.isFinite(target) || target <= 0) return;
    state.goals.push({ id: `goal-${Date.now()}`, name, target: Math.round(target), saved: 0 });
    Data.saveState(state);
    render();
  });
}

function setActiveNav(route) {
  document.querySelectorAll('.main-nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === route);
  });
}

function render() {
  const hash = window.location.hash || '#/';
  const route = hash.replace(/^#\/?/, '').split('/')[0] || 'dashboard';
  if (route === 'transactions') {
    setActiveNav('transactions');
    renderTransactions();
  } else if (route === 'budgets') {
    setActiveNav('budgets');
    renderBudgets();
  } else if (route === 'goals') {
    setActiveNav('goals');
    renderGoals();
  } else {
    setActiveNav('dashboard');
    renderDashboard();
  }
  window.scrollTo(0, 0);
}

viewEl.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'prev-month') {
    state.month = Data.shiftMonth(state.month, -1);
    Data.saveState(state);
    render();
  } else if (action === 'next-month') {
    state.month = Data.shiftMonth(state.month, 1);
    Data.saveState(state);
    render();
  } else if (action === 'delete-tx') {
    const tx = state.transactions.find((t) => t.id === button.dataset.id);
    if (tx && window.confirm(`Delete "${tx.description}" (${Data.money(tx.amount)})?`)) {
      state.transactions = state.transactions.filter((t) => t.id !== button.dataset.id);
      Data.saveState(state);
      render();
    }
  }
});

document.getElementById('reset-demo').addEventListener('click', () => {
  if (window.confirm('Reset all data back to the seeded demo figures?')) {
    state = Data.resetState();
    txSearch = '';
    txCategory = 'all';
    txType = 'all';
    render();
  }
});

window.addEventListener('hashchange', render);
render();

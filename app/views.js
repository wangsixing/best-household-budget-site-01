// HomeLedger views: one render function per page. Each returns HTML for
// the #view container; main.js wires up the buttons and forms afterwards.
// All numbers come from store.js, so every page agrees with every other.

import { drawCategoryBars, drawDonut, drawMonthBars } from './charts.js';
import {
  categoryById, formatDate, household, money, moneyWhole, spentByCategory,
  state, totalIncome, totalSpent,
} from './store.js';

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function progressBar(percent, color) {
  const capped = Math.min(percent, 100);
  const over = percent > 100;
  return '<div class="bar" role="img" aria-label="' + Math.round(percent) + ' percent of budget used">' +
    '<span class="' + (over ? 'bar-fill over' : 'bar-fill') + '" style="width:' + capped + '%;background:' + color + '"></span></div>';
}

function transactionRow(t) {
  const cat = categoryById(t.category);
  const isIncome = t.category === 'income';
  return '<li class="txn">' +
    '<span class="txn-dot" style="background:' + cat.color + '"></span>' +
    '<span class="txn-main"><strong>' + escapeHtml(t.description) + '</strong>' +
    '<small>' + formatDate(t.date) + ' · ' + escapeHtml(cat.name) + '</small></span>' +
    '<span class="txn-amount ' + (isIncome ? 'in' : 'out') + '">' + (isIncome ? '+' : '−') + money(t.amount) + '</span>' +
    '<button class="icon-btn" data-action="delete-txn" data-id="' + t.id + '" aria-label="Delete ' + escapeHtml(t.description) + '">×</button>' +
    '</li>';
}

function categoryOptions(selectedId) {
  return state.categories
    .map((c) => '<option value="' + c.id + '"' + (c.id === selectedId ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>')
    .join('');
}

function addTransactionForm() {
  return '<form class="card form-card" id="add-form">' +
    '<h3>Add a transaction</h3>' +
    '<label>Description<input name="description" type="text" required maxlength="80" placeholder="e.g. GreenMart weekly shop"></label>' +
    '<div class="form-row">' +
    '<label>Category<select name="category">' + categoryOptions('groceries') + '</select></label>' +
    '<label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label>' +
    '<label>Date<input name="date" type="date" value="2026-11-24" required></label>' +
    '</div>' +
    '<div class="form-row">' +
    '<label class="check"><input name="isIncome" type="checkbox"> This is money coming in</label>' +
    '<button class="btn" type="submit">Add to the budget</button>' +
    '</div>' +
    '<p class="form-note" id="add-note" aria-live="polite"></p>' +
    '</form>';
}

// --- Dashboard ----------------------------------------------------------------

export function renderDashboard() {
  const income = totalIncome();
  const spent = totalSpent();
  const left = income - spent;
  const saved = spentByCategory('savings');
  const savingsRate = income > 0 ? Math.round((saved / income) * 100) : 0;
  const recent = state.transactions.slice(0, 7);
  const topCategories = state.categories
    .filter((c) => c.id !== 'savings')
    .map((c) => ({ label: c.name, value: spentByCategory(c.id), color: c.color }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
  const biggest = state.transactions
    .filter((t) => t.category !== 'income')
    .reduce((a, b) => (b.amount > a.amount ? b : a), state.transactions[0]);

  return '<section class="hero">' +
    '<div><p class="eyebrow">' + escapeHtml(household.month) + ' · ' + escapeHtml(household.name) + '</p>' +
    '<h1>Your money, <span>at a glance.</span></h1>' +
    '<p class="lede">Income, spending, savings and goals for the whole household — ' +
    'kept in one place, updated the moment you add a transaction.</p>' +
    '<p class="hero-actions"><a class="btn" href="#/expenses">Add a transaction</a> ' +
    '<a class="btn ghost" href="#/reports">See November’s report</a></p></div>' +
    '<div class="hero-card"><p class="hero-label">Left to budget</p>' +
    '<p class="hero-big">' + money(left) + '</p>' +
    '<p class="hero-sub">of ' + money(income) + ' coming in this month</p>' +
    '<p class="hero-sub">Savings rate <strong>' + savingsRate + '%</strong> · Biggest single spend: ' +
    escapeHtml(biggest.description) + ' (' + money(biggest.amount) + ')</p></div>' +
    '</section>' +

    '<section class="stat-grid">' +
    '<div class="stat"><p>Money in</p><strong>' + money(income) + '</strong><small>3 income sources</small></div>' +
    '<div class="stat"><p>Money out</p><strong>' + money(spent) + '</strong><small>across ' + state.transactions.filter((t) => t.category !== 'income').length + ' transactions</small></div>' +
    '<div class="stat"><p>Into savings</p><strong>' + money(saved) + '</strong><small>' + savingsRate + '% of income</small></div>' +
    '<div class="stat"><p>Goals funded</p><strong>' + moneyWhole(state.goals.reduce((s, g) => s + g.saved, 0)) + '</strong><small>across ' + state.goals.length + ' savings goals</small></div>' +
    '</section>' +

    '<section class="two-col">' +
    '<div class="card"><h2>Where November’s money went</h2>' +
    '<canvas id="donut" aria-label="Donut chart of spending by category"></canvas>' +
    '<ul class="legend">' + topCategories.map((c) =>
      '<li><span class="swatch" style="background:' + c.color + '"></span>' + escapeHtml(c.label) +
      '<strong>' + money(c.value) + '</strong></li>').join('') + '</ul>' +
    '<p><a href="#/categories">See every category and its budget →</a></p></div>' +
    '<div class="card"><h2>Latest transactions</h2>' +
    '<ul class="txn-list">' + recent.map(transactionRow).join('') + '</ul>' +
    '<p><a href="#/expenses">All ' + state.transactions.length + ' transactions →</a></p></div>' +
    '</section>' +

    '<section class="card goals-preview"><h2>Savings goals</h2>' +
    '<div class="goal-grid">' + state.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return '<div class="goal-mini"><p><strong>' + escapeHtml(g.name) + '</strong><span>' + moneyWhole(g.saved) + ' of ' + moneyWhole(g.target) + '</span></p>' +
        progressBar(pct, g.color) + '<small>' + pct + '% there</small></div>';
    }).join('') + '</div>' +
    '<p><a href="#/goals">Open savings goals →</a></p></section>';
}

export function drawDashboardCharts() {
  const canvas = document.getElementById('donut');
  if (!canvas) return;
  const slices = state.categories
    .filter((c) => c.id !== 'savings')
    .map((c) => ({ label: c.name, value: spentByCategory(c.id), color: c.color }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  drawDonut(canvas, slices);
}

// --- Income -------------------------------------------------------------------

export function renderIncome() {
  const income = totalIncome();
  const rows = state.incomeSources.map((s) =>
    '<tr><td><strong>' + escapeHtml(s.source) + '</strong><br><small>' + escapeHtml(s.detail) + '</small></td>' +
    '<td class="num">' + money(s.amount) + '</td></tr>').join('');
  const paychecks = state.transactions.filter((t) => t.category === 'income');
  return '<section class="page-head"><h1>Income</h1>' +
    '<p class="lede">Everything the household earns in November 2026 — ' + money(income) + ' in all, ' +
    'from ' + state.incomeSources.length + ' sources. Every payday below is a real transaction you can delete or add to.</p></section>' +
    '<section class="two-col">' +
    '<div class="card"><h2>Income sources</h2>' +
    '<table class="table"><thead><tr><th>Source</th><th class="num">Per month</th></tr></thead>' +
    '<tbody>' + rows + '</tbody>' +
    '<tfoot><tr><td><strong>Total income</strong></td><td class="num"><strong>' + money(income) + '</strong></td></tr></tfoot></table>' +
    '<p class="muted">Maya’s salary arrives in two halves; Daniel’s freelance work is invoiced per client. ' +
    'The market stall is the family’s Saturday project.</p></div>' +
    '<div class="card"><h2>Paydays this month</h2>' +
    '<ul class="txn-list">' + paychecks.map(transactionRow).join('') + '</ul>' +
    '<p class="muted">Add a new payday or a one-off payment from the form on the Expenses page — ' +
    'tick “money coming in” and it lands here.</p></div>' +
    '</section>';
}

// --- Expenses -----------------------------------------------------------------

export function renderExpenses(filterCategory) {
  const list = filterCategory
    ? state.transactions.filter((t) => t.category === filterCategory)
    : state.transactions;
  const shownSpent = list.filter((t) => t.category !== 'income').reduce((s, t) => s + t.amount, 0);
  const chips = ['<a class="chip' + (!filterCategory ? ' active' : '') + '" href="#/expenses">All</a>']
    .concat(state.categories.map((c) =>
      '<a class="chip' + (filterCategory === c.id ? ' active' : '') + '" href="#/expenses/' + c.id + '">' + escapeHtml(c.name) + '</a>'))
    .join('');
  return '<section class="page-head"><h1>Expenses &amp; transactions</h1>' +
    '<p class="lede">Every dollar in and out this month, newest first. ' +
    (filterCategory ? 'Showing ' + escapeHtml(categoryById(filterCategory).name) + ' only — ' : '') +
    money(shownSpent) + ' spent in this view.</p></section>' +
    addTransactionForm() +
    '<section class="card"><h2>Filter by category</h2><p class="chips">' + chips + '</p></section>' +
    '<section class="card"><h2>' + (filterCategory ? escapeHtml(categoryById(filterCategory).name) : 'All transactions') +
    ' <span class="count">' + list.length + '</span></h2>' +
    '<ul class="txn-list">' + (list.length ? list.map(transactionRow).join('') : '<li class="empty">Nothing here yet — add the first transaction above.</li>') + '</ul>' +
    '</section>';
}

// --- Categories ---------------------------------------------------------------

export function renderCategories() {
  const totalBudget = state.categories.reduce((s, c) => s + c.budget, 0);
  const spent = totalSpent();
  const rows = state.categories.map((c) => {
    const used = spentByCategory(c.id);
    const pct = c.budget > 0 ? Math.round((used / c.budget) * 100) : 0;
    const remaining = c.budget - used;
    return '<article class="cat-row">' +
      '<div class="cat-head"><span class="swatch" style="background:' + c.color + '"></span>' +
      '<div><h3>' + escapeHtml(c.name) + '</h3><p class="muted">' + escapeHtml(c.note) + '</p></div>' +
      '<p class="cat-amounts"><strong>' + money(used) + '</strong> of ' + money(c.budget) + '</p></div>' +
      progressBar(pct, c.color) +
      '<div class="cat-foot"><span>' + pct + '% used · ' + (remaining >= 0 ? money(remaining) + ' left' : money(-remaining) + ' over budget') + '</span>' +
      '<form class="budget-form" data-category="' + c.id + '">' +
      '<label>Monthly budget $<input type="number" min="1" step="1" value="' + c.budget + '" aria-label="Monthly budget for ' + escapeHtml(c.name) + '"></label>' +
      '<button class="btn small" type="submit">Update</button></form></div>' +
      '</article>';
  }).join('');
  return '<section class="page-head"><h1>Categories &amp; budgets</h1>' +
    '<p class="lede">November’s plan is ' + money(totalBudget) + ' across ' + state.categories.length + ' categories, ' +
    'and ' + money(spent) + ' of it is spent. Change any budget below — the bars, the dashboard and the reports update at once.</p></section>' +
    '<section class="cat-list">' + rows + '</section>';
}

// --- Goals --------------------------------------------------------------------

export function renderGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const toGo = g.target - g.saved;
    return '<article class="card goal-card">' +
      '<h3>' + escapeHtml(g.name) + '</h3><p class="muted">' + escapeHtml(g.detail) + '</p>' +
      '<p class="goal-big">' + moneyWhole(g.saved) + ' <span>of ' + moneyWhole(g.target) + '</span></p>' +
      progressBar(pct, g.color) +
      '<p class="goal-meta">' + pct + '% saved · ' + moneyWhole(toGo) + ' to go</p>' +
      '<form class="goal-form" data-goal="' + g.id + '">' +
      '<label>Add to this goal $<input type="number" min="1" step="1" required placeholder="50" aria-label="Amount to add to ' + escapeHtml(g.name) + '"></label>' +
      '<button class="btn small" type="submit">Add savings</button></form>' +
      '</article>';
  }).join('');
  return '<section class="page-head"><h1>Savings goals</h1>' +
    '<p class="lede">The household is saving for four things at once — ' + moneyWhole(totalSaved) + ' put aside ' +
    'toward ' + moneyWhole(totalTarget) + ' of goals. Add to any goal below and watch its bar move.</p></section>' +
    '<section class="goal-grid big">' + cards + '</section>' +
    '<section class="card tip"><h2>How the Riveras save</h2>' +
    '<p>On the 5th of every month, ' + money(900) + ' moves to savings before anything else is spent — ' +
    'the “pay yourself first” rule. What is left after the bills is split between the goals above, ' +
    'with the emergency fund first until it reaches ' + moneyWhole(6000) + '.</p></section>';
}

// --- Reports ------------------------------------------------------------------

export function renderReports() {
  const income = totalIncome();
  const spent = totalSpent();
  const saved = spentByCategory('savings');
  const savingsRate = income > 0 ? Math.round((saved / income) * 100) : 0;
  const byCategory = state.categories
    .filter((c) => c.id !== 'savings')
    .map((c) => ({ label: c.name, value: spentByCategory(c.id), color: c.color }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  const top = byCategory[0];
  const october = state.history.find((m) => m.month === 'Oct 2026');
  const change = october ? Math.round(((spent - october.spent) / october.spent) * 100) : 0;
  const rows = byCategory.map((c) =>
    '<tr><td><span class="swatch" style="background:' + c.color + '"></span> ' + escapeHtml(c.label) + '</td>' +
    '<td class="num">' + money(c.value) + '</td>' +
    '<td class="num">' + Math.round((c.value / spent) * 100) + '%</td></tr>').join('');
  return '<section class="page-head"><h1>Monthly report — November 2026</h1>' +
    '<p class="lede">Six months of income against spending, every category ranked, and what the numbers mean for next month.</p></section>' +
    '<section class="stat-grid">' +
    '<div class="stat"><p>Income</p><strong>' + money(income) + '</strong><small>vs ' + money(october.income) + ' in October</small></div>' +
    '<div class="stat"><p>Spending</p><strong>' + money(spent) + '</strong><small>' + (change <= 0 ? Math.abs(change) + '% less than October' : change + '% more than October') + '</small></div>' +
    '<div class="stat"><p>Savings rate</p><strong>' + savingsRate + '%</strong><small>' + money(saved) + ' moved to savings</small></div>' +
    '<div class="stat"><p>Left over</p><strong>' + money(income - spent) + '</strong><small>unallocated at month end</small></div>' +
    '</section>' +
    '<section class="card"><h2>Income vs spending — last six months</h2>' +
    '<canvas id="month-bars" aria-label="Bar chart of income and spending for the last six months"></canvas>' +
    '<p class="legend-line"><span class="swatch" style="background:#1d4d3b"></span> Income &nbsp; <span class="swatch" style="background:#c2703d"></span> Spending</p></section>' +
    '<section class="two-col">' +
    '<div class="card"><h2>Spending by category</h2>' +
    '<canvas id="cat-bars" aria-label="Bar chart of spending by category"></canvas></div>' +
    '<div class="card"><h2>Category table</h2>' +
    '<table class="table"><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table></div>' +
    '</section>' +
    '<section class="card"><h2>What November tells us</h2><ul class="insights">' +
    '<li><strong>' + escapeHtml(top.label) + ' is the biggest cost</strong> at ' + money(top.value) + ' — ' +
    Math.round((top.value / spent) * 100) + '% of everything the household spent. Rent is fixed, so the lever is elsewhere.</li>' +
    '<li><strong>Spending fell ' + Math.abs(change) + '% from October</strong> (' + money(october.spent) + ' to ' + money(spent) + '), ' +
    'mostly because dining out and entertainment stayed inside their budgets this month.</li>' +
    '<li><strong>The savings rate is ' + savingsRate + '%.</strong> Keeping it above 10% puts the emergency fund at its ' +
    moneyWhole(6000) + ' target by February.</li>' +
    '<li><strong>' + money(income - spent) + ' is unallocated.</strong> Moving half of it to the beach-trip goal would finish that goal two months early.</li>' +
    '</ul></section>';
}

export function drawReportCharts() {
  const bars = document.getElementById('month-bars');
  if (bars) drawMonthBars(bars, state.history);
  const cats = document.getElementById('cat-bars');
  if (cats) {
    const rows = state.categories
      .filter((c) => c.id !== 'savings')
      .map((c) => ({ label: c.name, value: spentByCategory(c.id), color: c.color }))
      .filter((c) => c.value > 0)
      .sort((a, b) => b.value - a.value);
    drawCategoryBars(cats, rows);
  }
}

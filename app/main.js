// HomeLedger router and wiring: hash routes for the six pages, one place
// where every button and form is handled, and a redraw after each change
// so the numbers on screen always match the saved state.

import { addToGoal, addTransaction, deleteTransaction, resetState, saveState, setCategoryBudget } from './store.js';
import {
  drawDashboardCharts, drawReportCharts, renderCategories, renderDashboard,
  renderExpenses, renderGoals, renderIncome, renderReports,
} from './views.js';

const view = document.getElementById('view');
const navLinks = Array.from(document.querySelectorAll('.nav-link'));
let pendingNote = '';

function currentRoute() {
  const hash = window.location.hash || '#/';
  const parts = hash.replace(/^#\/?/, '').split('/');
  return { page: parts[0] || '', filter: parts[1] || '' };
}

function render() {
  const { page, filter } = currentRoute();
  let html = '';
  let draw = null;
  if (page === 'income') html = renderIncome();
  else if (page === 'expenses') html = renderExpenses(filter || '');
  else if (page === 'categories') html = renderCategories();
  else if (page === 'goals') html = renderGoals();
  else if (page === 'reports') { html = renderReports(); draw = drawReportCharts; }
  else { html = renderDashboard(); draw = drawDashboardCharts; }
  view.innerHTML = html;
  if (draw) draw();
  if (pendingNote) {
    const noteEl = document.getElementById('add-note');
    if (noteEl) noteEl.textContent = pendingNote;
    pendingNote = '';
  }
  navLinks.forEach((link) => {
    const target = link.getAttribute('href').replace(/^#\/?/, '').split('/')[0];
    link.classList.toggle('active', target === page || (target === '' && page === ''));
  });
  window.scrollTo(0, 0);
}

view.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  if (form.id === 'add-form') {
    const data = new FormData(form);
    const description = String(data.get('description') || '');
    const amount = Number(data.get('amount'));
    const date = String(data.get('date') || '2026-11-24');
    let category = String(data.get('category') || 'groceries');
    if (data.get('isIncome')) category = 'income';
    if (!description || !(amount > 0)) {
      const noteEl = document.getElementById('add-note');
      if (noteEl) noteEl.textContent = 'Please fill in a description and an amount above zero.';
      return;
    }
    addTransaction(description, category, amount, date);
    pendingNote = 'Added “' + description + '” — ' + (category === 'income' ? 'money in' : 'money out') + '.';
    render();
    return;
  }
  if (form.classList.contains('budget-form')) {
    const input = form.querySelector('input');
    const ok = setCategoryBudget(form.dataset.category, Number(input.value));
    if (ok) render();
    return;
  }
  if (form.classList.contains('goal-form')) {
    const input = form.querySelector('input');
    const ok = addToGoal(form.dataset.goal, Number(input.value));
    if (ok) render();
  }
});

view.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action="delete-txn"]');
  if (!button) return;
  if (deleteTransaction(button.dataset.id)) render();
});

document.getElementById('reset-demo').addEventListener('click', () => {
  resetState();
  render();
});

window.addEventListener('hashchange', render);
render();

// HomeLedger state: the seed data from data.js, kept in localStorage so
// anything the household adds or changes survives a reload. All money
// totals on every page are computed from this one store.

import { CATEGORIES, HOUSEHOLD, INCOME_SOURCES, MONTHLY_HISTORY, SAVINGS_GOALS, TRANSACTIONS } from './data.js';

const STORAGE_KEY = 'homeledger-v1';

function seedState() {
  return {
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    categories: CATEGORIES.map((c) => ({ ...c })),
    incomeSources: INCOME_SOURCES.map((s) => ({ ...s })),
    goals: SAVINGS_GOALS.map((g) => ({ ...g })),
    history: MONTHLY_HISTORY.map((m) => ({ ...m })),
  };
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) return parsed;
    }
  } catch (error) {
    // A damaged save falls back to the seed data rather than a blank page.
  }
  return seedState();
}

export const state = loadState();
export const household = HOUSEHOLD;

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    // Private browsing can refuse storage; the page still works in memory.
  }
}

export function resetState() {
  const fresh = seedState();
  state.transactions = fresh.transactions;
  state.categories = fresh.categories;
  state.incomeSources = fresh.incomeSources;
  state.goals = fresh.goals;
  state.history = fresh.history;
  saveState();
}

export function money(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyWhole(amount) {
  return '$' + amount.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function totalIncome() {
  return state.transactions
    .filter((t) => t.category === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpent() {
  return state.transactions
    .filter((t) => t.category !== 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory(categoryId) {
  return state.transactions
    .filter((t) => t.category === categoryId)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function categoryById(categoryId) {
  return state.categories.find((c) => c.id === categoryId) || { name: 'Income', color: '#1d4d3b' };
}

export function addTransaction(description, categoryId, amount, date) {
  const entry = {
    id: 'u' + Date.now().toString(36),
    date: date || '2026-11-24',
    description: description.trim(),
    category: categoryId,
    amount: Math.round(amount * 100) / 100,
  };
  state.transactions.unshift(entry);
  saveState();
  return entry;
}

export function deleteTransaction(id) {
  const index = state.transactions.findIndex((t) => t.id === id);
  if (index !== -1) {
    state.transactions.splice(index, 1);
    saveState();
    return true;
  }
  return false;
}

export function setCategoryBudget(categoryId, budget) {
  const category = state.categories.find((c) => c.id === categoryId);
  if (category && budget > 0) {
    category.budget = Math.round(budget * 100) / 100;
    saveState();
    return true;
  }
  return false;
}

export function addToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (goal && amount > 0) {
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    saveState();
    return true;
  }
  return false;
}

export function formatDate(isoDate) {
  const parts = isoDate.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
}

// Seed data for HomeLedger: the Rivera household's November 2026 budget.
// Every figure on the site is computed from these three lists, so the
// dashboard, categories, goals and reports always agree with each other.
// Amounts are in US dollars. Editing and adding entries in the browser
// updates the same lists and saves them to localStorage.

export const HOUSEHOLD = {
  name: 'The Rivera Household',
  members: 'Maya & Daniel Rivera, Sofia (9) and Leo (6)',
  month: 'November 2026',
  monthKey: '2026-11',
};

export const INCOME_SOURCES = [
  { id: 'inc-salary', source: 'Maya — teaching salary', detail: 'Paid on the 1st and 15th', amount: 4850 },
  { id: 'inc-freelance', source: 'Daniel — freelance design', detail: 'Three client invoices this month', amount: 1620 },
  { id: 'inc-side', source: 'Weekend market stall', detail: 'Sofia and Leo help sell jam', amount: 380 },
];

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', budget: 1850, color: '#1d4d3b', note: 'Rent, due on the 1st' },
  { id: 'groceries', name: 'Groceries', budget: 720, color: '#2e7d5b', note: 'Weekly shop at GreenMart' },
  { id: 'utilities', name: 'Utilities', budget: 310, color: '#3b82a0', note: 'Electric, water, internet, phones' },
  { id: 'transport', name: 'Transport', budget: 380, color: '#7a6a3f', note: 'Fuel, bus passes, insurance' },
  { id: 'dining', name: 'Dining out', budget: 240, color: '#c2703d', note: 'One family meal out a week' },
  { id: 'health', name: 'Health', budget: 220, color: '#8a5a83', note: 'Pharmacy, dentist, gym' },
  { id: 'entertainment', name: 'Entertainment', budget: 180, color: '#b8452f', note: 'Streaming, films, outings' },
  { id: 'clothing', name: 'Clothing', budget: 150, color: '#5b6b8c', note: 'Seasonal clothes for the kids' },
  { id: 'kids', name: 'Kids & school', budget: 260, color: '#a08c2e', note: 'Lunches, books, trips' },
  { id: 'savings', name: 'Savings transfer', budget: 900, color: '#1d4d3b', note: 'Moved to savings on the 5th' },
  { id: 'misc', name: 'Everything else', budget: 140, color: '#8a8a7a', note: 'Household odds and ends' },
];

// November 2026 transactions, newest first. Category totals:
// housing 1850.00, groceries 690.50, utilities 305.60, transport 329.50,
// dining 177.20, health 150.40, entertainment 125.99, clothing 144.49,
// kids 173.15, savings 900.00, misc 99.30 — spending 4,946.13 in all.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-24', description: 'GreenMart weekly shop', category: 'groceries', amount: 142.35 },
  { id: 't02', date: '2026-11-23', description: 'Bus passes — December', category: 'transport', amount: 96.00 },
  { id: 't03', date: '2026-11-22', description: 'Family pizza night', category: 'dining', amount: 41.20 },
  { id: 't04', date: '2026-11-21', description: 'School field trip — Leo', category: 'kids', amount: 35.00 },
  { id: 't05', date: '2026-11-20', description: 'Pharmacy — vitamins', category: 'health', amount: 36.40 },
  { id: 't06', date: '2026-11-19', description: 'Fuel — Shell station', category: 'transport', amount: 45.00 },
  { id: 't07', date: '2026-11-18', description: 'GreenMart weekly shop', category: 'groceries', amount: 98.20 },
  { id: 't08', date: '2026-11-17', description: 'Cinema — family film', category: 'entertainment', amount: 42.00 },
  { id: 't09', date: '2026-11-16', description: 'Art supplies — Sofia', category: 'kids', amount: 27.40 },
  { id: 't10', date: '2026-11-15', description: 'Maya — payday (2nd half)', category: 'income', amount: 2425.00 },
  { id: 't11', date: '2026-11-15', description: 'Daniel — invoice, Bright Studio', category: 'income', amount: 640.00 },
  { id: 't12', date: '2026-11-14', description: 'Winter coats — Sofia & Leo', category: 'clothing', amount: 89.99 },
  { id: 't13', date: '2026-11-13', description: 'GreenMart weekly shop', category: 'groceries', amount: 176.40 },
  { id: 't14', date: '2026-11-12', description: 'Dentist copay — Daniel', category: 'health', amount: 85.00 },
  { id: 't15', date: '2026-11-11', description: 'Lunch out — Maya & Daniel', category: 'dining', amount: 34.50 },
  { id: 't16', date: '2026-11-10', description: 'Electric bill — City Power', category: 'utilities', amount: 128.40 },
  { id: 't17', date: '2026-11-09', description: 'School lunches — November', category: 'kids', amount: 62.00 },
  { id: 't18', date: '2026-11-08', description: 'Concert tickets — folk night', category: 'entertainment', amount: 68.00 },
  { id: 't19', date: '2026-11-07', description: 'GreenMart weekly shop', category: 'groceries', amount: 87.65 },
  { id: 't20', date: '2026-11-06', description: 'Haircuts — Daniel & Leo', category: 'misc', amount: 32.00 },
  { id: 't21', date: '2026-11-05', description: 'Transfer to savings account', category: 'savings', amount: 900.00 },
  { id: 't22', date: '2026-11-05', description: 'Daniel — invoice, Northwind Cafe', category: 'income', amount: 540.00 },
  { id: 't23', date: '2026-11-04', description: 'Water bill', category: 'utilities', amount: 46.20 },
  { id: 't24', date: '2026-11-04', description: 'Takeaway — tacos', category: 'dining', amount: 28.90 },
  { id: 't25', date: '2026-11-03', description: 'School books — Sofia', category: 'kids', amount: 48.75 },
  { id: 't26', date: '2026-11-03', description: 'Internet — monthly', category: 'utilities', amount: 79.00 },
  { id: 't27', date: '2026-11-02', description: 'Fuel — Shell station', category: 'transport', amount: 38.50 },
  { id: 't28', date: '2026-11-02', description: 'Gym membership — Maya', category: 'health', amount: 29.00 },
  { id: 't29', date: '2026-11-02', description: 'GreenMart weekly shop', category: 'groceries', amount: 121.10 },
  { id: 't30', date: '2026-11-01', description: 'Rent — November', category: 'housing', amount: 1850.00 },
  { id: 't31', date: '2026-11-01', description: 'Maya — payday (1st half)', category: 'income', amount: 2425.00 },
  { id: 't32', date: '2026-11-01', description: 'Car insurance — monthly', category: 'transport', amount: 132.00 },
  { id: 't33', date: '2026-11-01', description: 'Streaming — November', category: 'entertainment', amount: 15.99 },
  { id: 't34', date: '2026-11-01', description: 'Mobile phones — both lines', category: 'utilities', amount: 52.00 },
  { id: 't35', date: '2026-11-01', description: 'Hardware store — shelf brackets', category: 'misc', amount: 42.30 },
  { id: 't36', date: '2026-11-01', description: 'Birthday gift — Grandma', category: 'misc', amount: 25.00 },
  { id: 't37', date: '2026-11-01', description: 'Cafe breakfast — Saturday', category: 'dining', amount: 19.85 },
  { id: 't38', date: '2026-11-01', description: 'GreenMart weekly shop', category: 'groceries', amount: 64.80 },
  { id: 't39', date: '2026-11-01', description: 'Parking — town centre', category: 'transport', amount: 18.00 },
  { id: 't40', date: '2026-11-01', description: 'Daniel — invoice, Fern Bakery', category: 'income', amount: 440.00 },
  { id: 't41', date: '2026-11-01', description: 'Market stall — Saturday sales', category: 'income', amount: 380.00 },
  { id: 't42', date: '2026-11-01', description: 'School shoes — Leo', category: 'clothing', amount: 54.50 },
  { id: 't43', date: '2026-11-01', description: 'Takeaway — noodles', category: 'dining', amount: 52.75 },
];

export const SAVINGS_GOALS = [
  { id: 'g1', name: 'Emergency fund', detail: 'Three months of essentials, for peace of mind', saved: 4200, target: 6000, color: '#1d4d3b' },
  { id: 'g2', name: 'Family beach trip', detail: 'A week by the sea next summer', saved: 1350, target: 2400, color: '#3b82a0' },
  { id: 'g3', name: 'New car deposit', detail: 'Replace the old hatchback in 2027', saved: 2800, target: 8000, color: '#c2703d' },
  { id: 'g4', name: 'Kids’ college fund', detail: 'A little each month for Sofia and Leo', saved: 1650, target: 5000, color: '#8a5a83' },
];

// Six months of income and spending, for the reports chart.
export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', income: 6720, spent: 5310 },
  { month: 'Jul 2026', income: 6810, spent: 5480 },
  { month: 'Aug 2026', income: 6690, spent: 5620 },
  { month: 'Sep 2026', income: 6850, spent: 5190 },
  { month: 'Oct 2026', income: 6920, spent: 5340 },
  { month: 'Nov 2026', income: 6850, spent: 4946 },
];

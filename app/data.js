// NestEgg data: the Wijaya household's real figures, seeded for
// September–November 2026, plus the localStorage store the site reads and
// writes. Amounts are US dollars; income is positive, spending negative.

const STORE_KEY = 'nestegg-v1';

const CATEGORIES = [
  { key: 'housing', label: 'Housing', color: '#2563eb', budget: 1450 },
  { key: 'groceries', label: 'Groceries', color: '#16a34a', budget: 620 },
  { key: 'transport', label: 'Transport', color: '#d97706', budget: 310 },
  { key: 'utilities', label: 'Utilities', color: '#0891b2', budget: 240 },
  { key: 'dining', label: 'Dining Out', color: '#db2777', budget: 180 },
  { key: 'entertainment', label: 'Entertainment', color: '#7c3aed', budget: 120 },
  { key: 'health', label: 'Health', color: '#dc2626', budget: 150 },
  { key: 'education', label: 'Education', color: '#4f46e5', budget: 200 },
  { key: 'shopping', label: 'Shopping', color: '#ea580c', budget: 160 },
  { key: 'other', label: 'Other', color: '#64748b', budget: 100 },
];

const INCOME_LABEL = 'Income';

function seedTransactions() {
  // [date, description, category, amount]
  const rows = [
    // September 2026
    ['2026-09-02', 'Salary — Andi Wijaya', 'income', 3400],
    ['2026-09-02', 'Salary — Sari Wijaya', 'income', 1450],
    ['2026-09-03', 'Rent — Maple Court Apt 4B', 'housing', -1450],
    ['2026-09-05', 'Weekly groceries — GreenMart', 'groceries', -142.75],
    ['2026-09-08', 'Electric bill — City Power', 'utilities', -91.2],
    ['2026-09-10', 'Fuel — Shell station', 'transport', -48.0],
    ['2026-09-12', 'Groceries — GreenMart', 'groceries', -156.4],
    ['2026-09-14', 'Internet — FiberNet', 'utilities', -59.0],
    ['2026-09-16', 'Dentist — Maya check-up', 'health', -85.0],
    ['2026-09-18', 'Freelance illustration', 'income', 180],
    ['2026-09-19', 'Groceries — GreenMart', 'groceries', -138.9],
    ['2026-09-21', 'Bus passes (2)', 'transport', -64.0],
    ['2026-09-23', 'School supplies — Maya', 'education', -52.3],
    ['2026-09-25', 'Dinner — Rasa Nusantara', 'dining', -54.6],
    ['2026-09-26', 'Groceries — GreenMart', 'groceries', -127.3],
    ['2026-09-28', 'Water bill', 'utilities', -36.4],
    // October 2026
    ['2026-10-02', 'Salary — Andi Wijaya', 'income', 3400],
    ['2026-10-02', 'Salary — Sari Wijaya', 'income', 1450],
    ['2026-10-01', 'Rent — Maple Court Apt 4B', 'housing', -1450],
    ['2026-10-03', 'Weekly groceries — GreenMart', 'groceries', -151.1],
    ['2026-10-06', 'Electric bill — City Power', 'utilities', -94.75],
    ['2026-10-08', 'Fuel — Shell station', 'transport', -55.0],
    ['2026-10-10', 'Groceries — GreenMart', 'groceries', -144.85],
    ['2026-10-12', 'Internet — FiberNet', 'utilities', -59.0],
    ['2026-10-15', 'Piano lessons — Maya', 'education', -120.0],
    ['2026-10-17', 'Groceries — GreenMart', 'groceries', -129.6],
    ['2026-10-19', 'Bus passes (2)', 'transport', -64.0],
    ['2026-10-21', 'Pharmacy — vitamins', 'health', -32.4],
    ['2026-10-23', 'Dinner — Rasa Nusantara', 'dining', -48.9],
    ['2026-10-24', 'Groceries — GreenMart', 'groceries', -139.2],
    ['2026-10-26', 'Movie night — family', 'entertainment', -42.0],
    ['2026-10-28', 'Water bill', 'utilities', -33.8],
    ['2026-10-30', 'Winter jackets — kids', 'shopping', -89.5],
    // November 2026 (the month in progress)
    ['2026-11-03', 'Salary — Andi Wijaya', 'income', 3400],
    ['2026-11-03', 'Salary — Sari Wijaya', 'income', 1450],
    ['2026-11-14', 'Freelance logo design', 'income', 320],
    ['2026-11-01', 'Rent — Maple Court Apt 4B', 'housing', -1450],
    ['2026-11-02', 'Weekly groceries — GreenMart', 'groceries', -148.2],
    ['2026-11-05', 'Electric bill — City Power', 'utilities', -86.4],
    ['2026-11-07', 'Bus passes (2)', 'transport', -64.0],
    ['2026-11-09', 'Groceries — GreenMart', 'groceries', -132.55],
    ['2026-11-11', 'Internet — FiberNet', 'utilities', -59.0],
    ['2026-11-13', 'Dinner — Rasa Nusantara', 'dining', -46.8],
    ['2026-11-15', 'Pharmacy — cold medicine', 'health', -28.5],
    ['2026-11-16', 'Groceries — GreenMart', 'groceries', -121.4],
    ['2026-11-18', 'Fuel — Shell station', 'transport', -52.0],
    ['2026-11-20', 'School books — Maya', 'education', -74.25],
    ['2026-11-21', 'Movie night — family', 'entertainment', -38.0],
    ['2026-11-23', 'Groceries — GreenMart', 'groceries', -118.9],
    ['2026-11-25', 'Water bill', 'utilities', -34.6],
    ['2026-11-26', 'New shoes — Andi', 'shopping', -59.99],
  ];
  return rows.map((row, i) => ({
    id: `seed-${i + 1}`,
    date: row[0],
    description: row[1],
    category: row[2],
    amount: row[3],
  }));
}

function seedState() {
  const budgets = {};
  for (const category of CATEGORIES) budgets[category.key] = category.budget;
  return {
    month: '2026-11',
    transactions: seedTransactions(),
    budgets,
    goals: [
      { id: 'goal-1', name: 'Emergency fund', target: 5000, saved: 3250 },
      { id: 'goal-2', name: 'Family vacation — Bali', target: 1200, saved: 640 },
      { id: 'goal-3', name: 'New laptop for Sari', target: 900, saved: 410 },
    ],
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

function saveState(state) {
  window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

function categoryByKey(key) {
  return CATEGORIES.find((c) => c.key === key) || { key, label: key, color: '#64748b', budget: 0 };
}

function monthLabel(month) {
  const [year, m] = month.split('-').map(Number);
  return new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function shiftMonth(month, delta) {
  const [year, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(year, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

function money(amount) {
  const sign = amount < 0 ? '-' : '';
  return `${sign}$${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function monthOf(date) {
  return String(date).slice(0, 7);
}

window.NestEggData = {
  CATEGORIES,
  INCOME_LABEL,
  loadState,
  saveState,
  resetState,
  seedState,
  categoryByKey,
  monthLabel,
  shiftMonth,
  money,
  monthOf,
};

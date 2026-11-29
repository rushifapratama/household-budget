// HomeLedger data: the Rahma family's own records for November 2026.
// Every figure is real and consistent: each category's "spent" is the sum of
// that category's transactions below, so the dashboard, budgets and reports
// always agree. Stored in localStorage; edits persist on this device.
(function (global) {
  'use strict';

  var STORAGE_KEY = 'homeledger-v1';

  var SEED = {
    household: 'The Rahma Family',
    month: 'November 2026',
    members: ['Andi', 'Sari', 'Dimas (9)', 'Nadia (6)'],
    categories: [
      { id: 'housing', name: 'Housing', budget: 1150, color: '#1b4d2e' },
      { id: 'groceries', name: 'Groceries', budget: 700, color: '#2f7d32' },
      { id: 'dining', name: 'Dining Out', budget: 300, color: '#b45309' },
      { id: 'kids', name: 'Kids & School', budget: 300, color: '#7c3aed' },
      { id: 'utilities', name: 'Utilities', budget: 260, color: '#1d4ed8' },
      { id: 'transport', name: 'Transport', budget: 250, color: '#0f766e' },
      { id: 'home', name: 'Home & Garden', budget: 250, color: '#65a30d' },
      { id: 'health', name: 'Health', budget: 200, color: '#be185d' },
      { id: 'personal', name: 'Personal', budget: 180, color: '#a16207' },
      { id: 'entertainment', name: 'Entertainment', budget: 150, color: '#c2410c' },
      { id: 'clothing', name: 'Clothing', budget: 120, color: '#475569' },
      { id: 'gifts', name: 'Gifts', budget: 100, color: '#db2777' },
      { id: 'subscriptions', name: 'Subscriptions', budget: 80, color: '#0891b2' }
    ],
    income: [
      { id: 'i1', date: '2026-11-01', source: 'Salary — Andi (PT Cakra)', amount: 3850 },
      { id: 'i2', date: '2026-11-05', source: 'Salary — Sari (school admin)', amount: 1250 },
      { id: 'i3', date: '2026-11-18', source: 'Freelance design — Sari', amount: 140 }
    ],
    transactions: [
      { id: 't1', date: '2026-11-01', desc: 'Monthly rent', category: 'housing', amount: 1150.00 },
      { id: 't2', date: '2026-11-01', desc: 'Weekly shop — FreshMart', category: 'groceries', amount: 68.40 },
      { id: 't3', date: '2026-11-01', desc: 'Cloud storage — 200 GB', category: 'subscriptions', amount: 12.99 },
      { id: 't4', date: '2026-11-02', desc: 'Family dinner — Warung Sari', category: 'dining', amount: 42.50 },
      { id: 't5', date: '2026-11-02', desc: 'Fuel — Shell', category: 'transport', amount: 45.00 },
      { id: 't6', date: '2026-11-02', desc: 'News — Daily Post', category: 'subscriptions', amount: 9.99 },
      { id: 't7', date: '2026-11-03', desc: 'School fees — Dimas', category: 'kids', amount: 120.00 },
      { id: 't8', date: '2026-11-03', desc: 'Weekly shop — FreshMart', category: 'groceries', amount: 54.20 },
      { id: 't9', date: '2026-11-04', desc: 'Streaming — MoviePlus', category: 'entertainment', amount: 15.99 },
      { id: 't10', date: '2026-11-05', desc: 'Pharmacy — vitamins', category: 'health', amount: 58.00 },
      { id: 't11', date: '2026-11-05', desc: 'Toll — Cikampek', category: 'transport', amount: 22.00 },
      { id: 't12', date: '2026-11-05', desc: 'Fitness app', category: 'subscriptions', amount: 15.99 },
      { id: 't13', date: '2026-11-06', desc: 'Weekly shop — FreshMart + household', category: 'groceries', amount: 92.15 },
      { id: 't14', date: '2026-11-06', desc: 'Electricity — PLN', category: 'utilities', amount: 86.40 },
      { id: 't15', date: '2026-11-06', desc: 'Garden tools', category: 'home', amount: 86.00 },
      { id: 't16', date: '2026-11-07', desc: 'Lunch out — Kopi Pagi', category: 'dining', amount: 36.75 },
      { id: 't17', date: '2026-11-07', desc: 'Haircut — Andi', category: 'personal', amount: 48.00 },
      { id: 't18', date: '2026-11-08', desc: 'Fuel — Pertamina', category: 'transport', amount: 38.50 },
      { id: 't19', date: '2026-11-08', desc: 'School shoes — Dimas', category: 'clothing', amount: 52.00 },
      { id: 't20', date: '2026-11-09', desc: 'Top-up — FreshMart', category: 'groceries', amount: 47.80 },
      { id: 't21', date: '2026-11-09', desc: 'Water — PDAM', category: 'utilities', amount: 42.30 },
      { id: 't22', date: '2026-11-10', desc: 'Cinema — family movie night', category: 'entertainment', amount: 28.50 },
      { id: 't23', date: '2026-11-10', desc: 'School books', category: 'kids', amount: 64.50 },
      { id: 't24', date: '2026-11-11', desc: 'Takeaway — Noodle House', category: 'dining', amount: 28.90 },
      { id: 't25', date: '2026-11-11', desc: 'Kids learning app', category: 'subscriptions', amount: 11.99 },
      { id: 't26', date: '2026-11-12', desc: 'Weekly shop — FreshMart', category: 'groceries', amount: 83.60 },
      { id: 't27', date: '2026-11-12', desc: 'Internet — home fibre', category: 'utilities', amount: 59.00 },
      { id: 't28', date: '2026-11-13', desc: 'Dentist — Sari check-up', category: 'health', amount: 45.00 },
      { id: 't29', date: '2026-11-13', desc: 'Plants & soil', category: 'home', amount: 74.50 },
      { id: 't30', date: '2026-11-14', desc: 'Bus passes — kids', category: 'transport', amount: 18.50 },
      { id: 't31', date: '2026-11-14', desc: 'Haircut — Dimas', category: 'personal', amount: 36.50 },
      { id: 't32', date: '2026-11-15', desc: 'Weekly shop — FreshMart', category: 'groceries', amount: 61.25 },
      { id: 't33', date: '2026-11-15', desc: 'Stationery & supplies', category: 'kids', amount: 45.00 },
      { id: 't34', date: '2026-11-16', desc: 'Birthday dinner — Resto Taman', category: 'dining', amount: 54.20 },
      { id: 't35', date: '2026-11-16', desc: 'Birthday gift — Grandma', category: 'gifts', amount: 45.00 },
      { id: 't36', date: '2026-11-17', desc: 'Streaming — MusicWave', category: 'entertainment', amount: 19.99 },
      { id: 't37', date: '2026-11-18', desc: 'Weekly shop — FreshMart', category: 'groceries', amount: 74.90 },
      { id: 't38', date: '2026-11-18', desc: 'Password manager', category: 'subscriptions', amount: 13.04 },
      { id: 't39', date: '2026-11-19', desc: 'Fuel — Shell', category: 'transport', amount: 41.00 },
      { id: 't40', date: '2026-11-19', desc: 'Work shirt — Andi', category: 'clothing', amount: 36.00 },
      { id: 't41', date: '2026-11-20', desc: 'Gas — LPG refill', category: 'utilities', amount: 26.30 },
      { id: 't42', date: '2026-11-21', desc: 'Weekly shop — FreshMart', category: 'groceries', amount: 39.55 },
      { id: 't43', date: '2026-11-21', desc: 'Lunch out — Kopi Pagi', category: 'dining', amount: 31.40 },
      { id: 't44', date: '2026-11-21', desc: 'Tap repair — plumber', category: 'home', amount: 49.50 },
      { id: 't45', date: '2026-11-22', desc: 'Clinic — Andi flu visit', category: 'health', amount: 39.00 },
      { id: 't46', date: '2026-11-23', desc: 'Board game — ToyStore', category: 'entertainment', amount: 31.52 },
      { id: 't47', date: '2026-11-24', desc: 'Weekly shop — FreshMart', category: 'groceries', amount: 58.30 },
      { id: 't48', date: '2026-11-24', desc: 'Football club fee', category: 'kids', amount: 34.50 },
      { id: 't49', date: '2026-11-25', desc: 'Parking — mall', category: 'transport', amount: 21.00 },
      { id: 't50', date: '2026-11-25', desc: 'Salon — Sari', category: 'personal', amount: 47.50 },
      { id: 't51', date: '2026-11-26', desc: 'Family dinner — Warung Sari', category: 'dining', amount: 44.25 },
      { id: 't52', date: '2026-11-27', desc: 'Top-up — FreshMart', category: 'groceries', amount: 31.85 },
      { id: 't53', date: '2026-11-28', desc: 'Gift — neighbour’s baby', category: 'gifts', amount: 45.00 }
    ],
    goals: [
      { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4250, note: 'Six months of essentials, kept in a separate account.' },
      { id: 'g2', name: 'Family vacation — Bandung', target: 2400, saved: 1180, note: 'Trip in March 2027: train, hotel and meals for four.' },
      { id: 'g3', name: 'New laptop — Sari', target: 1200, saved: 640, note: 'For freelance design work.' },
      { id: 'g4', name: 'Kids’ education fund', target: 10000, saved: 2300, note: 'A little every month, since 2024.' }
    ],
    bills: [
      { id: 'b1', name: 'Rent', amount: 1150.00, due: '2026-12-01', status: 'upcoming' },
      { id: 'b2', name: 'Streaming — MoviePlus', amount: 15.99, due: '2026-12-03', status: 'upcoming' },
      { id: 'b3', name: 'Electricity — PLN', amount: 86.40, due: '2026-12-05', status: 'upcoming' },
      { id: 'b4', name: 'Internet — home fibre', amount: 59.00, due: '2026-12-10', status: 'upcoming' },
      { id: 'b5', name: 'Water — PDAM', amount: 42.30, due: '2026-12-12', status: 'upcoming' },
      { id: 'b6', name: 'Phone — Sari', amount: 48.00, due: '2026-12-15', status: 'upcoming' },
      { id: 'b7', name: 'Home insurance', amount: 128.00, due: '2026-12-20', status: 'upcoming' },
      { id: 'b8', name: 'Rent — November', amount: 1150.00, due: '2026-11-01', status: 'paid' },
      { id: 'b9', name: 'Internet — November', amount: 59.00, due: '2026-11-12', status: 'paid' },
      { id: 'b10', name: 'Electricity — November', amount: 86.40, due: '2026-11-06', status: 'paid' },
      { id: 'b11', name: 'Water — November', amount: 42.30, due: '2026-11-09', status: 'paid' }
    ],
    history: [
      { month: 'Jun 2026', income: 5180, spent: 3940 },
      { month: 'Jul 2026', income: 5240, spent: 3720 },
      { month: 'Aug 2026', income: 5310, spent: 4120 },
      { month: 'Sep 2026', income: 5240, spent: 3580 },
      { month: 'Oct 2026', income: 5265, spent: 3610 },
      { month: 'Nov 2026', income: 5240, spent: 3486 }
    ]
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function load() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(SEED);
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions)) return clone(SEED);
      return parsed;
    } catch (e) {
      return clone(SEED);
    }
  }

  function save(data) {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* storage full or blocked */ }
  }

  function reset() {
    try { global.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    return clone(SEED);
  }

  function categoryById(data, id) {
    for (var i = 0; i < data.categories.length; i++) {
      if (data.categories[i].id === id) return data.categories[i];
    }
    return { id: id, name: id, budget: 0, color: '#475569' };
  }

  function totalIncome(data) {
    return data.income.reduce(function (sum, row) { return sum + row.amount; }, 0);
  }

  function totalSpent(data) {
    return data.transactions.reduce(function (sum, row) { return sum + row.amount; }, 0);
  }

  function spentByCategory(data) {
    var out = {};
    data.categories.forEach(function (c) { out[c.id] = 0; });
    data.transactions.forEach(function (t) {
      out[t.category] = (out[t.category] || 0) + t.amount;
    });
    return out;
  }

  function totalBudget(data) {
    return data.categories.reduce(function (sum, c) { return sum + c.budget; }, 0);
  }

  function money(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function money0(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  function shortDate(iso) {
    var parts = iso.split('-');
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
  }

  global.HomeLedgerData = {
    load: load, save: save, reset: reset,
    categoryById: categoryById,
    totalIncome: totalIncome, totalSpent: totalSpent,
    spentByCategory: spentByCategory, totalBudget: totalBudget,
    money: money, money0: money0, shortDate: shortDate
  };
})(typeof window !== 'undefined' ? window : globalThis);

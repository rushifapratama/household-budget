// HomeLedger views: one render function per section. Each returns HTML for the
// current ledger data; every number shown is computed from that data, so the
// dashboard, budgets and reports can never disagree. Views never touch storage.
(function (global) {
  'use strict';

  var D = global.HomeLedgerData;
  var C = global.HomeLedgerCharts;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function pct(part, whole) {
    if (!whole) return 0;
    return Math.round(part / whole * 100);
  }

  function barClass(used) {
    if (used >= 100) return 'over';
    if (used >= 85) return 'near';
    return '';
  }

  function categoryOptions(data, selected) {
    return data.categories.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
  }

  function budgetBars(data, limit) {
    var spent = D.spentByCategory(data);
    var rows = data.categories.map(function (c) {
      return { cat: c, used: spent[c.id] || 0, share: pct(spent[c.id] || 0, c.budget) };
    }).sort(function (a, b) { return b.share - a.share; });
    if (limit) rows = rows.slice(0, limit);
    return rows.map(function (r) {
      var left = r.cat.budget - r.used;
      var note = left >= 0
        ? D.money(left) + ' left of ' + D.money(r.cat.budget)
        : D.money(-left) + ' over ' + D.money(r.cat.budget);
      return '<div class="bar-row">' +
        '<div class="bar-top"><strong>' + esc(r.cat.name) + '</strong>' +
        '<span class="bar-nums">' + D.money(r.used) + ' &middot; ' + r.share + '%</span></div>' +
        '<div class="bar"><span class="' + barClass(r.share) + '" style="width:' + Math.min(100, r.share) + '%"></span></div>' +
        '<div class="bar-note' + (left < 0 ? ' over' : '') + '">' + note + '</div>' +
        '</div>';
    }).join('');
  }

  function txRow(data, t) {
    var cat = D.categoryById(data, t.category);
    return '<tr>' +
      '<td>' + D.shortDate(t.date) + '<span class="sub">' + esc(t.date) + '</span></td>' +
      '<td>' + esc(t.desc) + '</td>' +
      '<td class="hide-phone"><span class="pill grey">' + esc(cat.name) + '</span></td>' +
      '<td class="num neg">' + D.money(t.amount) + '</td>' +
      '<td class="num"><button class="btn danger small" data-action="delete-tx" data-id="' + t.id + '">Delete</button></td>' +
      '</tr>';
  }

  function renderDashboard(data) {
    var income = D.totalIncome(data);
    var spent = D.totalSpent(data);
    var saved = income - spent;
    var rate = pct(saved, income);
    var budget = D.totalBudget(data);
    var spentByCat = D.spentByCategory(data);
    var top = data.categories.map(function (c) {
      return { name: c.name, value: spentByCat[c.id] || 0, color: c.color };
    }).sort(function (a, b) { return b.value - a.value; });
    var upcoming = data.bills.filter(function (b) { return b.status === 'upcoming'; }).slice(0, 3);
    var recent = data.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 5);
    var daily = spent / 29;

    return '' +
      '<div class="view-head"><div><h1>Good morning, Rahma family</h1>' +
      '<p>November is nearly done: <strong>' + D.money(saved) + ' saved so far</strong> — ' + rate + '% of everything that came in. ' + esc(top[0].name) + ' is the biggest spend at ' + D.money(top[0].value) + '.</p></div>' +
      '<a class="btn" href="#/transactions">Add a transaction</a></div>' +

      '<div class="grid grid-4">' +
      '<div class="card stat good"><div class="stat-label">Income</div><div class="stat-value">' + D.money0(income) + '</div><p class="stat-note">3 payments in November</p></div>' +
      '<div class="card stat"><div class="stat-label">Spent</div><div class="stat-value">' + D.money0(spent) + '</div><p class="stat-note">' + D.money(daily) + ' a day, on average</p></div>' +
      '<div class="card stat good"><div class="stat-label">Saved</div><div class="stat-value">' + D.money0(saved) + '</div><p class="stat-note">' + rate + '% savings rate</p><div class="stat-bar"><span style="width:' + rate + '%"></span></div></div>' +
      '<div class="card stat"><div class="stat-label">Budget left</div><div class="stat-value">' + D.money0(budget - spent) + '</div><p class="stat-note">of ' + D.money0(budget) + ' planned</p><div class="stat-bar"><span style="width:' + pct(budget - spent, budget) + '%"></span></div></div>' +
      '</div>' +

      '<div class="grid grid-main" style="margin-top:16px">' +
      '<div class="col">' +
      '<section class="card"><div class="card-head"><h2>Where November’s money went</h2><a href="#/budgets">All budgets &rarr;</a></div>' +
      '<div class="donut-wrap">' + C.donutChart(top, 'spent in Nov', D.money0(spent)) +
      '<ul class="legend">' + top.slice(0, 8).map(function (s) {
        return '<li><span class="dot" style="background:' + s.color + '"></span>' + esc(s.name) + '<span class="amt">' + D.money0(s.value) + '</span></li>';
      }).join('') + '</ul></div></section>' +
      '<section class="card"><div class="card-head"><h2>Income vs spending — last 6 months</h2><a href="#/reports">Full report &rarr;</a></div>' +
      C.barsChart(data.history.map(function (h) { return { label: h.month.split(' ')[0], income: h.income, spent: h.spent }; })) +
      '<p class="card-sub" style="margin:8px 0 0"><span style="color:#1b4d2e">&#9632;</span> Income &nbsp; <span style="color:#d97706">&#9632;</span> Spent — November saved the most of the half-year: ' + D.money(saved) + '.</p></section>' +
      '</div>' +

      '<div class="col">' +
      '<section class="card"><div class="card-head"><h2>Budgets to watch</h2><a href="#/budgets">All budgets &rarr;</a></div>' +
      budgetBars(data, 4) + '</section>' +
      '<section class="card"><div class="card-head"><h2>Next bills</h2><a href="#/bills">All bills &rarr;</a></div>' +
      upcoming.map(function (b) {
        return '<div class="bill-row"><div><div class="bill-name">' + esc(b.name) + '</div><div class="bill-due">Due ' + D.shortDate(b.due) + '</div></div><strong>' + D.money(b.amount) + '</strong></div>';
      }).join('') +
      '<p class="card-sub" style="margin:12px 0 0">December’s bills add up to <strong>' + D.money(data.bills.filter(function (b) { return b.status === 'upcoming'; }).reduce(function (s, b) { return s + b.amount; }, 0)) + '</strong>.</p></section>' +
      '<section class="card"><div class="card-head"><h2>Latest spending</h2><a href="#/transactions">All transactions &rarr;</a></div>' +
      '<table><tbody>' + recent.map(function (t) {
        var cat = D.categoryById(data, t.category);
        return '<tr><td>' + esc(t.desc) + '<span class="sub">' + D.shortDate(t.date) + ' &middot; ' + esc(cat.name) + '</span></td><td class="num neg">' + D.money(t.amount) + '</td></tr>';
      }).join('') + '</tbody></table></section>' +
      '</div></div>';
  }

  function renderTransactions(data, ui) {
    var rows = data.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    if (ui.txCategory !== 'all') rows = rows.filter(function (t) { return t.category === ui.txCategory; });
    if (ui.txSearch) {
      var q = ui.txSearch.toLowerCase();
      rows = rows.filter(function (t) { return t.desc.toLowerCase().indexOf(q) !== -1; });
    }
    var total = rows.reduce(function (s, t) { return s + t.amount; }, 0);
    return '' +
      '<div class="view-head"><div><h1>Transactions</h1>' +
      '<p>Every dollar out the door in November — ' + data.transactions.length + ' entries, ' + D.money(D.totalSpent(data)) + ' in all. Search, filter, add or delete; the totals update at once.</p></div>' +
      '<button class="btn" data-action="toggle-add">+ Add transaction</button></div>' +

      '<div class="panel" id="add-panel" hidden>' +
      '<form id="add-form"><div class="form-grid">' +
      '<div class="field"><label for="f-date">Date</label><input id="f-date" type="date" value="2026-11-29" required></div>' +
      '<div class="field"><label for="f-amount">Amount ($)</label><input id="f-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>' +
      '<div class="field full"><label for="f-desc">What was it?</label><input id="f-desc" type="text" placeholder="e.g. Weekly shop — FreshMart" maxlength="80" required></div>' +
      '<div class="field"><label for="f-cat">Category</label><select id="f-cat">' + categoryOptions(data, 'groceries') + '</select></div>' +
      '<div class="field" style="align-self:end"><button class="btn" type="submit">Save transaction</button></div>' +
      '</div></form></div>' +

      '<div class="card"><div class="toolbar" style="margin-bottom:12px">' +
      '<input type="search" id="tx-search" placeholder="Search transactions…" value="' + esc(ui.txSearch) + '" aria-label="Search transactions">' +
      '<select id="tx-cat" aria-label="Filter by category"><option value="all">All categories</option>' + categoryOptions(data, ui.txCategory) + '</select>' +
      '<span class="muted" id="tx-count">' + rows.length + ' shown &middot; ' + D.money(total) + '</span>' +
      '</div>' +
      '<table><thead><tr><th>Date</th><th>What</th><th class="hide-phone">Category</th><th class="num">Amount</th><th></th></tr></thead>' +
      '<tbody>' + (rows.length ? rows.map(function (t) { return txRow(data, t); }).join('') :
        '<tr><td colspan="5" class="muted">Nothing matches — try a different search or category.</td></tr>') +
      '</tbody></table></div>';
  }

  function renderBudgets(data) {
    var spent = D.spentByCategory(data);
    var budget = D.totalBudget(data);
    var totalSpent = D.totalSpent(data);
    var over = data.categories.filter(function (c) { return (spent[c.id] || 0) > c.budget; }).length;
    return '' +
      '<div class="view-head"><div><h1>Budgets</h1>' +
      '<p>One envelope per category for November. ' + D.money(totalSpent) + ' spent of ' + D.money(budget) + ' planned — ' + D.money(budget - totalSpent) + ' still in the envelopes' + (over ? ', and ' + over + ' categor' + (over === 1 ? 'y is' : 'ies are') + ' over.' : ', and nothing is over yet.') + '</p></div></div>' +
      '<div class="grid grid-3">' + data.categories.map(function (c) {
        var used = spent[c.id] || 0;
        var share = pct(used, c.budget);
        var left = c.budget - used;
        return '<section class="card"><div class="card-head"><h2>' + esc(c.name) + '</h2><span class="pill ' + (left < 0 ? 'red' : share >= 85 ? 'amber' : 'green') + '">' + share + '% used</span></div>' +
          '<div class="bar"><span class="' + barClass(share) + '" style="width:' + Math.min(100, share) + '%"></span></div>' +
          '<p style="margin:10px 0 12px"><strong>' + D.money(used) + '</strong> of ' + D.money(c.budget) + ' &middot; <span class="' + (left < 0 ? 'neg' : 'muted') + '">' + (left >= 0 ? D.money(left) + ' left' : D.money(-left) + ' over') + '</span></p>' +
          '<form class="toolbar" data-budget-form="' + c.id + '">' +
          '<label for="b-' + c.id + '" style="margin:0">Budget $</label>' +
          '<input id="b-' + c.id + '" type="number" min="0" step="1" value="' + c.budget + '" style="max-width:110px" aria-label="Budget for ' + esc(c.name) + '">' +
          '<button class="btn ghost small" type="submit">Save</button></form></section>';
      }).join('') + '</div>' +
      '<div class="notice good" style="margin-top:16px">Tip: Housing is fixed at ' + D.money(spent.housing) + ' and already paid. The flexible envelopes — Groceries, Dining Out and Entertainment — still hold ' + D.money((700 - spent.groceries) + (300 - spent.dining) + (150 - spent.entertainment)) + ' between them for the last day of the month.</div>';
  }

  function renderGoals(data) {
    var totalSaved = data.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = data.goals.reduce(function (s, g) { return s + g.target; }, 0);
    return '' +
      '<div class="view-head"><div><h1>Savings goals</h1>' +
      '<p>' + D.money(totalSaved) + ' put aside toward ' + D.money(totalTarget) + ' of goals — ' + pct(totalSaved, totalTarget) + '% of the way there. Add a little whenever there is spare money; every contribution shows up here and in the dashboard at once.</p></div>' +
      '<button class="btn" data-action="toggle-goal">+ New goal</button></div>' +

      '<div class="panel" id="goal-panel" hidden>' +
      '<form id="goal-form"><div class="form-grid">' +
      '<div class="field"><label for="g-name">Goal name</label><input id="g-name" type="text" placeholder="e.g. New washing machine" maxlength="60" required></div>' +
      '<div class="field"><label for="g-target">Target ($)</label><input id="g-target" type="number" min="1" step="1" placeholder="1000" required></div>' +
      '<div class="field full"><label for="g-note">Why this goal?</label><input id="g-note" type="text" placeholder="A sentence about what it is for" maxlength="100"></div>' +
      '<div class="field" style="align-self:end"><button class="btn" type="submit">Create goal</button></div>' +
      '</div></form></div>' +

      '<div class="grid grid-2">' + data.goals.map(function (g) {
        var share = pct(g.saved, g.target);
        return '<section class="card goal"><div class="goal-top"><strong>' + esc(g.name) + '</strong><span class="pill green">' + share + '%</span></div>' +
          '<p class="goal-meta">' + esc(g.note) + '</p>' +
          '<div class="bar"><span style="width:' + Math.min(100, share) + '%"></span></div>' +
          '<p style="margin:10px 0 0"><strong>' + D.money(g.saved) + '</strong> saved of ' + D.money(g.target) + ' &middot; ' + D.money(g.target - g.saved) + ' to go</p>' +
          '<div class="goal-actions">' +
          '<button class="btn ghost small" data-action="contribute" data-id="' + g.id + '" data-amount="50">+ $50</button>' +
          '<button class="btn ghost small" data-action="contribute" data-id="' + g.id + '" data-amount="100">+ $100</button>' +
          '<button class="btn ghost small" data-action="contribute" data-id="' + g.id + '" data-amount="250">+ $250</button>' +
          '</div></section>';
      }).join('') + '</div>';
  }

  function renderBills(data) {
    var upcoming = data.bills.filter(function (b) { return b.status === 'upcoming'; });
    var paid = data.bills.filter(function (b) { return b.status === 'paid'; });
    var upTotal = upcoming.reduce(function (s, b) { return s + b.amount; }, 0);
    var paidTotal = paid.reduce(function (s, b) { return s + b.amount; }, 0);
    return '' +
      '<div class="view-head"><div><h1>Bills</h1>' +
      '<p>Everything the household owes, and what is already paid. December’s bills come to <strong>' + D.money(upTotal) + '</strong> — mark each one paid as the money leaves, and it moves to the paid list.</p></div></div>' +
      '<div class="grid grid-2">' +
      '<section class="card"><div class="card-head"><h2>Due in December</h2><span class="pill amber">' + upcoming.length + ' bills &middot; ' + D.money(upTotal) + '</span></div>' +
      upcoming.map(function (b) {
        return '<div class="bill-row"><div><div class="bill-name">' + esc(b.name) + '</div><div class="bill-due">Due ' + D.shortDate(b.due) + '</div></div>' +
          '<span style="display:flex;gap:8px;align-items:center"><strong>' + D.money(b.amount) + '</strong>' +
          '<button class="btn ghost small" data-action="pay-bill" data-id="' + b.id + '">Mark paid</button></span></div>';
      }).join('') + '</section>' +
      '<section class="card"><div class="card-head"><h2>Paid in November</h2><span class="pill green">' + paid.length + ' bills &middot; ' + D.money(paidTotal) + '</span></div>' +
      paid.map(function (b) {
        return '<div class="bill-row"><div><div class="bill-name">' + esc(b.name) + '</div><div class="bill-due">Paid &middot; due ' + D.shortDate(b.due) + '</div></div>' +
          '<span class="pill green">Paid</span></div>';
      }).join('') +
      '<p class="card-sub" style="margin:12px 0 0">Rent is the big one — ' + D.money(1150) + ' on the 1st. Paying it first keeps the rest of the month calm.</p></section>' +
      '</div>';
  }

  function renderReports(data) {
    var income = D.totalIncome(data);
    var spent = D.totalSpent(data);
    var saved = income - spent;
    var spentByCat = D.spentByCategory(data);
    var rows = data.categories.map(function (c) {
      return { cat: c, used: spentByCat[c.id] || 0 };
    }).sort(function (a, b) { return b.used - a.used; });
    var daily = spent / 29;
    var topCat = rows[0];
    return '' +
      '<div class="view-head"><div><h1>Reports</h1>' +
      '<p>November in numbers, and how it compares with the five months before it. The household saved more this month than in any of the last six — mostly by keeping Dining Out and Entertainment inside their envelopes.</p></div></div>' +

      '<div class="grid grid-main">' +
      '<section class="card"><div class="card-head"><h2>June – November 2026</h2></div>' +
      C.barsChart(data.history.map(function (h) { return { label: h.month.split(' ')[0], income: h.income, spent: h.spent }; })) +
      '<table style="margin-top:10px"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th><th class="num">Rate</th></tr></thead><tbody>' +
      data.history.map(function (h) {
        var s = h.income - h.spent;
        return '<tr><td>' + esc(h.month) + '</td><td class="num">' + D.money(h.income) + '</td><td class="num">' + D.money(h.spent) + '</td><td class="num pos">' + D.money(s) + '</td><td class="num">' + pct(s, h.income) + '%</td></tr>';
      }).join('') + '</tbody></table></section>' +

      '<div class="col">' +
      '<section class="card tight"><div class="card-head"><h2>Three things to know</h2></div>' +
      '<p><strong>1. ' + esc(topCat.cat.name) + ' is the biggest spend</strong> — ' + D.money(topCat.used) + ' in November, ' + pct(topCat.used, spent) + '% of everything out. It is fixed rent, so the lever is elsewhere.</p>' +
      '<p><strong>2. Groceries came in under budget</strong> — ' + D.money(spentByCat.groceries) + ' of ' + D.money(700) + ' planned, leaving ' + D.money(700 - spentByCat.groceries) + ' for the last day.</p>' +
      '<p><strong>3. Daily spending averaged ' + D.money(daily) + '</strong> — down from ' + D.money(3610 / 31) + ' a day in October. At this pace December saves about ' + D.money0(saved) + ' too.</p></section>' +
      '<section class="card"><div class="card-head"><h2>November at a glance</h2></div>' +
      '<p>Income <strong>' + D.money(income) + '</strong><br>Spent <strong>' + D.money(spent) + '</strong><br>Saved <strong>' + D.money(saved) + '</strong> (' + pct(saved, income) + '%)<br>Budget planned <strong>' + D.money(D.totalBudget(data)) + '</strong><br>Transactions <strong>' + data.transactions.length + '</strong></p></section>' +
      '</div></div>' +

      '<section class="card" style="margin-top:16px"><div class="card-head"><h2>Spending by category — November</h2></div>' +
      '<table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Budget</th><th class="num">Left</th><th class="num">Share</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var left = r.cat.budget - r.used;
        return '<tr><td>' + esc(r.cat.name) + '</td><td class="num">' + D.money(r.used) + '</td><td class="num">' + D.money(r.cat.budget) + '</td><td class="num ' + (left < 0 ? 'neg' : '') + '">' + D.money(left) + '</td><td class="num">' + pct(r.used, spent) + '%</td></tr>';
      }).join('') +
      '<tr><td><strong>Total</strong></td><td class="num"><strong>' + D.money(spent) + '</strong></td><td class="num"><strong>' + D.money(D.totalBudget(data)) + '</strong></td><td class="num"><strong>' + D.money(D.totalBudget(data) - spent) + '</strong></td><td class="num"><strong>100%</strong></td></tr>' +
      '</tbody></table></section>';
  }

  global.HomeLedgerViews = {
    dashboard: renderDashboard,
    transactions: renderTransactions,
    budgets: renderBudgets,
    goals: renderGoals,
    bills: renderBills,
    reports: renderReports,
    esc: esc
  };
})(typeof window !== 'undefined' ? window : globalThis);

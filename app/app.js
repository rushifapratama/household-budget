// HomeLedger app: hash routing, rendering and every control's behaviour.
// The ledger lives in HomeLedgerData (localStorage); this file only moves
// between views and applies the family's own edits, then saves.
(function (global) {
  'use strict';

  var D = global.HomeLedgerData;
  var V = global.HomeLedgerViews;

  var data = D.load();

  // Filter state for the transactions view (kept across re-renders).
  var ui = { txSearch: '', txCategory: 'all' };

  var viewEl = document.getElementById('view');

  var ROUTES = {
    '': 'dashboard',
    'transactions': 'transactions',
    'budgets': 'budgets',
    'goals': 'goals',
    'bills': 'bills',
    'reports': 'reports'
  };

  function currentRoute() {
    var hash = global.location.hash.replace(/^#\/?/, '').split('?')[0];
    return ROUTES[hash] || 'dashboard';
  }

  function render() {
    var route = currentRoute();
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === route);
    });
    viewEl.innerHTML = V[route](data, ui);
    wireView(route);
    global.__shotReady = true;
    global.__shotState = { route: route, transactions: data.transactions.length };
  }

  function refresh() {
    D.save(data);
    render();
  }

  function filteredTransactions() {
    var rows = data.transactions.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    if (ui.txCategory !== 'all') rows = rows.filter(function (t) { return t.category === ui.txCategory; });
    if (ui.txSearch) {
      var q = ui.txSearch.toLowerCase();
      rows = rows.filter(function (t) { return t.desc.toLowerCase().indexOf(q) !== -1; });
    }
    return rows;
  }

  function txRowHtml(t) {
    var cat = D.categoryById(data, t.category);
    return '<tr>' +
      '<td>' + D.shortDate(t.date) + '<span class="sub">' + V.esc(t.date) + '</span></td>' +
      '<td>' + V.esc(t.desc) + '</td>' +
      '<td class="hide-phone"><span class="pill grey">' + V.esc(cat.name) + '</span></td>' +
      '<td class="num neg">' + D.money(t.amount) + '</td>' +
      '<td class="num"><button class="btn danger small" data-action="delete-tx" data-id="' + t.id + '">Delete</button></td>' +
      '</tr>';
  }

  function applyTxFilter() {
    var rows = filteredTransactions();
    var tbody = viewEl.querySelector('tbody');
    var count = document.getElementById('tx-count');
    if (!tbody) return;
    var total = rows.reduce(function (s, t) { return s + t.amount; }, 0);
    tbody.innerHTML = rows.length
      ? rows.map(txRowHtml).join('')
      : '<tr><td colspan="5" class="muted">Nothing matches — try a different search or category.</td></tr>';
    if (count) count.textContent = rows.length + ' shown · ' + D.money(total);
  }

  function wireView(route) {
    if (route !== 'transactions') return;
    var search = document.getElementById('tx-search');
    var cat = document.getElementById('tx-cat');
    if (search) search.addEventListener('input', function () { ui.txSearch = search.value; applyTxFilter(); });
    if (cat) cat.addEventListener('change', function () { ui.txCategory = cat.value; applyTxFilter(); });
    var form = document.getElementById('add-form');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var amount = Number(document.getElementById('f-amount').value);
      var desc = document.getElementById('f-desc').value.trim();
      var date = document.getElementById('f-date').value;
      var category = document.getElementById('f-cat').value;
      if (!desc || !date || !(amount > 0)) return;
      data.transactions.push({ id: 't' + Date.now(), date: date, desc: desc, category: category, amount: Math.round(amount * 100) / 100 });
      refresh();
    });
  }

  function wireGlobal() {
    viewEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      var id = btn.getAttribute('data-id');

      if (action === 'toggle-add') {
        var panel = document.getElementById('add-panel');
        if (panel) { panel.hidden = !panel.hidden; if (!panel.hidden) document.getElementById('f-desc').focus(); }
      } else if (action === 'toggle-goal') {
        var gpanel = document.getElementById('goal-panel');
        if (gpanel) { gpanel.hidden = !gpanel.hidden; if (!gpanel.hidden) document.getElementById('g-name').focus(); }
      } else if (action === 'delete-tx') {
        data.transactions = data.transactions.filter(function (t) { return t.id !== id; });
        refresh();
      } else if (action === 'contribute') {
        var goal = data.goals.find(function (g) { return g.id === id; });
        if (goal) { goal.saved = Math.round((goal.saved + Number(btn.getAttribute('data-amount'))) * 100) / 100; refresh(); }
      } else if (action === 'pay-bill') {
        var bill = data.bills.find(function (b) { return b.id === id; });
        if (bill) { bill.status = 'paid'; refresh(); }
      }
    });

    viewEl.addEventListener('submit', function (e) {
      var form = e.target;
      if (form.id === 'goal-form') {
        e.preventDefault();
        var name = document.getElementById('g-name').value.trim();
        var target = Number(document.getElementById('g-target').value);
        var note = document.getElementById('g-note').value.trim() || 'A new goal for the family.';
        if (!name || !(target > 0)) return;
        data.goals.push({ id: 'g' + Date.now(), name: name, target: target, saved: 0, note: note });
        refresh();
      } else if (form.hasAttribute('data-budget-form')) {
        e.preventDefault();
        var catId = form.getAttribute('data-budget-form');
        var cat = data.categories.find(function (c) { return c.id === catId; });
        var value = Number(form.querySelector('input').value);
        if (cat && value >= 0) { cat.budget = Math.round(value); refresh(); }
      }
    });

    global.addEventListener('hashchange', render);
  }

  wireGlobal();
  render();
})(typeof window !== 'undefined' ? window : globalThis);

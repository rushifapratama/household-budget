// HomeLedger charts: small dependency-free SVG charts drawn from the ledger data.
// One job each: donutChart (spending by category) and barsChart (income vs spent
// across months). No network, no library, plain SVG the browser renders.
(function (global) {
  'use strict';

  function polar(cx, cy, r, deg) {
    var rad = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }

  function donutSlice(cx, cy, rOuter, rInner, startDeg, endDeg, color) {
    var large = (endDeg - startDeg) > 180 ? 1 : 0;
    var o1 = polar(cx, cy, rOuter, startDeg);
    var o2 = polar(cx, cy, rOuter, endDeg);
    var i2 = polar(cx, cy, rInner, endDeg);
    var i1 = polar(cx, cy, rInner, startDeg);
    var d = 'M ' + o1[0].toFixed(2) + ' ' + o1[1].toFixed(2) +
      ' A ' + rOuter + ' ' + rOuter + ' 0 ' + large + ' 1 ' + o2[0].toFixed(2) + ' ' + o2[1].toFixed(2) +
      ' L ' + i2[0].toFixed(2) + ' ' + i2[1].toFixed(2) +
      ' A ' + rInner + ' ' + rInner + ' 0 ' + large + ' 0 ' + i1[0].toFixed(2) + ' ' + i1[1].toFixed(2) + ' Z';
    return '<path d="' + d + '" fill="' + color + '"><title>' + color + '</title></path>';
  }

  // slices: [{label, value, color}] — returns an SVG donut with a centre total.
  function donutChart(slices, totalLabel, totalValue) {
    var total = slices.reduce(function (s, x) { return s + x.value; }, 0) || 1;
    var cx = 100, cy = 100, rOuter = 90, rInner = 56;
    var angle = 0;
    var parts = slices.filter(function (x) { return x.value > 0; }).map(function (x) {
      var sweep = x.value / total * 360;
      var path = donutSlice(cx, cy, rOuter, rInner, angle, angle + sweep - 0.6, x.color);
      angle += sweep;
      return path;
    });
    return '<svg viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="Spending by category">' +
      parts.join('') +
      '<text x="100" y="96" class="donut-center"><tspan class="big">' + totalValue + '</tspan></text>' +
      '<text x="100" y="115" class="donut-center"><tspan class="small">' + totalLabel + '</tspan></text>' +
      '</svg>';
  }

  // rows: [{label, income, spent}] — grouped bars, income green, spent amber.
  function barsChart(rows) {
    var W = 560, H = 200, padL = 44, padB = 26, padT = 12;
    var max = 0;
    rows.forEach(function (r) { max = Math.max(max, r.income, r.spent); });
    max = Math.ceil(max / 1000) * 1000;
    var plotW = W - padL - 12, plotH = H - padT - padB;
    var slot = plotW / rows.length;
    var barW = Math.min(26, (slot - 14) / 2);
    var y = function (v) { return padT + plotH - (v / max) * plotH; };
    var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Income versus spending by month">'];
    [0, 0.5, 1].forEach(function (f) {
      var gy = y(max * f);
      out.push('<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - 12) + '" y2="' + gy.toFixed(1) + '" stroke="#e4ddcd" stroke-width="1"/>');
      out.push('<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5b6656">$' + (max * f / 1000) + 'k</text>');
    });
    rows.forEach(function (r, i) {
      var x0 = padL + i * slot + (slot - barW * 2 - 4) / 2;
      out.push('<rect x="' + x0.toFixed(1) + '" y="' + y(r.income).toFixed(1) + '" width="' + barW + '" height="' + (y(0) - y(r.income)).toFixed(1) + '" rx="3" fill="#1b4d2e"><title>' + r.label + ' income $' + r.income.toLocaleString('en-US') + '</title></rect>');
      out.push('<rect x="' + (x0 + barW + 4).toFixed(1) + '" y="' + y(r.spent).toFixed(1) + '" width="' + barW + '" height="' + (y(0) - y(r.spent)).toFixed(1) + '" rx="3" fill="#d97706"><title>' + r.label + ' spent $' + r.spent.toLocaleString('en-US') + '</title></rect>');
      out.push('<text x="' + (padL + i * slot + slot / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="12" fill="#5b6656">' + r.label + '</text>');
    });
    out.push('</svg>');
    return out.join('');
  }

  global.HomeLedgerCharts = { donutChart: donutChart, barsChart: barsChart };
})(typeof window !== 'undefined' ? window : globalThis);

/* Stage 2: steps 2.1 to 2.5 (FEGS results from the verified FST file). Figures and tables follow the Tillamook report:
   Table 2 / Figure 2 (pie), Table A-1 / Figure 3, Table B-1 / Figure 5 (stacked by stakeholder group) / Figure 6 (pie),
   Table B-2 / Figure 7 (stacked by beneficiary category) / Figure 8 (pie), Table 6 (shaded) plus classification tables (step 2.5, no figures). */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, T = window.TEXTS, E = window.ENGINE, esc = APP.esc, $ = APP.$, fill = APP.fill, pct = APP.pct;
  var EPS = 1e-9, TOP = 15, MAXBARS = 30;

  function stepChecks(step) {
    var f = S.file;
    if (!f || !APP.res) return [{ severity: 'error', msg: 'There is no verified FST file. Go back to step 1.1.', fix: 'Upload a project file that passes the checks of step 1.1.' }];
    var out = [];
    f.parsed.checks.forEach(function (c) { if (c.step === step) out.push({ severity: c.severity, msg: c.msg, fix: c.fix, id: c.id }); });
    if (!out.some(function (c) { return c.severity === 'ok'; }) && !out.some(function (c) { return c.severity === 'error'; })) out.unshift({ severity: 'ok', msg: 'The data needed for this step are complete and the results below were calculated from them.' });
    return out;
  }
  function crit(i) { return APP.project.criteria[i]; }
  function topShareList(rows, minCum, maxN) { // top classes until cumulative share >= minCum
    var out = [], cum = 0;
    for (var i = 0; i < rows.length && out.length < maxN; i++) { out.push(rows[i]); cum += rows[i].share; if (cum >= minCum && out.length >= 2) break; }
    return { rows: out, cum: cum };
  }
  function pc(x, d) { return pct(x, d) + '%'; }

  // ---------------------------------------------------------------- 2.1
  APP.steps['2.1'] = {
    show: function (el) {
      var t1 = APP.res.t1, idx = E.orderDesc(t1.w.length, function (i) { return t1.w[i]; });
      var rows = idx.map(function (i) { return [crit(i).name, t1.w[i], pct(t1.wShare[i]) + '%']; });
      var items = idx.map(function (i) { return { label: crit(i).name, value: t1.wShare[i] }; });
      el.innerHTML = '<div class="row"><div><h4>Table 2. Weights assigned to each criterion</h4>' + APP.table('tbl_criteria', ['Criterion', 'Weight', '% of the total decision'], rows, [1, 2]) + '</div>' +
        APP.pieChart('fig2', 'Figure 2. Relative weight of each stakeholder prioritization criterion', items, { radius: 110 }) + '</div>';
    },
    checks: function () { return stepChecks('2.1'); },
    say: function () {
      var t1 = APP.res.t1, idx = E.orderDesc(t1.w.length, function (i) { return t1.w[i]; }), out = [];
      var tops = idx.filter(function (i) { return Math.abs(t1.w[i] - t1.w[idx[0]]) < EPS; });
      var p = tops.reduce(function (s, i) { return s + t1.wShare[i]; }, 0), names = APP.list(tops.map(function (i) { return crit(i).name; }));
      out.push(tops.length > 1 ? fill(T.say['2.1a_tie'], { top: names, w: t1.w[tops[0]], p: pc(p), each: pc(t1.wShare[tops[0]]) }) : fill(T.say['2.1a'], { top: names, w: t1.w[tops[0]], p: pc(p) }));
      tops.forEach(function (i) { out.push(fill(T.say['2.1b'], { top: crit(i).name, def: T.criteria[crit(i).key] || '(no definition available)' })); });
      var zero = []; t1.w.forEach(function (w, i) { if (w === 0) zero.push(crit(i).name); });
      if (zero.length) out.push(fill(T.say['2.1c'], { zero: zero.join(', ') }));
      return out;
    }
  };

  // ---------------------------------------------------------------- 2.2
  APP.steps['2.2'] = {
    show: function (el) {
      var t1 = APP.res.t1, P = APP.project, idx = E.orderDesc(t1.names.length, function (i) { return t1.R[i]; });
      var rows = idx.map(function (i) { return [t1.rank[i], APP.gdisp(t1.names[i])].concat(P.groups[i].scores.map(function (v) { return v === undefined || v === null ? '' : v; }), [APP.num(t1.R[i])]); });
      var srows = idx.map(function (i) { return { label: APP.gdisp(t1.names[i]), segs: t1.contrib[i] }; });
      el.innerHTML = '<div class="row"><div><h4>Table A-1. Stakeholder group scores for the decision criteria</h4>' + '<div class="scrollx">' + APP.table('tbl_scores', ['Rank', 'Stakeholder Group'].concat(P.criteria.map(function (c) { return c.short || c.name; }), ['Result']), rows, [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) + '</div>' + '</div></div>' +
        APP.stackedChart('fig3', 'Figure 3. Relative priority of stakeholders based on their scores for each weighted decision criterion', srows, P.criteria.map(function (c) { return c.short; }), { barW: 560 });
    },
    checks: function () { return stepChecks('2.2'); },
    say: function () {
      var t1 = APP.res.t1, P = APP.project, G = P.groups, out = [];
      var idx = E.orderDesc(t1.names.length, function (i) { return t1.R[i]; });
      var tops = idx.filter(function (i) { return Math.abs(t1.R[i] - t1.R[idx[0]]) < EPS; });
      function bestCrit(g) { var b = 0; t1.contrib[g].forEach(function (v, k) { if (v > t1.contrib[g][b] + EPS) b = k; }); return b; }
      var g0 = tops[0], b0 = bestCrit(g0);
      var bTies = []; t1.contrib[g0].forEach(function (v, k) { if (Math.abs(v - t1.contrib[g0][b0]) < EPS) bTies.push(k); });
      var critTxt = APP.list(bTies.map(function (k) { return crit(k).short; }));
      out.push(tops.length > 1 ? fill(T.say['2.2a_tie'], { g: APP.list(tops.map(function (i) { return APP.gdisp(t1.names[i]); })), r: APP.num(t1.R[g0]), g1: APP.gdisp(t1.names[g0]), crit: critTxt })
        : fill(T.say['2.2a'], { g: APP.gdisp(t1.names[g0]), crit: critTxt, c: APP.num(t1.contrib[g0][b0]) + (bTies.length > 1 ? ' each' : ''), r: APP.num(t1.R[g0]) }));
      if (G.length > 1) {
        var best = null;
        for (var i = 0; i < G.length; i++) for (var j = i + 1; j < G.length; j++) {
          var d = 0; G[i].scores.forEach(function (v, k) { var x = (v || 0) - (G[j].scores[k] || 0); d += x * x; });
          if (!best || d < best.d - EPS) best = { d: d, i: i, j: j };
        }
        var diffs = G[best.i].scores.map(function (v, k) { return { k: k, d: Math.abs((v || 0) - (G[best.j].scores[k] || 0)) }; }).filter(function (x) { return x.d > 0; });
        diffs.sort(function (a, b) { return b.d - a.d || a.k - b.k; });
        var diffTxt = diffs.length ? APP.list(diffs.slice(0, 3).map(function (x) { return crit(x.k).short + ' (difference ' + x.d + ')'; })) : 'nothing (their scores are identical)';
        out.push(diffs.length ? fill(T.say['2.2b'], { g1: APP.gdisp(G[best.i].name), g2: APP.gdisp(G[best.j].name), diff: diffTxt }) : fill(T.say['2.2b_same'], { g1: APP.gdisp(G[best.i].name), g2: APP.gdisp(G[best.j].name) }));
      }
      var pos = [], same = [];
      P.criteria.forEach(function (c, k) {
        var vals = G.map(function (g) { return g.scores[k] || 0; });
        if (vals.every(function (v) { return v > 0; })) pos.push(c.short);
        if (vals.every(function (v) { return v === vals[0]; })) same.push(c.short + ' (' + vals[0] + ')');
      });
      out.push(pos.length ? fill(T.say['2.2c'], { pos: APP.list(pos) }) : T.say['2.2c_none']);
      out.push(same.length ? fill(T.say['2.2d'], { same: APP.list(same) }) : T.say['2.2d_none']);
      return out;
    }
  };

  // ---------------------------------------------------------------- 2.3
  function capNote(n, total, what) { return total > n ? '<p class="note">The figure shows the top ' + n + ' of the ' + total + ' ' + what + ' with a result above 0.</p>' : ''; }
  APP.steps['2.3'] = {
    show: function (el) {
      var P = APP.project, res = APP.res, t1 = res.t1;
      var all = E.tableB1(P, res.t2, 'sub'), rows = all.slice(0, TOP), cats = E.tableB1(P, res.t2, 'category');
      var tbl = APP.table('tbl_b1', ['Rank', 'Beneficiary Category', 'Beneficiary Subcategory', 'Result', '% of total'], rows.map(function (r) { return [r.rank, r.category, r.name, APP.num(r.value), pct(r.share)]; }), [0, 3, 4]);
      var gorder = E.orderDesc(P.groups.length, function (i) { return t1.R[i]; });
      var bars = all.slice(0, MAXBARS).map(function (r) { return { label: r.name, segs: gorder.map(function (gi) { return (res.t2.G[gi] || {})[r.name] || 0; }) }; });
      el.innerHTML = '<div><h4>Table B-1. Beneficiary groups: the top ' + Math.min(TOP, all.length) + ' beneficiary subcategories ordered by result</h4>' + tbl + '</div>' +
        APP.stackedChart('fig5', 'Figure 5. Relative priority of beneficiaries potentially affected by your decision, determined by the beneficiary roles of each stakeholder group', bars, gorder.map(function (gi) { return APP.gdisp(P.groups[gi].name); }), { barW: 520 }) + capNote(MAXBARS, all.length, 'beneficiary subcategories') +
        APP.pieChart('fig6', 'Figure 6. Relative prioritization of beneficiaries by their broader classification', cats.map(function (r) { return { label: r.name, value: r.value }; }), { radius: 120 });
    },
    checks: function () { return stepChecks('2.3'); },
    say: function () {
      var P = APP.project, res = APP.res, cats = E.tableB1(P, res.t2, 'category'), subs = E.tableB1(P, res.t2, 'sub');
      var t = topShareList(cats, 0.5, 3), out = [];
      out.push(fill(T.say['2.3a'], { classes: APP.list(t.rows.map(function (r) { return r.name; })), p: pc(t.cum), subs: APP.list(subs.slice(0, 3).map(function (r) { return r.name; })) }));
      if (res.t2.lostPct > 0.05) out.push(fill(T.say['2.3b'], { r: APP.num(res.t2.sumB), lost: pc(res.t2.lostPct / 100) }));
      return out;
    }
  };

  // ---------------------------------------------------------------- 2.4
  APP.steps['2.4'] = {
    show: function (el) {
      var P = APP.project, res = APP.res;
      var all = E.tableB2(P, res.t3, 'sub'), rows = all.slice(0, TOP), cats = E.tableB2(P, res.t3, 'category');
      var tbl = APP.table('tbl_b2', ['Rank', 'Environmental Attribute Category', 'Environmental Attribute Subcategory', 'Result', '% of total'], rows.map(function (r) { return [r.rank, r.category, r.name, APP.num(r.value), pct(r.share)]; }), [0, 3, 4]);
      var f7 = E.fig7(P, res.t2, res.t3), bcats = [];
      P.benList.forEach(function (b) { var c = P.benCat[b]; if (res.t2.B[b] > 0 && bcats.indexOf(c) < 0) bcats.push(c); });
      var segRows = all.slice(0, MAXBARS).map(function (r) { return { label: r.name, segs: bcats.map(function (c) { return (f7[r.name] || {})[c] || 0; }) }; });
      el.innerHTML = '<div><h4>Table B-2. Environmental attributes: the top ' + Math.min(TOP, all.length) + ' environmental attribute subcategories ordered by result</h4>' + tbl + '</div>' +
        APP.stackedChart('fig7', 'Figure 7. Relative prioritization of environmental attributes (bars divided by beneficiary category)', segRows, bcats, { barW: 520 }) + capNote(MAXBARS, all.length, 'environmental attribute subcategories') +
        APP.pieChart('fig8', 'Figure 8. Relative priority of environmental attributes, grouped by their broader categories', cats.map(function (r) { return { label: r.name, value: r.value }; }), { radius: 120 });
    },
    checks: function () { return stepChecks('2.4'); },
    say: function () {
      var P = APP.project, res = APP.res, subs = E.tableB2(P, res.t3, 'sub'), cats = E.tableB2(P, res.t3, 'category'), out = [];
      function holders(a) { // beneficiaries valuing the environmental attribute a, largest contribution first
        var h = Object.keys(res.t3.C).filter(function (b) { return res.t3.C[b][a] > 0; });
        h.sort(function (x, y) { return res.t3.C[y][a] - res.t3.C[x][a]; });
        return h;
      }
      var a1 = subs[0].name, h1 = holders(a1);
      var cl1 = []; h1.forEach(function (b) { var c = P.benCat[b]; if (cl1.indexOf(c) < 0) cl1.push(c); });
      var b1txt = h1[0] + ' (' + APP.num(res.t3.C[h1[0]][a1]) + ')';
      if (h1.length > 1 && res.t3.C[h1[1]][a1] >= 0.75 * res.t3.C[h1[0]][a1]) b1txt += ' and ' + h1[1] + ' (' + APP.num(res.t3.C[h1[1]][a1]) + ')';
      out.push(fill(T.say['2.4a'], { a1: a1, n1: cl1.length, m1: h1.length, b1: b1txt }));
      if (subs[1]) { var h2 = holders(subs[1].name); out.push(fill(T.say['2.4b'], { a2: subs[1].name, list2: APP.list(h2.slice(0, 4)) + (h2.length > 4 ? ' and ' + (h2.length - 4) + ' more' : '') })); }
      var t = topShareList(cats, 0.5, 3);
      out.push(fill(T.say['2.4c'], { cats: APP.list(t.rows.map(function (r) { return r.name; })), p: pc(t.cum) }));
      out.push(T.say['2.4d']);
      return out;
    }
  };

  // ---------------------------------------------------------------- 2.5 (no figures: Table 6, its summary and the class table)
  var CLASSES = [
    ['Stakeholder-specific', 'One stakeholder group holds at least 50% of the row.', [60, 20, 10, 5, 5]],
    ['Concentrated (2 groups)', 'No group holds 50%, but the two largest groups together hold at least 70%.', [40, 35, 10, 10, 5]],
    ['Shared', 'None of the above and the effective number of groups n_eff is at least 3.', [25, 25, 20, 15, 10, 5]],
    ['Partly shared', 'None of the above and n_eff is below 3.', [49.5, 20, 20, 10.5]]
  ];
  APP.CLASS_EXAMPLES = CLASSES;
  function sharedData() {
    var P = APP.project, res = APP.res, c3 = res.c3, cls = E.c3Classification(c3);
    return { P: P, res: res, c3: c3, cls: cls, top: c3.attrs.slice(0, TOP) };
  }
  function shade(v) { return v > 2 ? 'sh4' : (v >= 1 ? 'sh3' : (v >= 0.5 ? 'sh2' : (v >= 0.1 ? 'sh1' : ''))); }
  APP.sharedRows = function () { // rows of the summary table (also used by the CSV and the tests)
    var d = sharedData();
    return d.top.map(function (a, k) {
      var vals = d.c3.cell[a], tot = d.c3.total[a], c = d.cls[a];
      return { rank: k + 1, name: a, total: tot, nInterest: vals.filter(function (v) { return v > 0; }).length, n5: vals.filter(function (v) { return tot > 0 && v / tot >= 0.05 - 1e-12; }).length,
        neff: c.neff, cls: c.cls, topGroup: c.top.length ? c.top[0].name : '', topShare: c.topShare };
    });
  };
  APP.steps['2.5'] = {
    show: function (el) {
      var d = sharedData(), P = d.P, res = d.res, t1 = res.t1, c3 = d.c3, order = E.orderDesc(c3.groups.length, function (i) { return t1.R[i]; });
      var head = '<tr><th rowspan="2" class="rot"><span>Rank</span></th><th rowspan="2" style="vertical-align:bottom">Environmental Attributes</th><th colspan="' + order.length + '" style="text-align:center">Stakeholders</th><th rowspan="2" class="rot tot"><span>Total</span></th></tr><tr>' +
        order.map(function (gi) { return '<th class="rot"><span>' + esc(APP.gdisp(c3.groups[gi])) + '</span></th>'; }).join('') + '</tr>';
      var body = d.top.map(function (a, k) {
        return '<tr><td class="num">' + (k + 1) + '</td><td>' + esc(a) + '</td>' + order.map(function (gi) { var v = c3.cell[a][gi]; return '<td class="num ' + shade(v) + '">' + v.toFixed(2) + '</td>'; }).join('') + '<td class="num tot">' + c3.total[a].toFixed(2) + '</td></tr>';
      }).join('');
      var legend = '<table class="legend6"><tr><th>Result</th><td class="sh4">&gt;2.00</td><td class="sh3">1.0 to 1.999</td><td class="sh2">0.5 to 0.999</td><td class="sh1">0.1 to 0.499</td><td>&lt;0.099</td></tr></table>';
      var rows = APP.sharedRows(), cnt = {};
      CLASSES.forEach(function (c) { cnt[c[0]] = 0; });
      rows.forEach(function (r) { cnt[r.cls] = (cnt[r.cls] || 0) + 1; });
      var t2 = APP.table('tbl_class', ['Rank', 'Environmental Attribute', 'Total', 'Groups with interest (> 0)', 'Groups with at least 5% of the row', 'n_eff', 'Class', 'Top group', 'Top-group share'],
        rows.map(function (r) { return [r.rank, r.name, APP.num(r.total), r.nInterest, r.n5, APP.num(r.neff, 1), r.cls, APP.gdisp(r.topGroup), pct(r.topShare, 0) + '%']; }), [0, 2, 3, 4, 5, 8]);
      var ex = CLASSES.map(function (c) {
        var si = E.sharedInterest(c[2], c[2].map(function (x, i) { return 'Group ' + (i + 1); }));
        var good = si.cls === c[0];
        return [c[0], c[1], cnt[c[0]], 'Illustration (made-up shares): ' + c[2].join('%, ') + '% gives n_eff = ' + si.neff.toFixed(2) + (good ? '' : ' [MISMATCH: ' + si.cls + ']')];
      });
      var t3 = APP.table('tbl_class_rules', ['Class', 'Rule', 'Environmental attributes of the top ' + d.top.length + ' in your file', 'Example'], ex, [2]);
      var bens = E.tableB1(P, res.t2, 'sub').slice(0, TOP).map(function (r) { return r.name; });
      var head3 = '<tr><th rowspan="2" class="rot"><span>Rank</span></th><th rowspan="2" style="vertical-align:bottom">Environmental Attributes</th><th colspan="' + bens.length + '" style="text-align:center">Beneficiaries</th></tr><tr>' + bens.map(function (b) { return '<th class="rot"><span>' + esc(b) + '</span></th>'; }).join('') + '</tr>';
      var body3 = d.top.map(function (a, k) { return '<tr><td class="num">' + (k + 1) + '</td><td>' + esc(a) + '</td>' + bens.map(function (b) { var v = (res.t3.C[b] || {})[a] || 0; return '<td class="num ' + shade(v) + '">' + v.toFixed(2) + '</td>'; }).join('') + '</tr>'; }).join('');
      var t6d = '<h4>Table 6d. Contribution of each of the top ' + bens.length + ' beneficiaries to each of the top ' + d.top.length + ' environmental attributes (shading as in Table 6)</h4><div class="scrollx"><table id="tbl_interests_ben" class="t6"><thead>' + head3 + '</thead><tbody>' + body3 + '</tbody></table></div>';
      el.innerHTML = '<h4 id="head_2_5">Table 6. Results of stakeholder interests for each of the top ' + d.top.length + ' environmental attributes (largest result: ' + esc(d.top[0]) + ')</h4>' + legend + '<div class="scrollx">' +
        '<table id="tbl_interests" class="t6"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>' +
        '<h4>Table 6b. Number of stakeholder groups with an interest, effective number of groups and class of each environmental attribute</h4><div class="scrollx">' + t2 + '</div>' +
        '<h4>Table 6c. The four classes: rules, how many of your environmental attributes fall in each class, and an example</h4><div class="scrollx">' + t3 + '</div>' + t6d;
    },
    checks: function () { return stepChecks('2.5'); },
    say: function () {
      var d = sharedData(), top10 = d.top, out = [], rows = APP.sharedRows();
      var a = top10[0];
      var spec = top10.filter(function (x) { return d.cls[x].cls.indexOf('specific') >= 0 || d.cls[x].cls.indexOf('Concentrated') >= 0; });
      spec.sort(function (x, y) { return d.cls[y].topShare - d.cls[x].topShare; });
      var first = fill(T.say['2.5a_none'], { a: a, neff: APP.num(d.cls[a].neff, 1) });
      if (spec.length) {
        var b = spec[0], c = d.cls[b];
        first = fill(T.say['2.5a'], { a: a, neff: APP.num(d.cls[a].neff, 1) }) + ' ' + (c.cls === 'Stakeholder-specific' ? fill(T.say['2.5a_spec'], { b: b, g1: APP.gdisp(c.top[0].name), share: pc(c.topShare, 0) })
          : fill(T.say['2.5a_conc'], { b: b, g1: APP.gdisp(c.top[0].name), g2: APP.gdisp(c.top[1] ? c.top[1].name : c.top[0].name), share: pc(c.top2Share, 0) }));
      }
      out.push(first);
      var shared = top10.filter(function (x) { return d.cls[x].cls === 'Shared'; }).slice(0, 4);
      out.push(fill(T.say['2.5b'], { shared: shared.length ? shared.join(', ') : 'none in the top ' + d.top.length, specific: spec.length ? spec.slice(0, 4).join(', ') : 'none in the top ' + d.top.length }));
      var n = function (k) { return rows.filter(function (r) { return r.cls === k; }).length; };
      out.push(fill(T.say['2.5c'], { n: rows.length, ns: n('Stakeholder-specific'), nc: n('Concentrated (2 groups)'), nh: n('Shared'), np: n('Partly shared') }));
      return out;
    }
  };
})();

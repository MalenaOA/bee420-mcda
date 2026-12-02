/* Stage 6: TOPSIS (5.1 weights, 5.2 calculation) and Stage 7: MCDA comparison with the robustness panel. */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, T = window.TEXTS, E = window.ENGINE, esc = APP.esc, $ = APP.$, fill = APP.fill, pct = APP.pct;
  var CL = E.CRITERIA4.slice(), AX = ['X', 'Y', 'Z'], AXNAME = { X: 'Stakeholder group', Y: 'Beneficiary Subclass I', Z: 'Ecosystem Attribute' };
  function f4(x) { return Number(x).toFixed(3); }   // v7: three decimals everywhere
  function wtxt(w) { return w.map(f4).join(' / '); }

  // v7: the weights are always the AHP weights of all members (step 5.2); there is no second set of synthetic members
  function topCtx() {
    var A = APP.ahp, r = A.ctx();
    if (!r) return null;
    var c = A.carried(r);
    return { r: r, ahpW: c.res.w, ahpCR: c.res.cr, w: c.res.w, cr: c.res.cr, source: 'the criterion weights of step 5.2, all members' };
  }
  APP.topsisCtx = topCtx;
  APP.topsisResult = function () { var c = topCtx(); return c ? E.topsis(c.r.matrix, c.w) : null; };

  // ------------------------------------------------------------- 6.1 (TOPSIS)
  function darken(el, id, n) { var t = el.querySelector('#' + id); if (!t) return; var rows = t.querySelectorAll('tbody tr'); for (var i = Math.max(0, rows.length - n); i < rows.length; i++) rows[i].className = 'darkrow'; }
  APP.table14 = function () { var c = topCtx(), t = E.topsis(c.r.matrix, c.w), ev = c.r.evals, order = E.orderDesc(t.C.length, function (i) { return t.C[i]; }); return { head: ['Alternative', 'S+ (distance to ideal)', 'S- (distance to anti-ideal)', 'Closeness C', 'Rank'], rows: order.map(function (i) { return [ev[i].code, f4(t.sp[i]), f4(t.sm[i]), f4(t.C[i]), t.rank[i]]; }) }; };
  APP.steps['6.1'] = {
    show: function (el) {
      var c = topCtx(); if (!c) { el.innerHTML = '<p>Complete Stages 4 and 5 first.</p>'; return; }
      var M = c.r.matrix, t = E.topsis(M, c.w), codes = c.r.evals.map(function (e) { return e.code; });
      function mat(id, title, rows, extra) { return '<h4>' + title + '</h4>' + APP.table(id, ['Alternative'].concat(CL), rows.map(function (r, i) { return [codes[i]].concat(r.map(f4)); }).concat(extra || []), [1, 2, 3, 4]); }
      var h = '<p>Criterion weights used (Table 10, all members): <b id="used_weights">' + esc(wtxt(c.w)) + '</b> (' + esc(CL.join(' / ')) + ').</p>' + mat('tbl_topsis_matrix', 'Step 1. Decision matrix', M) +
        '<h4>Step 2. Vector normalization r = x / sqrt(sum of squares)</h4>' + APP.table('tbl_topsis_norm', ['Alternative'].concat(CL), t.R.map(function (r, i) { return [codes[i]].concat(r.map(f4)); }).concat([['Column norm'].concat(t.norms.map(f4))]), [1, 2, 3, 4]) +
        mat('tbl_topsis_weighted', 'Step 3. Weighted values v = weight x r, ideal A+ (max) and anti-ideal A- (min)', t.V, [['Ideal A+'].concat(t.ideal.map(f4)), ['Anti-ideal A-'].concat(t.anti.map(f4))]) +
        '<h4>Table 14. Alternatives Rank by TOPSIS</h4><p class="note">Distances S+ and S-, closeness C = S- / (S+ + S-) and rank.</p>' + APP.table('tbl_topsis_result', APP.table14().head, APP.table14().rows, [1, 2, 3, 4]);
      var st = E.topsisStability(M, c.w);
      h += '<h4>Rank stability: criterion removed in turn</h4>' + APP.table('tbl_topsis_stability', ['Criterion removed'].concat(codes.map(function (x) { return 'Rank ' + x; })).concat(['Ranking unchanged']),
        st.removal.map(function (r) { return [CL[r.removed]].concat(r.rank, [r.sameRanking ? 'yes' : 'NO']); }));
      el.innerHTML = h; darken(el, 'tbl_topsis_norm', 1); darken(el, 'tbl_topsis_weighted', 2);
    },
    checks: function () {
      var c = topCtx(); if (!c) return [{ severity: 'error', msg: 'The AHP is not complete.', fix: 'Complete Stage 5.' }];
      var t = E.topsis(c.r.matrix, c.w), out = [];
      out.push(Math.abs(t.checks.weightsSum - 1) < 1e-9 ? { severity: 'ok', msg: 'Weights sum to 1.' } : { severity: 'error', msg: 'Weights do not sum to 1.', fix: 'Go back to step 5.2.' });
      out.push(t.checks.minNorm > 0 ? { severity: 'ok', msg: 'Every column norm is above 0 (smallest ' + f4(t.checks.minNorm) + ').' } : { severity: 'error', msg: 'A criterion has a column norm of 0: all alternatives score 0 on it.', fix: 'Go back to Stage 4 and revise the ratings so that every criterion has a value above 0.' });
      out.push(t.checks.cInRange ? { severity: 'ok', msg: 'All closeness values are between 0 and 1.' } : { severity: 'error', msg: 'A closeness value is outside 0 to 1.', fix: 'Check the decision matrix.' });
      var st = E.topsisStability(c.r.matrix, c.w), ch = st.removal.filter(function (r) { return !r.sameRanking; }).map(function (r) { return CL[r.removed]; });
      out.push({ severity: 'info', msg: ch.length ? 'Rank stability: the ranking changes when ' + ch.join(' or ') + ' is removed (one criterion at a time).' : 'Rank stability: the ranking is the same when any single criterion is removed.', fix: '' });
      return out;
    },
    say: function () {
      var c = topCtx(), t = E.topsis(c.r.matrix, c.w), codes = c.r.evals, order = E.orderDesc(t.C.length, function (i) { return t.C[i]; }), last = order[order.length - 1];
      var o = [fill(T.say['6.1'], { w: wtxt(c.w), source: c.source }), fill(T.say['6.1a'], { a: codes[order[0]].name + ' (' + codes[order[0]].code + ')', c: f4(t.C[order[0]]), b: codes[order[1]].code, c2: f4(t.C[order[1]]), w: codes[last].code, d: f4(t.C[last]) })];
      var st = E.topsisStability(c.r.matrix, c.w), ch = st.removal.filter(function (r) { return !r.sameRanking; }).map(function (r) { return CL[r.removed]; });
      o.push(ch.length ? fill(T.say['6.1b_diff'], { list: ch.join(' or ') }) : T.say['6.1b_same']);
      return o;
    }
  };

  // ------------------------------------------------------------- Stage 7 and robustness (G1)
  function comparison() {
    var c = topCtx(), A = APP.ahp, x = A.synthesis(c.r), t = E.topsis(c.r.matrix, c.w), ev = c.r.evals;
    return { c: c, ahp: x.syn, ov: x.ov, wAhp: x.c.res.w, top: t, ev: ev };
  }
  APP.comparison = comparison;
  var LEVELS = [1, 0.67, 0.33, 0.11];
  function topsisBreakeven(M, w, c, W, R) { // weight of criterion c (others rescaled) at which TOPSIS closeness of R passes that of W
    function gap(t) { var rest = 1 - w[c], wv = w.map(function (x, q) { return q === c ? t : (rest > 1e-12 ? x / rest * (1 - t) : (1 - t) / 3); }); var tp = E.topsis(M, wv); return tp.C[W] - tp.C[R]; }
    var N = 500, prev = gap(0), cross = [];
    for (var q = 1; q <= N; q++) {
      var t1 = q / N, g1 = gap(t1);
      if ((prev > 0 && g1 < 0) || (prev < 0 && g1 > 0)) { var lo = (q - 1) / N, hi = t1, glo = prev; for (var it = 0; it < 40; it++) { var mid = (lo + hi) / 2, gm = gap(mid); if ((glo > 0) === (gm > 0)) { lo = mid; glo = gm; } else hi = mid; } cross.push({ star: (lo + hi) / 2, holds: prev > 0 ? 'below' : 'above' }); }
      prev = g1;
    }
    cross.sort(function (a, b) { return Math.abs(a.star - w[c]) - Math.abs(b.star - w[c]); });
    return cross[0] || null;
  }
  function strictBest(o) {
    var M = comparison().c.r.matrix, W = o.W, names = [];
    for (var c = 0; c < 4; c++) { var mx = -1; M.forEach(function (row, j) { if (j !== W && row[c] > mx) mx = row[c]; }); if (M[W][c] > mx + 1e-9) names.push(CL[c]); }
    return names.length ? names.join(', ') : 'none (ties)';
  }
  function robustness() {
    var k = comparison(), r = k.c.r, ev = k.ev, P = APP.project, res = APP.res, ax = r.ax, g = k.ahp.global, M = r.matrix;
    var order = E.orderDesc(g.length, function (i) { return g[i]; }), W = order[0], R = order[1];
    var tOrder = E.orderDesc(k.top.C.length, function (i) { return k.top.C[i]; }), TW = tOrder[0], TR = tOrder[1];
    var out = { W: W, R: R, codeW: ev[W].code, codeR: ev[R] ? ev[R].code : '-', TW: TW, TR: TR, codeTW: ev[TW].code, codeTR: ev[TR] ? ev[TR].code : '-' };
    out.dominates = ev.every(function (e, j) { if (j === W) return true; var ge = true, gt = false; for (var c = 0; c < 4; c++) { if (M[W][c] < M[j][c] - 1e-9) ge = false; if (M[W][c] > M[j][c] + 1e-9) gt = true; } return ge && gt; });
    out.methodsAgree = W === TW;
    out.targets = [];
    [W, R].forEach(function (a) { AX.forEach(function (A) { ev[a].idx[A].forEach(function (i, j) {
      var t = S.alts[a][A][j]; out.targets.push([ev[a].code, AXNAME[A], ax[A][i].name, t.rating, t.nInd ? t.grade : 'J (no indicator)']);
    }); }); });
    var baseTop = TW, changes = [], tested = 0, mostS = null, altsE = r.alts;
    ev.forEach(function (e, a) {
      AX.forEach(function (A) {
        altsE[a][A].forEach(function (t, j) {
          var li = LEVELS.indexOf(t.rating); if (li < 0) { var b = 0; LEVELS.forEach(function (v, q) { if (Math.abs(v - t.rating) < Math.abs(LEVELS[b] - t.rating)) b = q; }); li = b; }
          [-1, 1].forEach(function (d) {
            var nl = li + d; if (nl < 0 || nl >= LEVELS.length) return;
            var copy = JSON.parse(JSON.stringify(altsE[a])); copy[A][j].rating = LEVELS[nl];
            var ev2 = E.evaluateAlternative(P, res, ax, copy);
            var M2 = M.map(function (row) { return row.slice(); }); M2[a] = [ev2.criteria.X, ev2.criteria.Y, ev2.criteria.Z, ev2.criteria.L];
            var s2 = E.ahpSynthesis(M2, k.wAhp, k.ov.o), t2 = E.topsis(M2, k.c.w);
            var gap = s2.global[W] - s2.global[R], tw = t2.rank.indexOf(1);
            var rec = { alt: e.code, axis: AXNAME[A], target: ax[A][e.idx[A][j]].name, from: t.rating, to: LEVELS[nl], ahpWinner: ev[s2.best].code, topWinner: ev[tw].code, gap: gap, ahpChanged: s2.best !== W, topChanged: tw !== baseTop };
            tested++; if (rec.ahpChanged || rec.topChanged) changes.push(rec);
            if (!mostS || rec.gap < mostS.gap) mostS = rec;
          });
        });
      });
    });
    out.tested = tested; out.changes = changes; out.nA = changes.filter(function (c) { return c.ahpChanged; }).length; out.nT = changes.filter(function (c) { return c.topChanged; }).length; out.most = mostS;
    // break-even weights, AHP (global priority) and TOPSIS (closeness): the winner is tested against EVERY other alternative
    var l = k.ahp.local, w = k.wAhp, wt = k.c.w; out.breakeven = []; out.beAhp = []; out.beTop = [];
    ev.forEach(function (e, jx) {
      if (jx !== W) {
        var ra = [];
        for (var c = 0; c < 4; c++) {
          var wc = w[c], rest = 1 - wc, a = 0;
          for (var i2 = 0; i2 < 4; i2++) if (i2 !== c) a += rest > 1e-12 ? (w[i2] / rest) * (l[i2][W] - l[i2][jx]) : 0;
          var b = l[c][W] - l[c][jx];
          ra.push(a * b < 0 ? { star: a / (a - b), dir: a > 0 ? 'below' : 'above' } : { star: null, dir: '' });
        }
        out.beAhp.push({ code: e.code, vals: ra });
      }
      if (jx !== TW) {
        var rt = [];
        for (var c2 = 0; c2 < 4; c2++) { var tb = out.dominates ? null : topsisBreakeven(M, wt, c2, TW, jx); rt.push(tb ? { star: tb.star, dir: tb.holds } : { star: null, dir: '' }); }
        out.beTop.push({ code: e.code, vals: rt });
      }
    });
    for (var c3 = 0; c3 < 4; c3++) {
      var best = null, bestT = null;
      out.beAhp.forEach(function (r) { var v = r.vals[c3]; if (v.star !== null && (!best || Math.abs(v.star - w[c3]) < Math.abs(best.star - w[c3]))) best = { star: v.star, dir: v.dir, who: r.code }; });
      out.beTop.forEach(function (r) { var v = r.vals[c3]; if (v.star !== null && (!bestT || Math.abs(v.star - wt[c3]) < Math.abs(bestT.star - wt[c3]))) bestT = { star: v.star, holds: v.dir, who: r.code }; });
      out.breakeven.push({ crit: CL[c3], now: w[c3], star: best ? best.star : null, dir: best ? best.dir : '', who: best ? best.who : '', nowT: wt[c3], tstar: bestT ? bestT.star : null, tdir: bestT ? bestT.holds : '', whoT: bestT ? bestT.who : '' });
    }
    function near(list, key, nowKey) { var q = list.filter(function (x) { return x[key] !== null && x[key] > 0 && x[key] < 1; }); q.sort(function (x, y) { return Math.abs(x[key] - x[nowKey]) - Math.abs(y[key] - y[nowKey]); }); return q[0] || null; }
    out.nearest = out.dominates ? null : near(out.breakeven, 'star', 'now');
    out.nearestT = out.dominates ? null : near(out.breakeven, 'tstar', 'nowT');
    APP.lastRobust = out;
    return out;
  }
  APP.robustness = robustness;
  function inRange(x) { return x !== null && x > 0 && x < 1; }
  function flip(d) { return d === 'below' ? 'above' : 'below'; }
  function robustHtml() {
    var o = robustness(), k0 = comparison(), lab = APP.is520() ? T.required520 : T.optional420;
    var h = '<section id="sec_robust"><h4>Robustness of the result (optional download)</h4>';
    if (!o.methodsAgree) h += '<p id="robust_disagree"><b>' + esc(fill(T.say['G1_disagree'], { a: o.codeW, b: o.codeTW })) + '</b></p>';
    h += '<h4>(a) Targets, effect ratings and evidence grades of the AHP-preferred alternative (' + esc(o.codeW) + ') and the runner-up (' + esc(o.codeR) + ')</h4>' + APP.table('tbl_robust_targets', ['Alternative', 'Axis', 'Target', 'Effect rating', 'Evidence grade'], o.targets, [3]);
    h += '<h4>(b) One-level rating test (one rating at a time, moved one level up or down; levels 1, 0.67, 0.33, 0.11)</h4><p id="robust_rating_summary">' + o.tested + ' single rating changes tested (one rating moved one level at a time). The AHP winner changes in ' + o.nA + ' and the TOPSIS winner changes in ' + o.nT + '. Most sensitive rating (smallest AHP gap between ' + esc(o.codeW) + ' and ' + esc(o.codeR) + '): ' + esc(o.most ? o.most.alt + ', ' + o.most.axis + ' ' + o.most.target + ', rating ' + o.most.from + ' to ' + o.most.to + ' (AHP gap ' + f4(o.most.gap) + ')' : 'none') + '.</p>';
    if (o.changes.length) h += APP.table('tbl_robust_rating', ['Alternative', 'Axis', 'Target', 'From', 'To', 'AHP winner', 'TOPSIS winner'], o.changes.slice(0, 15).map(function (c) { return [c.alt, c.axis, c.target, c.from, c.to, c.ahpWinner, c.topWinner]; }), [3, 4]);
    function beCell(v) { return inRange(v.star) ? f4(v.star) + ' (' + v.dir + ' this weight)' : 'never'; }
    function beRows(list, nowW, win) { return [['Weight now', f4(nowW[0]), f4(nowW[1]), f4(nowW[2]), f4(nowW[3])]].concat(list.map(function (r) { return [r.code].concat(r.vals.map(beCell)); })); }
    h += '<h4>(c) Break-even weights: one row per alternative. Each cell is the weight of one criterion at which that alternative overtakes the winner (the other weights are rescaled proportionally); the text says on which side of it the winner stays ahead; "never" means it does not overtake for any weight.</h4>' +
      '<h5>AHP: winner ' + esc(o.codeW) + '</h5>' + APP.table('tbl_robust_breakeven', ['Alternative'].concat(CL), beRows(o.beAhp, k0.wAhp)) +
      '<h5>TOPSIS: winner ' + esc(o.codeTW) + '</h5>' + APP.table('tbl_robust_breakeven_topsis', ['Alternative'].concat(CL), beRows(o.beTop, k0.c.w));
    h += '<h4>(d) Condition</h4><p id="robust_condition">' + esc(APP.plain(robustStatement(o))) + '</p></section>';
    return h;
  }
  function robustStatement(o) {
    if (o.dominates) return fill(T.say['G1_dom'], { a: o.codeW });
    var parts = [];
    if (!o.methodsAgree) parts.push(fill(T.say['G1_disagree'], { a: o.codeW, b: o.codeTW }));
    parts.push(o.nearest ? fill(T.say['G1d2'], { a: o.codeW, crit: o.nearest.crit, dir: o.nearest.dir, wstar: f4(o.nearest.star), w: f4(o.nearest.now), b: o.nearest.who }) : fill(T.say['G1d_none'], { a: o.codeW }));
    parts.push(o.nearestT ? fill(T.say['G1d_t'], { b: o.nearestT.whoT, crit: o.nearestT.crit, dir: flip(o.nearestT.tdir), wstar: f4(o.nearestT.tstar), w: f4(o.nearestT.nowT) }) : fill(T.say['G1d_tnone'], { a: o.codeTW }));
    return parts.join(' ');
  }
  function ratingsText(o) {
    var rs = o.changes.slice(0, 3).map(function (c) { return c.alt + ', ' + c.axis + ' ' + c.target + ', ' + c.from + ' to ' + c.to + ' (AHP winner ' + c.ahpWinner + ', TOPSIS winner ' + c.topWinner + ')'; });
    return rs.length ? ' Ratings that change a winner: ' + rs.join('; ') + '.' : '';
  }
  APP.robustStatements = function () {
    var rb = robustness(), pre = APP.is520() ? '[Required for BEE 520] ' : '', o = [];
    var tw = rb.targets.filter(function (t) { return t[0] === rb.codeW; }), nd = tw.filter(function (t) { return t[4] === 'A' || t[4] === 'E'; }).length;
    o.push(pre + fill(T.say['G1a'], { a: rb.codeW, b: rb.codeR, nd: nd, nTot: tw.length }));
    var desc = rb.most ? rb.most.alt + ', ' + rb.most.axis + ' ' + rb.most.target + ', rating ' + rb.most.from + ' to ' + rb.most.to : 'none';
    o.push(pre + fill(rb.nA + rb.nT > 0 ? T.say['G1b'] : T.say['G1b_none'], { nA: rb.nA, nTotal: rb.tested, nT: rb.nT, desc: desc }));
    o.push(pre + (rb.nearest ? fill(T.say['G1c_ahp'], { who: rb.nearest.who, a: rb.codeW, crit: rb.nearest.crit, wstar: f4(rb.nearest.star), w: f4(rb.nearest.now), dir: rb.nearest.dir }) : fill(T.say['G1c_ahp_none'], { a: rb.codeW })));
    o.push(pre + (rb.nearestT ? fill(T.say['G1c_top'], { who: rb.nearestT.whoT, a: rb.codeTW, crit: rb.nearestT.crit, wstar: f4(rb.nearestT.tstar), w: f4(rb.nearestT.nowT), dir: rb.nearestT.tdir }) : fill(T.say['G1c_top_none'], { a: rb.codeTW })));
    return o;
  };

  APP.table15 = function () { var k = comparison(), ev = k.ev; return { head: ['Code', 'Alternative', 'AHP priority', 'AHP rank', 'TOPSIS closeness C', 'TOPSIS rank'], rows: ev.map(function (e, i) { return [e.code, e.name, f4(k.ahp.global[i]), k.ahp.rank[i], f4(k.top.C[i]), k.top.rank[i]]; }) }; };
  APP.steps['7'] = {
    show: function (el) {
      var k = comparison(), ev = k.ev, og = APP.ahp.outsideGroups(k.c.r), A = APP.ahp;
      var rows = APP.table15().rows;
      el.innerHTML = '<h4>Table 15. AHP and TOPSIS Comparison</h4>' + APP.table('tbl_comparison', APP.table15().head, rows, [2, 3, 4, 5]) +
        (T.methodTable ? '<h4>Which question does each method answer?</h4><div class="scrollx">' + APP.table('tbl_howto', T.methodTable.head, T.methodTable.rows) + '</div>' : '') +
        robustHtml();
    },
    checks: function () {
      var c = topCtx(); if (!c) return [{ severity: 'error', msg: 'Stages 4 to 6 are not complete.', fix: 'Complete the earlier stages.' }];
      var k = comparison(), a = k.ahp.best, b = k.top.rank.indexOf(1), out = [];
      out.push({ severity: 'ok', msg: 'Both methods were calculated for ' + k.ev.length + ' alternatives.' });
      out.push({ severity: 'info', msg: a === b ? 'The methods agree: ' + k.ev[a].code + ' ranks first with AHP and TOPSIS.' : 'The methods disagree: AHP ranks ' + k.ev[a].code + ' first, TOPSIS ranks ' + k.ev[b].code + ' first.', fix: '' });
      var rb0 = robustness(); if (rb0.dominates) out.push({ severity: 'warn', msg: 'Alternative ' + rb0.codeW + ' dominates all others: it is at least as good on X, Y, Z and L and strictly best on ' + strictBest(rb0) + ', so the MCDA adds little and no break-even weight exists.', fix: 'Check whether the other alternatives are realistic; explain the dominance in your report.' });
      return out;
    },
    say: function () {
      var k = comparison(), a = k.ahp.best, b = k.top.rank.indexOf(1), ev = k.ev, o = [], rb = robustness();
      if (rb.dominates) o.push(fill(T.say['G1_dom'], { a: ev[a].code }) + ' (AHP priority ' + f4(k.ahp.global[a]) + ').');
      else o.push(a === b ? fill(T.say['7a_agree'], { a: ev[a].code, pa: f4(k.ahp.global[a]), ct: f4(k.top.C[b]) }) : fill(T.say['7a_diff'], { a: ev[a].code, b: ev[b].code, pa: f4(k.ahp.global[a]), ct: f4(k.top.C[b]) }));
      o.push(fill(T.say['7b'], { list: ev.map(function (e, i) { return e.code + ' (AHP ' + k.ahp.rank[i] + ', TOPSIS ' + k.top.rank[i] + ')'; }).join('; ') }));
      APP.robustStatements().forEach(function (t) { o.push(t); });
      return o;
    }
  };
})();

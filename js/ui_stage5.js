/* Stage 6: TOPSIS (5.1 weights, 5.2 calculation) and Stage 7: MCDA comparison with the robustness panel. */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, T = window.TEXTS, E = window.ENGINE, esc = APP.esc, $ = APP.$, fill = APP.fill, pct = APP.pct;
  var CL = ['X', 'Y', 'Z', 'L'], AX = ['X', 'Y', 'Z'];
  S.top = { weights: 'ahp', outside: null, custom: false };
  function f4(x) { return Number(x).toFixed(4); }
  function wtxt(w) { return w.map(f4).join(' / '); }
  function cnt(n, m) { var t = n + m; return n + ' synthetic member' + (n === 1 ? '' : 's') + ' of targeted groups + ' + m + ' outside member' + (m === 1 ? '' : 's') + ' (synthetic) = ' + t + ' synthetic member' + (t === 1 ? '' : 's') + ' in total'; }

  function topCtx() {
    var A = APP.ahp, r = A.ctx();
    if (!r) return null;
    var c = A.carried(r), og = A.outsideGroups(r), P = APP.project, n = S.ahp.nOutside;
    var others = og.cand.filter(function (i) { return og.sel.indexOf(i) < 0; });
    var cur = S.top.outside;
    var valid = S.top.custom && cur && cur.length && cur.every(function (i) { return og.cand.indexOf(i) >= 0; }) && cur.filter(function (x, k) { return cur.indexOf(x) === k; }).length === cur.length;
    if (!valid) {
      var sh = E.shuffle(others, E.mulberry32(S.seed + 1)).slice(0, n);
      og.sel.forEach(function (i) { if (sh.length < n && sh.indexOf(i) < 0) sh.push(i); });
      S.top.outside = sh; S.top.custom = false;
    }
    var syn = A.synthetic(r, S.top.outside), hj = A.allSets(r).humansJ;
    var js = hj.concat(syn.map(function (m) { return m.judgments; }));
    var nres = A.groupResult(js);
    var useNew = S.top.weights === 'new';
    return { r: r, ahpW: c.res.w, ahpCR: c.res.cr, newRes: nres, newSyn: syn, cand: og.cand, ahpSel: og.sel, w: useNew ? nres.w : c.res.w, cr: useNew ? nres.cr : c.res.cr,
             source: useNew ? 'weights of a group judgment with other outside synthetic members' : 'AHP weights carried forward from Stage 5' };
  }
  APP.topsisCtx = topCtx;
  APP.topsisResult = function () { var c = topCtx(); return c ? E.topsis(c.r.matrix, c.w) : null; };

  // ------------------------------------------------------------- 5.1
  function wbox(c) {
    return '<h4>Weights</h4>' + APP.table('tbl_topsis_weights', ['Set', 'X', 'Y', 'Z', 'L', 'CR'], [['AHP weights carried forward'].concat(c.ahpW.map(f4), [f4(c.ahpCR)]), ['New set (other outside synthetic members)'].concat(c.newRes.w.map(f4), [f4(c.newRes.cr)])], [1, 2, 3, 4, 5]) +
      '<p id="used_weights"><b>Used for TOPSIS:</b> ' + (S.top.weights === 'new' ? 'the new set' : 'the AHP weights') + ' (' + wtxt(c.w) + ', CR ' + f4(c.cr) + ').</p>';
  }
  APP.steps['6.1'] = {
    show: function (el) {
      var c = topCtx();
      if (!c) { el.innerHTML = '<p>Complete Stages 4 and 5 first.</p>'; return; }
      var P = APP.project, n = S.top.outside.length;
      var h = '<div class="to-left" id="form_51"><p><b>Weights for TOPSIS:</b> <label style="display:inline;font-weight:normal"><input type="radio" name="tw" id="topsis_w_ahp"' + (S.top.weights === 'ahp' ? ' checked' : '') + '> AHP weights (default)</label> &nbsp; ' +
        '<label style="display:inline;font-weight:normal"><input type="radio" name="tw" id="topsis_w_new"' + (S.top.weights === 'new' ? ' checked' : '') + '> new set from re-generated synthetic members</label></p>' +
        '<p id="top_counts" class="note">New set: ' + esc(cnt(E.topTargetedGroups(c.r.evals, c.r.ax).length, n)) + '. Outside members are groups that no alternative targets and that have a stake. Groups already used as outside members in step 5.2 (or chosen above) are not listed in the menus, so that the new set really uses other voices.</p><div class="row">';
      S.top.outside.forEach(function (cur, k) {
        var opts = c.cand.filter(function (i) { return i === cur || (S.top.outside.indexOf(i) < 0 && c.ahpSel.indexOf(i) < 0); });
        h += '<div><label for="top_out_' + (k + 1) + '">Outside member ' + (k + 1) + ' (for the new set)</label><select id="top_out_' + (k + 1) + '">' + opts.map(function (i) { return '<option value="' + i + '"' + (cur === i ? ' selected' : '') + '>' + esc(P.groups[i].name) + '</option>'; }).join('') + '</select></div>';
      });
      h += '</div></div><div id="tw_box">' + wbox(c) + '</div>';
      el.innerHTML = h;
      ['topsis_w_ahp', 'topsis_w_new'].forEach(function (id) { $(id).onchange = function () { S.top.weights = id === 'topsis_w_ahp' ? 'ahp' : 'new'; APP.invalidateFrom('6.1'); APP.rerenderShow(); }; });
      S.top.outside.forEach(function (_, q) {
        $('top_out_' + (q + 1)).onchange = function () {
          S.top.outside = S.top.outside.map(function (__, j) { return parseInt($('top_out_' + (j + 1)).value, 10); }); S.top.custom = true; APP.invalidateFrom('6.1'); APP.rerenderShow();
        };
      });
    },
    checks: function () {
      var c = topCtx(); if (!c) return [{ severity: 'error', msg: 'The AHP is not complete. Go back to Stage 5.', fix: 'Complete steps 5.1 to 5.4.' }];
      var out = [], s = c.w.reduce(function (a, b) { return a + b; }, 0);
      if (Math.abs(s - 1) < 1e-9) out.push({ severity: 'ok', msg: 'The weights sum to 1 (' + s.toFixed(6) + ').' }); else out.push({ severity: 'error', msg: 'The weights sum to ' + s.toFixed(6) + ', not 1.', fix: 'Go back to Stage 5.' });
      if (S.top.weights === 'new') {
        if (c.newRes.cr >= 0.1) out.push({ severity: 'warn', msg: 'The new set has CR = ' + c.newRes.cr.toFixed(4) + ', not below 0.10.', fix: 'Choose other outside groups or use the AHP weights.' });
        else out.push({ severity: 'ok', msg: 'The new set is consistent (CR = ' + c.newRes.cr.toFixed(4) + ').' });
      }
      return out;
    },
    say: function () { var c = topCtx(); return [fill(T.say['6.1'], { w: wtxt(c.w), source: c.source })]; }
  };

  // ------------------------------------------------------------- 5.2
  APP.steps['6.2'] = {
    show: function (el) {
      var c = topCtx(); if (!c) { el.innerHTML = '<p>Complete Stages 4 and 5 first.</p>'; return; }
      var M = c.r.matrix, t = E.topsis(M, c.w), codes = c.r.evals.map(function (e) { return e.code; });
      function mat(id, title, rows, extra) { return '<h4>' + title + '</h4>' + APP.table(id, ['Alternative'].concat(CL), rows.map(function (r, i) { return [codes[i]].concat(r.map(f4)); }).concat(extra || []), [1, 2, 3, 4]); }
      var h = mat('tbl_topsis_matrix', 'Step 1. Decision matrix', M) +
        '<h4>Step 2. Vector normalization r = x / sqrt(sum of squares)</h4>' + APP.table('tbl_topsis_norm', ['Alternative'].concat(CL), t.R.map(function (r, i) { return [codes[i]].concat(r.map(f4)); }).concat([['Column norm'].concat(t.norms.map(f4))]), [1, 2, 3, 4]) +
        mat('tbl_topsis_weighted', 'Step 3. Weighted values v = weight x r, ideal A+ (max) and anti-ideal A- (min)', t.V, [['Ideal A+'].concat(t.ideal.map(f4)), ['Anti-ideal A-'].concat(t.anti.map(f4))]) +
        '<h4>Step 4. Distances, closeness C = S- / (S+ + S-) and rank</h4>' + APP.table('tbl_topsis_result', ['Alternative', 'S+ (to ideal)', 'S- (to anti-ideal)', 'Closeness C', 'Rank'], codes.map(function (cd, i) { return [cd, f4(t.sp[i]), f4(t.sm[i]), f4(t.C[i]), t.rank[i]]; }), [1, 2, 3, 4]);
      var st = E.topsisStability(M, c.w);
      h += '<h4>Rank stability: criterion removed in turn</h4>' + APP.table('tbl_topsis_stability', ['Criterion removed'].concat(codes.map(function (x) { return 'Rank ' + x; })).concat(['Ranking unchanged']),
        st.removal.map(function (r) { return [CL[r.removed]].concat(r.rank, [r.sameRanking ? 'yes' : 'NO']); }));
      el.innerHTML = h;
    },
    checks: function () {
      var c = topCtx(); if (!c) return [{ severity: 'error', msg: 'The AHP is not complete.', fix: 'Complete Stage 5.' }];
      var t = E.topsis(c.r.matrix, c.w), out = [];
      out.push(Math.abs(t.checks.weightsSum - 1) < 1e-9 ? { severity: 'ok', msg: 'Weights sum to 1.' } : { severity: 'error', msg: 'Weights do not sum to 1.', fix: 'Go back to step 6.1.' });
      out.push(t.checks.minNorm > 0 ? { severity: 'ok', msg: 'Every column norm is above 0 (smallest ' + f4(t.checks.minNorm) + ').' } : { severity: 'error', msg: 'A criterion has a column norm of 0: all alternatives score 0 on it.', fix: 'Go back to Stage 4 and revise the ratings so that every criterion has a value above 0.' });
      out.push(t.checks.cInRange ? { severity: 'ok', msg: 'All closeness values are between 0 and 1.' } : { severity: 'error', msg: 'A closeness value is outside 0 to 1.', fix: 'Check the decision matrix.' });
      var st = E.topsisStability(c.r.matrix, c.w), ch = st.removal.filter(function (r) { return !r.sameRanking; }).map(function (r) { return CL[r.removed]; });
      out.push({ severity: 'info', msg: ch.length ? 'Rank stability: the ranking changes when ' + ch.join(' or ') + ' is removed (one criterion at a time).' : 'Rank stability: the ranking is the same when any single criterion is removed.', fix: '' });
      return out;
    },
    say: function () {
      var c = topCtx(), t = E.topsis(c.r.matrix, c.w), codes = c.r.evals, order = E.orderDesc(t.C.length, function (i) { return t.C[i]; }), last = order[order.length - 1];
      var o = [fill(T.say['6.2a'], { a: codes[order[0]].name + ' (' + codes[order[0]].code + ')', c: f4(t.C[order[0]]), b: codes[order[1]].code, c2: f4(t.C[order[1]]), w: codes[last].code, d: f4(t.C[last]) })];
      var st = E.topsisStability(c.r.matrix, c.w), ch = st.removal.filter(function (r) { return !r.sameRanking; }).map(function (r) { return CL[r.removed]; });
      o.push(ch.length ? fill(T.say['6.2b_diff'], { list: ch.join(' or ') }) : T.say['6.2b_same']);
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
      var t = S.alts[a][A][j]; out.targets.push([ev[a].code, A, ax[A][i].name, t.rating, t.grade || 'no indicator']);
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
            var rec = { alt: e.code, axis: A, target: ax[A][e.idx[A][j]].name, from: t.rating, to: LEVELS[nl], ahpWinner: ev[s2.best].code, topWinner: ev[tw].code, gap: gap, ahpChanged: s2.best !== W, topChanged: tw !== baseTop };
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
    var h = '<section class="part" id="sec_robust" style="border-left-color:#8E46A6"><h3>Robustness panel</h3><p class="note" id="robust_label"><b>' + esc(lab) + '</b></p>';
    if (!o.methodsAgree) h += '<p id="robust_disagree"><b>' + esc(fill(T.say['G1_disagree'], { a: o.codeW, b: o.codeTW })) + '</b></p>';
    h += '<h4>(a) Targets, effect ratings and evidence grades of the AHP-preferred alternative (' + esc(o.codeW) + ') and the runner-up (' + esc(o.codeR) + ')</h4>' + APP.table('tbl_robust_targets', ['Alternative', 'Axis', 'Target', 'Effect rating', 'Evidence grade'], o.targets, [3]);
    h += '<h4>(b) One-level rating test (one rating at a time, moved one level up or down; levels 1, 0.67, 0.33, 0.11)</h4><p id="robust_rating_summary">' + o.tested + ' single rating changes tested (one rating moved one level at a time). The AHP winner changes in ' + o.nA + ' and the TOPSIS winner changes in ' + o.nT + '. Most sensitive rating (smallest AHP gap between ' + esc(o.codeW) + ' and ' + esc(o.codeR) + '): ' + esc(o.most ? o.most.alt + ', ' + o.most.axis + ' target ' + o.most.target + ', rating ' + o.most.from + ' to ' + o.most.to + ' (AHP gap ' + f4(o.most.gap) + ')' : 'none') + '.</p>';
    if (o.changes.length) h += APP.table('tbl_robust_rating', ['Alternative', 'Axis', 'Target', 'From', 'To', 'AHP winner', 'TOPSIS winner'], o.changes.slice(0, 15).map(function (c) { return [c.alt, c.axis, c.target, c.from, c.to, c.ahpWinner, c.topWinner]; }), [3, 4]);
    function beCell(v) { return inRange(v.star) ? f4(v.star) + ' (' + v.dir + ' this weight)' : 'none in 0..1'; }
    function beRows(list, nowW, win) { return [['Weight now', f4(nowW[0]), f4(nowW[1]), f4(nowW[2]), f4(nowW[3])]].concat(list.map(function (r) { return [r.code].concat(r.vals.map(beCell)); })); }
    h += '<h4>(c) Break-even weights: one row per alternative. Each cell is the weight of one criterion at which that alternative overtakes the winner (the other weights are rescaled proportionally); the text says on which side of it the winner stays ahead; "none in 0..1" means it never overtakes.</h4>' +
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
    var rs = o.changes.slice(0, 3).map(function (c) { return c.alt + ', ' + c.axis + ' target ' + c.target + ', ' + c.from + ' to ' + c.to + ' (AHP winner ' + c.ahpWinner + ', TOPSIS winner ' + c.topWinner + ')'; });
    return rs.length ? ' Ratings that change a winner: ' + rs.join('; ') + '.' : '';
  }
  APP.robustStatements = function () {
    var rb = robustness(), pre = APP.is520() ? '[Required for BEE 520] ' : '', o = [];
    o.push(pre + fill(T.say['G1a'], { a: rb.codeW, list: rb.targets.filter(function (t) { return t[0] === rb.codeW; }).map(function (t) { return t[2] + ' (' + t[3] + (t[4] ? ', ' + t[4] : ', no indicator') + ')'; }).join('; '), b: rb.codeR, list2: rb.targets.filter(function (t) { return t[0] === rb.codeR; }).map(function (t) { return t[2] + ' (' + t[3] + (t[4] ? ', ' + t[4] : ', no indicator') + ')'; }).join('; ') }));
    var desc = rb.most ? rb.most.alt + ', ' + rb.most.axis + ' target ' + rb.most.target + ', rating ' + rb.most.from + ' to ' + rb.most.to : 'none';
    o.push(pre + fill(rb.nA + rb.nT > 0 ? T.say['G1b'] : T.say['G1b_none'], { nA: rb.nA, nTotal: rb.tested, nT: rb.nT, desc: desc }) + ratingsText(rb));
    o.push(pre + (rb.nearest ? fill(T.say['G1c_ahp'], { who: rb.nearest.who, a: rb.codeW, crit: rb.nearest.crit, wstar: f4(rb.nearest.star), w: f4(rb.nearest.now), dir: rb.nearest.dir }) : fill(T.say['G1c_ahp_none'], { a: rb.codeW })));
    o.push(pre + (rb.nearestT ? fill(T.say['G1c_top'], { who: rb.nearestT.whoT, a: rb.codeTW, crit: rb.nearestT.crit, wstar: f4(rb.nearestT.tstar), w: f4(rb.nearestT.nowT), dir: rb.nearestT.tdir }) : fill(T.say['G1c_top_none'], { a: rb.codeTW })));
    o.push(pre + robustStatement(rb));
    return o;
  };

  APP.steps['7'] = {
    show: function (el) {
      var k = comparison(), ev = k.ev, og = APP.ahp.outsideGroups(k.c.r), A = APP.ahp;
      var rows = ev.map(function (e, i) { return [e.code, e.name, f4(k.ahp.global[i]), k.ahp.rank[i], f4(k.top.C[i]), k.top.rank[i]]; });
      var add = Math.min(2, og.remaining);
      el.innerHTML = '<h4>Final comparison (scores are not comparable between methods; compare ranks)</h4>' + APP.table('tbl_comparison', ['Code', 'Alternative', 'AHP priority', 'AHP rank', 'TOPSIS closeness C', 'TOPSIS rank'], rows, [2, 3, 4, 5]) +
        '<p class="note" id="cmp_weights">AHP weights: ' + wtxt(A.carried(k.c.r).res.w) + '. TOPSIS weights: ' + wtxt(k.c.w) + ' (' + esc(k.c.source) + ').</p>' +
        '<p id="cmp_counts">' + esc(A.countText(k.c.r)) + '.</p>' +
        '<p class="viewctl"><button id="btn_more_members"' + (add > 0 ? '' : ' disabled') + '>' + (add > 0 ? 'Return to Step 5.2 to add ' + add + ' more outside member' + (add === 1 ? '' : 's') : 'No more outside groups to add.') + '</button><br><span class="note" id="more_note">' + (add > 0 ? og.remaining + ' outside group' + (og.remaining === 1 ? ' is' : 's are') + ' still available.' : 'Every group that is not targeted and has a stake is already an outside member.') + '</span></p>' + robustHtml();
      $('btn_more_members').onclick = function () {
        var og2 = A.outsideGroups(k.c.r), a2 = Math.min(2, og2.remaining); if (a2 < 1) return;
        var nm = APP.resetNames('5.2', true);
        APP.askConfirm('Adding ' + a2 + ' outside member' + (a2 === 1 ? '' : 's') + ' returns to Step 5.2 and resets ' + (nm || 'nothing else') + ' (your entries there are kept but must be confirmed again). Continue?', function () {
          S.ahp.nOutside += a2; S.rerunLine = 're-run with ' + S.ahp.nOutside + ' outside synthetic members'; S.ahp.outsideCustom = false; S.top.custom = false; S.top.outside = null;
          APP.invalidateFrom('5.2'); APP.go('5.2');
        });
      };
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

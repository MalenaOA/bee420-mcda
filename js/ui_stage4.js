/* Stage 5: AHP (5.1 pairwise judgments of the members, 5.2 synthetic members with Tables 9 and 10, 5.3 alternatives and synthesis with Tables 11 to 13). */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, T = window.TEXTS, E = window.ENGINE, esc = APP.esc, $ = APP.$, fill = APP.fill, pct = APP.pct;
  var CL = E.CRITERIA4.slice(), CNAME = CL;
  S.ahp = { resolve: '', nOutside: 2, judg: {}, outside: null, outsideCustom: false };
  function f3(x) { return Number(x).toFixed(3); }
  function wtxt(w) { return w.map(f3).join(' / '); }

  function members() { return S.info.members.map(function (n, i) { return n || ('Member ' + (i + 1)); }); }
  function humanJ() { // [{name, j (6 or null)}]
    return members().map(function (n, i) {
      var j = S.ahp.judg[i] || [], ok = true, v = [];
      for (var k = 0; k < 6; k++) { var x = parseFloat(j[k]); if (!(x > 0)) ok = false; v.push(x); }
      return { name: n, j: ok ? v : null, count: v.filter(function (x) { return x > 0; }).length };
    });
  }
  function ctx() { // decision matrix etc.
    var r = APP.evalAlts();
    if (!r) return null;
    r.matrix = E.decisionMatrix(r.evals);
    return r;
  }
  function candidates(r) { // groups no alternative targets and that have a stake (a beneficiary profile)
    var P = APP.project, targeted = Object.create(null), cand = [];
    r.alts.forEach(function (a) { a.X.forEach(function (t) { targeted[t.target] = true; }); });
    P.groups.forEach(function (g, i) { if (!targeted[g.name] && APP.res.c3.groupTotal[i] > 0) cand.push(i); });
    return cand;
  }
  function outsideGroups(r) {
    var cand = candidates(r), cur = S.ahp.outside, n = S.ahp.nOutside;
    var valid = S.ahp.outsideCustom && cur && cur.length === Math.min(n, cand.length) && cur.every(function (i) { return cand.indexOf(i) >= 0; }) && cur.filter(function (x, k) { return cur.indexOf(x) === k; }).length === cur.length;
    if (!valid) { S.ahp.outside = E.shuffle(cand, E.mulberry32(S.seed)).slice(0, n); S.ahp.outsideCustom = false; }
    return { cand: cand, sel: S.ahp.outside, remaining: cand.length - S.ahp.outside.length };
  }
  function countText(r) {
    var n = E.topTargetedGroups(r.evals, r.ax).length, m = outsideGroups(r).sel.length, t = n + m;
    var h = humanJ().length;
    return h + ' member' + (h === 1 ? '' : 's') + ' + ' + t + ' synthetic members (' + n + ' for your targeted stakeholder groups, ' + m + ' outside) = ' + (h + t) + ' members';
  }
  function synthetic(r, outOverride) {
    var P = APP.project, ax = r.ax, out = [], tops = E.topTargetedGroups(r.evals, ax);
    tops.forEach(function (g) { out.push({ idx: g.index, why: 'member for a targeted stakeholder group: highest-priority stakeholder group targeted by ' + r.evals.filter(function (e) { return e.idx.X.some(function (i) { return ax.X[i].index === g.index; }); }).map(function (e) { return e.code; }).join(', ') }); });
    (outOverride || outsideGroups(r).sel).forEach(function (gi, k) { out.push({ idx: gi, why: 'outside member ' + (k + 1) + ' (no alternative targets this stakeholder group)' }); });
    return out.map(function (o) {
      var m = E.syntheticMember(P, APP.res, ax, r.alts, r.evals, o.idx, r.matrix);
      m.why = o.why; return m;
    });
  }
  function allSets(r) { // {humans, all, synth, hum}
    var hum = humanJ(), syn = synthetic(r);
    var hj = hum.filter(function (h) { return h.j; }).map(function (h) { return h.j; });
    var aj = hj.concat(syn.map(function (m) { return m.judgments; }));
    return { hum: hum, syn: syn, humansJ: hj, allJ: aj };
  }
  function groupResult(js) {
    var g = E.groupJudgments(js), M = E.matrixFromJudgments(g), r = E.ahpWeights(M);
    r.judg = g; r.M = M; return r;
  }
  function carried(r) {
    var s = allSets(r), js = s.allJ;   // v7: the weights always use the judgments of all members (students and synthetic members)
    return { s: s, js: js, res: groupResult(js) };
  }

  function pairOptions(A, B) {
    var h = '<option value="">(choose)</option>';
    for (var v = 9; v >= 2; v--) h += '<option value="' + v + '">' + A + ' ' + v + '</option>';
    h += '<option value="1">Same</option>';
    for (v = 2; v <= 9; v++) h += '<option value="' + (1 / v) + '">' + B + ' ' + v + '</option>';
    return h;
  }
  function needAlts() { return !APP.evalAlts() ? [{ severity: 'error', msg: 'The alternatives are incomplete. Go back to Stage 4.', fix: 'Complete steps 4.1 to 4.3.' }] : null; }

  // ------------------------------------------------------------- 4.1
  function memberTable() {
    var hum = humanJ(), rows = [];
    hum.forEach(function (h, i) {
      if (h.j) { var r = E.ahpWeights(E.matrixFromJudgments(h.j)); rows.push([h.name].concat(r.w.map(f3), [r.lambda.toFixed(3), r.ci.toFixed(3), r.cr.toFixed(3), r.cr < 0.1 ? 'OK' : 'CR too high'])); }
      else rows.push([h.name, '', '', '', '', '', '', '', 'incomplete (' + h.count + ' of 6)']);
    });
    var hj = hum.filter(function (h) { return h.j; }).map(function (h) { return h.j; });
    if (hj.length > 1) { var gr = E.ahpWeights(E.matrixFromJudgments(E.groupJudgments(hj))); rows.push(['Group (geometric mean)'].concat(gr.w.map(f3), [gr.lambda.toFixed(3), gr.ci.toFixed(3), gr.cr.toFixed(3), gr.cr < 0.1 ? 'OK' : 'CR above 0.10 (members only; step 5.2 checks the group with the synthetic members)'])); }
    return APP.table('tbl_member_weights', ['Member'].concat(CL.map(function (c) { return 'Weight: ' + c; }), ['lambda max', 'CI', 'CR', 'Status']), rows, [1, 2, 3, 4, 5, 6, 7]);
  }
  function findCycles(j6) { // judgments forming a cycle A > B > C > A
    var M = E.matrixFromJudgments(j6), out = [], seen = Object.create(null);
    for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) for (var c = 0; c < 4; c++) {
      if (a === b || b === c || a === c) continue;
      if (M[a][b] > 1 + 1e-9 && M[b][c] > 1 + 1e-9 && M[c][a] > 1 + 1e-9) { var key = [a, b, c].sort().join(''); if (seen[key]) continue; seen[key] = 1; out.push(CL[a] + ' > ' + CL[b] + ' > ' + CL[c] + ' > ' + CL[a]); }
    }
    return out.join('; ');
  }
  function anyBadCR() {
    var hum = humanJ().filter(function (h) { return h.j; });
    if (hum.some(function (h) { return E.ahpWeights(E.matrixFromJudgments(h.j)).cr >= 0.1; })) return true;
    if (hum.length > 1 && E.ahpWeights(E.matrixFromJudgments(E.groupJudgments(hum.map(function (h) { return h.j; })))).cr >= 0.1) return true;
    return false;
  }
  function resolveHtml() {
    return '<div id="resolve_wrap">' + (anyBadCR() ? '<label for="resolve_inconsistent">How did you resolve inconsistent judgments? (a member or the group has CR above 0.10; goes into the report notes)</label><textarea id="resolve_inconsistent" class="wide" maxlength="600">' + esc(S.ahp.resolve || '') + '</textarea>' : '') + '</div>';
  }
  function wireResolve() { var t = $('resolve_inconsistent'); if (t) t.oninput = function (e) { S.ahp.resolve = e.target.value; }; }
  APP.steps['5.1'] = {
    show: function (el) {
      var names = members(), P = E.PAIR_LABELS;
      var h = '';
      var left = '<h4>Saaty scale</h4>' + APP.table('tbl_saaty', ['Value', 'Meaning'], [[1, 'equally important'], [3, 'moderately more important'], [5, 'strongly more important'], [7, 'very strongly more important'], [9, 'extremely more important'], ['2, 4, 6, 8', 'in between']]) + '<p>For every pair, choose the more important criterion and how much ("Same" = equally important).</p><div id="tbl_ahp_members">';
      names.forEach(function (n, i) {
        left += '<div class="card"><h5>' + esc(n) + '</h5>' + E.PAIRS.map(function (p, j) {
          var cur = (S.ahp.judg[i] || [])[j];
          return '<label for="ahp_m' + (i + 1) + '_p' + (j + 1) + '">' + P[j] + ' <span class="note">(choose the more important criterion and n = 2 to 9)</span></label><select id="ahp_m' + (i + 1) + '_p' + (j + 1) + '" data-i="' + i + '" data-j="' + j + '">' + pairOptions(CL[p[0]], CL[p[1]]).replace('value="' + cur + '"', 'value="' + cur + '" selected') + '</select>';
        }).join('') + '</div>';
      });
      left += '</div><div id="resolve_box">' + resolveHtml() + '</div>';
      h += '<div id="member_box"><h4>Weights and consistency of each member</h4>' + memberTable() + '</div>';
      if (APP.isTillamook && APP.isTillamook() && window.TILLAMOOK_EXAMPLE) left = '<p id="ahp_example_box"><button type="button" id="btn_load_ahp_example">Load example AHP judgments (Tillamook)</button><br><span class="note">Optional: fills the judgments of members 1 and 2 with two example members (class activity). A third (or further) member must type their own judgments.</span></p>' + left;
      el.innerHTML = '<div class="to-left" id="form_41">' + left + '</div>' + h; wireResolve();
      if ($('btn_load_ahp_example')) $('btn_load_ahp_example').onclick = function () {
        var m = window.TILLAMOOK_EXAMPLE.ahp;
        m.forEach(function (js, i) { if (i < names.length) { S.ahp.judg[i] = S.ahp.judg[i] || []; js.forEach(function (v, j) { S.ahp.judg[i][j] = String(v); }); } });
        APP.invalidateFrom('5.1'); APP.rerenderShow();
      };
      el.querySelectorAll('select[data-i]').forEach(function (s) {
        s.onchange = function (e) {
          var i = +s.dataset.i, j = +s.dataset.j; S.ahp.judg[i] = S.ahp.judg[i] || []; S.ahp.judg[i][j] = e.target.value;
          APP.invalidateFrom('5.1'); $('member_box').innerHTML = '<h4>Weights and consistency of each member</h4>' + memberTable(); $('resolve_box').innerHTML = resolveHtml(); wireResolve(); APP.refresh();
        };
      });
    },
    checks: function () {
      var out = [], bad = 0, hum = humanJ(), ind = APP.is520();
      hum.forEach(function (h, i) {
        if (!h.j) { bad++; out.push({ severity: 'error', msg: (ind ? 'You have' : h.name + ' has') + ' entered ' + h.count + ' of 6 judgments.', fix: ind ? 'Choose a value for every pair in your row.' : 'Choose a value for every pair in the row of ' + h.name + '.' }); return; }
        var r = E.ahpWeights(E.matrixFromJudgments(h.j));
        var cyc = r.cr >= 0.1 ? findCycles(h.j) : '';
        if (r.cr >= 0.1) out.push({ severity: 'warn', msg: (ind ? 'Your judgments have' : APP.trunc(h.name) + ': ') + ' CR = ' + r.cr.toFixed(3) + ', which is not below 0.10: the judgments are inconsistent. This is allowed here, but step 5.2 blocks if the group CR of all members is above 0.10.', fix: (cyc ? 'These weights are not meaningful: the judgments form a cycle (' + cyc + '). Revise the pairs. ' : '') + (ind ? T.individual.review : 'Ask ' + h.name + ' to review the pairs (if A is more important than B and B more than C, then A should be clearly more important than C).') });
      });
      var hjs = hum.filter(function (h) { return h.j; }).map(function (h) { return h.j; });
      if (hjs.length > 1) { var gr2 = E.ahpWeights(E.matrixFromJudgments(E.groupJudgments(hjs))); if (gr2.cr >= 0.1) out.push({ severity: 'warn', msg: 'The group CR of your members is ' + gr2.cr.toFixed(3) + ', above 0.10. Step 5.2 checks the group CR of all members (with the synthetic members) and blocks if it is above 0.10.', fix: 'Let the members revise the pairs on which they disagree most.' }); }
      if (!bad) out.unshift({ severity: 'ok', msg: ind ? 'You entered the 6 pairwise judgments.' : 'All members entered the 6 pairwise judgments.' });
      return out;
    },
    say: function () {
      return humanJ().map(function (h) { var r = E.ahpWeights(E.matrixFromJudgments(h.j)); return fill(T.say['5.1'], { member: h.name, w: wtxt(r.w), cr: r.cr.toFixed(3) }); });
    }
  };

  // ------------------------------------------------------------- 5.2: Table 9 and Table 10
  function jt(x) { return x >= 1 ? String(Math.round(x * 100) / 100) : '1/' + Math.round(1 / x); }   // Saaty scale: 1 to 9 or 1/2 to 1/9
  function memberList(r) { // students first, then the synthetic members: {name, j (6), w (4), cr}
    var s = allSets(r), out = [];
    s.hum.forEach(function (h) { if (h.j) { var w = E.ahpWeights(E.matrixFromJudgments(h.j)); out.push({ name: h.name, j: h.j, w: w.w, cr: w.cr }); } });
    s.syn.forEach(function (m) { out.push({ name: APP.project.groups[m.groupIndex].name + ' (synthetic)', j: m.judgments, w: m.weights, cr: m.cr }); });
    return out;
  }
  function table9(r) {
    var ms = memberList(r), g = groupResult(allSets(r).allJ);
    return { head: ['Member'].concat(E.PAIR_LABELS), rows: ms.map(function (m) { return [m.name].concat(m.j.map(jt)); }).concat([['All members (geometric mean)'].concat(g.judg.map(f3))]) };
  }
  function table10(r) {
    var ms = memberList(r), g = groupResult(allSets(r).allJ);
    return { head: ['Member'].concat(CL, ['CR']), rows: ms.map(function (m) { return [m.name].concat(m.w.map(f3), [f3(m.cr)]); }).concat([['All members (used)'].concat(g.w.map(f3), [f3(g.cr)])]) };
  }
  APP.steps['5.2'] = {
    show: function (el) {
      var r = ctx();
      if (!r) { el.innerHTML = '<p>Complete Stage 4 first.</p>'; return; }
      var og = outsideGroups(r), P = APP.project;
      var h = '<div class="to-left" id="form_52"><p class="note">Only stakeholder groups that no alternative targets and that have a beneficiary profile can be outside members. The default outside members are drawn at random; you may choose others.</p><div class="row">';
      og.sel.forEach(function (cur, k) {
        h += '<div><label for="syn_out_' + (k + 1) + '">Outside member ' + (k + 1) + '</label><select id="syn_out_' + (k + 1) + '">' +
          og.cand.filter(function (i) { return i === cur || og.sel.indexOf(i) < 0; }).map(function (i) { return '<option value="' + i + '"' + (cur === i ? ' selected' : '') + '>' + esc(P.groups[i].name) + '</option>'; }).join('') + '</select></div>';
      });
      var t9 = table9(r), t10 = table10(r);
      h += '</div></div><p id="syn_counts"><b>' + esc(countText(r)) + '</b></p><div id="syn_box">' +
        '<h4>Table 9. Pairwise comparison of criteria</h4><div class="scroll">' + APP.table('tbl_t9', t9.head, t9.rows, [1, 2, 3, 4, 5, 6]) + '</div>' +
        '<h4>Table 10. Criterion Weights</h4>' + APP.table('tbl_t10', t10.head, t10.rows, [1, 2, 3, 4, 5]) + '</div>';
      el.innerHTML = h;
      og.sel.forEach(function (_, k) {
        $('syn_out_' + (k + 1)).onchange = function () {
          S.ahp.outside = og.sel.map(function (__, q) { return parseInt($('syn_out_' + (q + 1)).value, 10); }); S.ahp.outsideCustom = true;
          APP.invalidateFrom('5.2'); APP.rerenderShow();
        };
      });
    },
    checks: function () {
      var n = needAlts(); if (n) return n;
      var r = ctx(), og = outsideGroups(r), out = [];
      if (og.sel.some(function (x, k) { return og.sel.indexOf(x) !== k; })) { out.push({ severity: 'error', msg: 'The outside members must be different stakeholder groups.', fix: 'Choose different stakeholder groups.' }); return out; }
      if (!allSets(r).humansJ.length) return [{ severity: 'error', msg: 'There are no member judgments to aggregate.', fix: 'Go back to step 5.1.' }];
      if (og.cand.length < S.ahp.nOutside) out.push({ severity: 'warn', msg: og.cand.length === 0 ? 'No stakeholder group is left outside the alternatives, so no outside members can be added.' : 'Only ' + og.cand.length + ' stakeholder group' + (og.cand.length === 1 ? ' is' : 's are') + ' not targeted by any alternative and ' + (og.cand.length === 1 ? 'has' : 'have') + ' a beneficiary profile, so fewer than ' + S.ahp.nOutside + ' outside members are possible.', fix: 'This is allowed. Fewer outside voices are heard.' });
      out.push({ severity: 'ok', msg: countText(r) + '. Outside members are stakeholder groups that no alternative targets and that have a stake.' });
      var c = carried(r);
      if (c.res.cr < 0.1) out.push({ severity: 'ok', msg: 'The judgments of all members are consistent: CR = ' + c.res.cr.toFixed(3) + ' (below 0.10).' });
      else out.push({ severity: 'error', msg: 'The judgments of all members are inconsistent: CR = ' + c.res.cr.toFixed(3) + ' is not below 0.10.', fix: 'Choose other outside members above, or go back to step 5.1 and revise the pairs (if A is more important than B and B more than C, then A should be clearly more important than C).' });
      var sy0 = c.s.syn;
      for (var a1 = 0; a1 < sy0.length; a1++) for (var b1 = a1 + 1; b1 < sy0.length; b1++) {
        var same = sy0[a1].judgments.every(function (v, k) { return Math.abs(v - sy0[b1].judgments[k]) < 1e-9; });
        if (!same) continue;
        var pa = APP.project.groups[sy0[a1].groupIndex], pb = APP.project.groups[sy0[b1].groupIndex];
        var sameProf = Object.keys(pa.profile).length === Object.keys(pb.profile).length && Object.keys(pa.profile).every(function (k) { return pa.profile[k] === pb.profile[k]; });
        out.push({ severity: 'info', msg: 'Note: ' + APP.gdisp(pa.name) + ' and ' + APP.gdisp(pb.name) + ' have identical stakes and judgments because ' + (sameProf ? 'their beneficiary profiles are identical (and so are their ecosystem attribute interests)' : 'they hold the same beneficiaries in the targeted alternatives and the ratings are the same') + '. Identical members count twice in the geometric mean.', fix: '' });
      }
      c.s.syn.forEach(function (m) { if (m.cr >= 0.1) out.push({ severity: 'info', msg: 'Note (no confirmation needed): synthetic member ' + APP.project.groups[m.groupIndex].name + ' has CR = ' + m.cr.toFixed(3) + '. Synthetic judgments are rounded to the Saaty scale and limited to 1/9..9, which creates inconsistency; only the CR of all members together must be below 0.10.', fix: '' }); });
      c.s.hum.forEach(function (h) { if (h.j && E.ahpWeights(E.matrixFromJudgments(h.j)).cr >= 0.1 && c.res.cr < 0.1) out.push({ severity: 'warn', msg: (APP.is520() ? 'Your own judgments are' : APP.trunc(h.name) + "'s own judgments are") + ' inconsistent (CR = ' + E.ahpWeights(E.matrixFromJudgments(h.j)).cr.toFixed(3) + ') although the CR of all members passes.', fix: 'Review the pairs in step 5.1; you may continue and explain it in your report.' }); });
      return out;
    },
    say: function () {
      var r = ctx(), syn = synthetic(r), c = carried(r);
      return [fill(T.say['5.2'], { list: APP.list(syn.map(function (m) { return APP.project.groups[m.groupIndex].name; })), counts: countText(r), note: 'They are optional extra voices built from the profile of each stakeholder group; the same stakeholder group is never used twice.' }),
        fill(T.say['5.2w'], { w: wtxt(c.res.w), cr: f3(c.res.cr), n: String(c.js.length) })];
    }
  };

  // ------------------------------------------------------------- 5.3: decision matrix, Tables 11 to 13
  function cappedLabel(a, b) { // null when the ratio is not capped
    if (a === 0 && b === 0) return '1 (both scores 0)';
    if (b === 0) return '9 (capped: score 0)';
    if (a === 0) return '1/9 (capped: score 0)';
    var raw = a / b;
    if (raw > 9) return '9 (capped: ratio ' + raw.toFixed(3) + ')';
    if (raw < 1 / 9) return '1/9 (capped: ratio ' + raw.toFixed(3) + ')';
    return null;
  }
  function synthesis(r) {
    var c = carried(r), syn = E.ahpSynthesis(r.matrix, c.res.w, {});
    return { c: c, syn: syn, ov: { o: {}, probs: [], pending: {} } };
  }
  function ahpTables(r) {
    var x = synthesis(r), s = x.syn, ev = r.evals, M = r.matrix, rows11 = [], order = E.orderDesc(s.global.length, function (i) { return s.global[i]; });
    for (var i = 0; i < ev.length; i++) for (var j = i + 1; j < ev.length; j++) {
      rows11.push([ev[i].code + ' vs ' + ev[j].code].concat(CL.map(function (_, c) { var cl = cappedLabel(M[i][c], M[j][c]); return cl || f3(E.altJudgments(M.map(function (row) { return row[c]; }))[i][j]); })));
    }
    return {
      x: x,
      dm: { head: ['Alternative'].concat(CL), rows: ev.map(function (e, k) { return [e.code].concat(M[k].map(f3)); }) },
      t11: { head: ['Pair'].concat(CL), rows: rows11 },
      t12: { head: ['Alternative'].concat(CL), rows: ev.map(function (e, k) { return [e.code].concat(s.local.map(function (l) { return f3(l[k]); })); }) },
      t13: { head: ['Alternative', 'Global priority', 'Rank'], rows: order.map(function (k) { return [ev[k].code, f3(s.global[k]), s.rank[k]]; }) }
    };
  }
  APP.steps['5.3'] = {
    show: function (el) {
      var r = ctx();
      if (!r) { el.innerHTML = '<p>Complete Stage 4 first.</p>'; return; }
      var t = ahpTables(r), s = t.x.syn, ev = r.evals;
      el.innerHTML = '<p>Criterion weights used (Table 10, all members): <b id="weights_carried">' + esc(wtxt(t.x.c.res.w)) + '</b> (' + esc(CL.join(' / ')) + '; CR ' + f3(t.x.c.res.cr) + ').</p>' +
        '<h4>Decision matrix (scores from Stage 4)</h4>' + APP.table('tbl_decision_matrix', t.dm.head, t.dm.rows, [1, 2, 3, 4]) +
        '<h4>Table 11. Pairwise comparison matrix of alternatives</h4>' + APP.table('tbl_t11', t.t11.head, t.t11.rows, [1, 2, 3, 4]) +
        '<h4>Table 12. Alternative Priority Weights</h4>' + APP.table('tbl_t12', t.t12.head, t.t12.rows, [1, 2, 3, 4]) +
        '<h4>Table 13. Alternatives Rank by AHP</h4>' + APP.table('tbl_t13', t.t13.head, t.t13.rows, [1, 2]) +
        '<p id="synth_result">Best alternative: <b>' + esc(ev[s.best].code) + '</b>; margin over second (best - second) / best = ' + pct(s.margin) + '% (' + s.verdict + ').</p>' +
        '<p class="note" id="local_cr">Consistency of the alternative comparisons (CR): ' + s.localCR.map(function (c2, i) { return CL[i] + ' ' + c2.toFixed(3); }).join(', ') + '.</p>';
    },
    checks: function () {
      var n = needAlts(); if (n) return n;
      var r = ctx(), x = synthesis(r), out = [];
      if (x.c.res.cr >= 0.1) out.push({ severity: 'error', msg: 'The criteria matrix is inconsistent: CR = ' + x.c.res.cr.toFixed(3) + '.', fix: 'Go back to step 5.2.' });
      x.syn.localCR.forEach(function (c, i) { if (c >= 0.1) out.push({ severity: 'warn', msg: 'The comparison of the alternatives under ' + CL[i] + ' has CR = ' + c.toFixed(3) + ' because ratio judgments are limited to 1/9..9 (a score of 0 or a ratio beyond 9 is capped).', fix: 'This is allowed: the cap comes from the scores of Stage 4. Mention it in your report.' }); });
      if (!out.length) out.push({ severity: 'ok', msg: 'Criteria matrix consistent (CR ' + x.c.res.cr.toFixed(3) + '); the alternatives are compared with the ratio of their scores.' });
      return out;
    },
    say: function () {
      var r = ctx(), x = synthesis(r), s = x.syn, w = x.c.res.w, ev = r.evals, out = [];
      var order = E.orderDesc(s.global.length, function (i) { return s.global[i]; });
      out.push(fill(T.say['5.3a'], { a: ev[s.best].name + ' (' + ev[s.best].code + ')', m: pct(s.margin), b: ev[order[1]] ? ev[order[1]].code : '-' }));
      var wo = E.orderDesc(4, function (i) { return w[i]; }).map(function (i) { return CL[i] + ' ' + f3(w[i]); }).join(' > ');
      out.push(fill(T.say['5.3b'], { order: wo, cr: f3(x.c.res.cr) }));
      out.push(fill(T.say['5.3c'], { list: order.map(function (i) { return ev[i].code + ' ' + f3(s.global[i]); }).join(', ') }));
      if (s.margin < 0.05) out.push(T.say['5.3d']);
      return out;
    }
  };
  APP.ahp = { countText: countText, candidates: candidates, ctx: ctx, carried: carried, allSets: allSets, synthetic: synthetic, groupResult: groupResult, outsideGroups: outsideGroups, humanJ: humanJ, synthesis: synthesis, f3: f3, wtxt: wtxt,
    table9: table9, table10: table10, ahpTables: ahpTables, cappedLabel: cappedLabel };
})();

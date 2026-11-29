/* Stage 5: AHP (4.1 human members, 4.2 synthetic members, 4.3 group judgment and consistency, 4.4 alternatives and synthesis). */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, T = window.TEXTS, E = window.ENGINE, esc = APP.esc, $ = APP.$, fill = APP.fill, pct = APP.pct;
  var CL = ['X', 'Y', 'Z', 'L'], CNAME = ['X Stakeholder support', 'Y Beneficiary benefit', 'Z Environmental benefit', 'L SES linkage'];
  S.ahp = { resolve: '', nOutside: 2, judg: {}, outside: null, outsideCustom: false, carry: 'all', discussion: '', ov: {}, reasons: {} };
  function f3(x) { return Number(x).toFixed(4); }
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
    var P = APP.project, targeted = {}, cand = [];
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
    return h + ' human member' + (h === 1 ? '' : 's') + ' + ' + t + ' synthetic members (' + n + ' for your targeted groups, ' + m + ' outside) = ' + (h + t) + ' members';
  }
  function synthetic(r, outOverride) {
    var P = APP.project, ax = r.ax, out = [], tops = E.topTargetedGroups(r.evals, ax);
    tops.forEach(function (g) { out.push({ idx: g.index, why: 'targeted-group member: highest-priority group targeted by ' + r.evals.filter(function (e) { return e.idx.X.some(function (i) { return ax.X[i].index === g.index; }); }).map(function (e) { return e.code; }).join(', ') }); });
    (outOverride || outsideGroups(r).sel).forEach(function (gi, k) { out.push({ idx: gi, why: 'outside member ' + (k + 1) + ' (no alternative targets this group)' }); });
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
    var s = allSets(r), js = S.ahp.carry === 'humans' ? s.humansJ : s.allJ;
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
      if (h.j) { var r = E.ahpWeights(E.matrixFromJudgments(h.j)); rows.push([h.name].concat(r.w.map(f3), [r.lambda.toFixed(4), r.ci.toFixed(4), r.cr.toFixed(4), r.cr < 0.1 ? 'OK' : 'CR too high'])); }
      else rows.push([h.name, '', '', '', '', '', '', '', 'incomplete (' + h.count + ' of 6)']);
    });
    var hj = hum.filter(function (h) { return h.j; }).map(function (h) { return h.j; });
    if (hj.length > 1) { var gr = E.ahpWeights(E.matrixFromJudgments(E.groupJudgments(hj))); rows.push(['Group of the human members (geometric mean)'].concat(gr.w.map(f3), [gr.lambda.toFixed(4), gr.ci.toFixed(4), gr.cr.toFixed(4), gr.cr < 0.1 ? 'OK' : 'CR above 0.10: Step 5.3 will block if carried forward'])); }
    return APP.table('tbl_member_weights', ['Member', 'Weight X', 'Weight Y', 'Weight Z', 'Weight L', 'lambda max', 'CI', 'CR', 'Status'], rows, [1, 2, 3, 4, 5, 6, 7]);
  }
  function findCycles(j6) { // judgments forming a cycle A > B > C > A
    var M = E.matrixFromJudgments(j6), out = [], seen = {};
    for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) for (var c = 0; c < 4; c++) {
      if (a === b || b === c || a === c) continue;
      if (M[a][b] > 1 + 1e-9 && M[b][c] > 1 + 1e-9 && M[c][a] > 1 + 1e-9) { var key = [a, b, c].sort().join(''); if (seen[key]) continue; seen[key] = 1; out.push(CL[a] + ' vs ' + CL[b] + ', ' + CL[b] + ' vs ' + CL[c] + ' and ' + CL[c] + ' vs ' + CL[a] + ' (' + CL[a] + ' > ' + CL[b] + ' > ' + CL[c] + ' > ' + CL[a] + ')'); }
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
      var h = '<h4>Saaty scale</h4>' + APP.table('tbl_saaty', ['Value', 'Meaning'], [[1, 'equally important'], [3, 'moderately more important'], [5, 'strongly more important'], [7, 'very strongly more important'], [9, 'extremely more important'], ['2, 4, 6, 8', 'in between']]);
      h += '<h4>Criteria: X = Stakeholder support, Y = Beneficiary benefit, Z = Environmental benefit, L = SES linkage</h4>';
      var left = '<p>For every pair, choose the more important criterion and how much ("Same" = equally important).</p><div id="tbl_ahp_members">';
      names.forEach(function (n, i) {
        left += '<div class="card"><h5>' + esc(n) + '</h5>' + E.PAIRS.map(function (p, j) {
          var cur = (S.ahp.judg[i] || [])[j];
          return '<label for="ahp_m' + (i + 1) + '_p' + (j + 1) + '">' + P[j] + ' <span class="note">(choose "' + CL[p[0]] + ' n" if ' + CL[p[0]] + ' is more important, "' + CL[p[1]] + ' n" if ' + CL[p[1]] + ' is more important, n = 2 to 9; ' + CL[p[0]] + ' = ' + CNAME[p[0]].slice(2) + ', ' + CL[p[1]] + ' = ' + CNAME[p[1]].slice(2) + ')</span></label><select id="ahp_m' + (i + 1) + '_p' + (j + 1) + '" data-i="' + i + '" data-j="' + j + '">' + pairOptions(CL[p[0]], CL[p[1]]).replace('value="' + cur + '"', 'value="' + cur + '" selected') + '</select>';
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
        if (r.cr >= 0.1) out.push({ severity: 'warn', msg: (ind ? 'Your judgments have' : APP.trunc(h.name) + ': ') + ' CR = ' + r.cr.toFixed(4) + ', which is not below 0.10: the judgments are inconsistent. This is allowed here, but Step 5.3 blocks if the group CR that you carry forward is above 0.10.', fix: (cyc ? 'These weights are not meaningful: the judgments form a cycle. Revise the pairs ' + cyc + '. ' : '') + (ind ? T.individual.review : 'Ask ' + h.name + ' to review the pairs (for example if X > Y and Y > Z then X should be clearly > Z).') });
      });
      var hjs = hum.filter(function (h) { return h.j; }).map(function (h) { return h.j; });
      if (hjs.length > 1) { var gr2 = E.ahpWeights(E.matrixFromJudgments(E.groupJudgments(hjs))); if (gr2.cr >= 0.1) out.push({ severity: 'warn', msg: 'The group CR of the human members is ' + gr2.cr.toFixed(4) + ', above 0.10. Step 5.3 will block if you carry the humans-only version forward.', fix: 'Let the members revise the pairs with the largest disagreement, or plan to carry forward the humans + synthetic version (it must also be below 0.10).' }); }
      if (!bad) out.unshift({ severity: 'ok', msg: ind ? 'You entered the 6 pairwise judgments.' : 'All members entered the 6 pairwise judgments.' });
      return out;
    },
    say: function () {
      return humanJ().map(function (h) { var r = E.ahpWeights(E.matrixFromJudgments(h.j)); return fill(T.say['5.1'], { member: h.name, w: wtxt(r.w), cr: r.cr.toFixed(4) }); });
    }
  };

  // ------------------------------------------------------------- 4.2
  function synTable(r) {
    var syn = synthetic(r);
    return APP.table('tbl_synthetic', ['Synthetic member', 'Why', 'Stake X', 'Stake Y', 'Stake Z', 'Stake L', 'Judgments (' + E.PAIR_LABELS.join(', ') + ')', 'Weights X / Y / Z / L', 'CR'],
      syn.map(function (m) { return [APP.project.groups[m.groupIndex].name, m.why].concat(m.stakes.map(f3), [m.judgments.map(function (x) { return x >= 1 ? String(Math.round(x * 100) / 100) : '1/' + Math.round(1 / x); }).join(', '), wtxt(m.weights), m.cr.toFixed(4)]); }), [2, 3, 4, 5, 8]);
  }
  APP.steps['5.2'] = {
    show: function (el) {
      var r = ctx();
      if (!r) { el.innerHTML = '<p>Complete Stage 4 first.</p>'; return; }
      var og = outsideGroups(r), P = APP.project;
      var h = '<div class="to-left" id="form_42"><p class="note">Synthetic members are optional extra voices; the report prompt asks for your own judgments (report both versions). Seed of the random draw (from your project file): ' + S.seed + '. Only groups that no alternative targets and that have a beneficiary profile can be outside members. The default outside members come from the seed; you may choose others.</p><div class="row">';
      og.sel.forEach(function (cur, k) {
        h += '<div><label for="syn_out_' + (k + 1) + '">Outside member ' + (k + 1) + '</label><select id="syn_out_' + (k + 1) + '">' +
          og.cand.filter(function (i) { return i === cur || og.sel.indexOf(i) < 0; }).map(function (i) { return '<option value="' + i + '"' + (cur === i ? ' selected' : '') + '>' + esc(P.groups[i].name) + '</option>'; }).join('') + '</select></div>';
      });
      h += '</div></div><p id="syn_counts"><b>' + esc(countText(r)) + '</b></p><div id="syn_box"><h4>Synthetic members</h4><div class="scroll">' + synTable(r) + '</div></div>';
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
      if (og.sel.some(function (x, k) { return og.sel.indexOf(x) !== k; })) { out.push({ severity: 'error', msg: 'The outside members must be different groups.', fix: 'Choose different groups.' }); return out; }
      if (og.cand.length < S.ahp.nOutside) out.push({ severity: 'warn', msg: og.cand.length === 0 ? 'No stakeholder group is left outside the alternatives, so no outside members can be added.' : 'Only ' + og.cand.length + ' stakeholder group' + (og.cand.length === 1 ? ' is' : 's are') + ' not targeted by any alternative and ' + (og.cand.length === 1 ? 'has' : 'have') + ' a beneficiary profile, so fewer than ' + S.ahp.nOutside + ' outside members are possible.', fix: 'This is allowed. Fewer outside voices are heard.' });
      out.push({ severity: 'ok', msg: countText(r) + '. Outside members are groups that no alternative targets and that have a stake.' });
      var sy0 = synthetic(r);
      for (var a1 = 0; a1 < sy0.length; a1++) for (var b1 = a1 + 1; b1 < sy0.length; b1++) {
        var same = sy0[a1].judgments.every(function (v, k) { return Math.abs(v - sy0[b1].judgments[k]) < 1e-9; });
        if (!same) continue;
        var pa = APP.project.groups[sy0[a1].groupIndex], pb = APP.project.groups[sy0[b1].groupIndex];
        var sameProf = Object.keys(pa.profile).length === Object.keys(pb.profile).length && Object.keys(pa.profile).every(function (k) { return pa.profile[k] === pb.profile[k]; });
        out.push({ severity: 'info', msg: 'Note: ' + APP.gdisp(pa.name) + ' and ' + APP.gdisp(pb.name) + ' have identical stakes and judgments because ' + (sameProf ? 'their beneficiary profiles are identical (and so are their environmental attribute interests)' : 'they hold the same beneficiaries in the targeted alternatives and the ratings are the same') + '. Identical members count twice in the geometric mean.', fix: '' });
      }
      synthetic(r).forEach(function (m) { if (m.cr >= 0.1) out.push({ severity: 'info', msg: 'Note (no confirmation needed): synthetic member ' + APP.project.groups[m.groupIndex].name + ' has CR = ' + m.cr.toFixed(4) + '. Synthetic judgments are rounded to the Saaty scale and limited to 1/9..9, which creates inconsistency; the group geometric mean is what is checked in step 5.3.', fix: '' }); });
      return out;
    },
    say: function () {
      var r = ctx(), syn = synthetic(r);
      return [fill(T.say['5.2'], { list: APP.list(syn.map(function (m) { return APP.project.groups[m.groupIndex].name; })), counts: countText(r), note: 'They are optional extra voices built from the profile of each group; the same group is never used twice.' })];
    }
  };

  // ------------------------------------------------------------- 4.3
  function widest(js) {
    var sp = E.judgmentSpread(js), mx = Math.max.apply(null, sp.spread), tied = [];
    sp.spread.forEach(function (v, k) { if (v >= mx - 1e-9) tied.push(k); });
    return { sp: sp, tied: tied, label: tied.map(function (k) { return E.PAIR_LABELS[k]; }).join(' and '), value: mx };
  }
  function spreadTable(js) {
    var w = widest(js);
    return { sp: w.sp, html: APP.table('tbl_spread', ['Pair', 'Smallest judgment', 'Largest judgment', 'Spread = max - min of ln(judgment)', 'Widest'],
      E.PAIR_LABELS.map(function (p, k) { var v = js.map(function (m) { return m[k]; }); return [p, Math.min.apply(null, v).toFixed(4), Math.max.apply(null, v).toFixed(4), w.sp.spread[k].toFixed(4), w.tied.indexOf(k) >= 0 ? 'YES' : '']; }), [1, 2, 3]) };
  }
  function compareHtml(r) {
    var s = allSets(r), a = s.humansJ.length ? groupResult(s.humansJ) : null, b = groupResult(s.allJ);
    var rows = [];
    E.PAIR_LABELS.forEach(function (p, k) { rows.push([p + ' (group judgment)', a ? a.judg[k].toFixed(4) : '', b.judg[k].toFixed(4)]); });
    CL.forEach(function (c, i) { rows.push(['Weight ' + c, a ? a.w[i].toFixed(4) : '', b.w[i].toFixed(4)]); });
    rows.push(['lambda max', a ? a.lambda.toFixed(4) : '', b.lambda.toFixed(4)], ['CI', a ? a.ci.toFixed(4) : '', b.ci.toFixed(4)], ['CR', a ? a.cr.toFixed(4) : '', b.cr.toFixed(4)],
      ['Members', s.humansJ.length + ' human member' + (s.humansJ.length === 1 ? '' : 's'), countText(r)]);
    humanJ().forEach(function (h) { if (h.j) rows.push(['CR of ' + h.name + ' (own judgments)', E.ahpWeights(E.matrixFromJudgments(h.j)).cr.toFixed(4), '']); });
    return APP.table('tbl_group_compare', ['', 'Humans only', 'Humans + synthetic'], rows, [1, 2]);
  }
  function oneHuman() { return members().length === 1; }
  // when the other version of the group judgment passes, name the option that resolves the inconsistency
  function resolveOption(r, c, one) {
    var s = allSets(r), other = S.ahp.carry === 'humans' ? s.allJ : s.humansJ;
    if (!other.length) return '';
    var o = groupResult(other);
    if (o.cr >= 0.1) return '';
    var name = S.ahp.carry === 'humans' ? (one ? 'my judgments + synthetic members' : 'Team + synthetic members') : (one ? 'my judgments only' : 'Team only');
    return 'In the left column choose \"Carry forward: ' + name + '\" (CR ' + o.cr.toFixed(3) + '), which is consistent.';
  }
  APP.steps['5.3'] = {
    show: function (el) {
      var r = ctx();
      if (!r) { el.innerHTML = '<p>Complete Stage 4 first.</p>'; return; }
      var one = oneHuman();
      var teamTxt = one ? 'my judgments only' : 'Team only', allTxt = one ? 'my judgments + synthetic members' : 'Team + synthetic members';
      var left = '<p><b>Carry forward:</b></p><label style="font-weight:normal"><input type="radio" name="carry" id="carry_humans"' + (S.ahp.carry === 'humans' ? ' checked' : '') + '> ' + teamTxt + '</label>' +
        '<label style="font-weight:normal"><input type="radio" name="carry" id="carry_all"' + (S.ahp.carry === 'all' ? ' checked' : '') + '> ' + allTxt + ' (default)</label>' +
        '<label for="spread_discussion">' + (one ? esc(T.individual.spreadLabel) : 'Discussion: why do members disagree on the pair with the widest spread, and how do you resolve it? (required)') + '</label><textarea id="spread_discussion" class="wide" rows="6" style="height:130px" maxlength="600">' + esc(S.ahp.discussion) + '</textarea>';
      var h = '<div class="to-left" id="form_43">' + left + '</div><div id="compare_box">' + compareHtml(r) + '</div><div id="spread_box"></div>';
      el.innerHTML = h;
      function upd() {
        var rr = ctx(), c = carried(rr);
        var hjs = allSets(rr).humansJ, sj = allSets(rr).syn.map(function (m) { return m.judgments; });
        $('spread_box').innerHTML = one ? '' : '<h4>Spread among the human members</h4>' + spreadTable(hjs).html + '<p class="note" id="spread_note">Spread shows how much your members disagree on a pair; the largest spread is the pair to discuss.</p>' + '<p id="spread_widest">Widest spread among the humans: ' + esc(widest(hjs).label) + (widest(hjs).tied.length > 1 ? ' (tied). Discuss one of these pairs below.' : '. Discuss this pair below.') + '</p>' + (sj.length > 1 ? '<h4>Spread among the synthetic members (for information)</h4>' + spreadTable(sj).html.replace('id="tbl_spread"', 'id="tbl_spread_synth"') : '');
        $('compare_box').innerHTML = compareHtml(rr);
      }
      upd();
      ['carry_humans', 'carry_all'].forEach(function (id) { $(id).onchange = function () { S.ahp.carry = id === 'carry_humans' ? 'humans' : 'all'; APP.invalidateFrom('5.3'); upd(); APP.refresh(); }; });
      $('spread_discussion').oninput = function (e) { S.ahp.discussion = e.target.value; APP.invalidateFrom('5.3'); APP.refresh(); };
    },
    checks: function () {
      var n = needAlts(); if (n) return n;
      var r = ctx(), c = carried(r), out = [], one = oneHuman();
      if (!c.js.length) return [{ severity: 'error', msg: 'There are no member judgments to aggregate.', fix: 'Go back to step 5.1.' }];
      if (c.res.cr < 0.1) out.push({ severity: 'ok', msg: 'The group matrix is consistent: CR = ' + c.res.cr.toFixed(4) + ' (below 0.10).' });
      else out.push({ severity: 'error', msg: 'The group matrix is inconsistent: CR = ' + c.res.cr.toFixed(4) + ' is not below 0.10.', fix: resolveOption(r, c, one) || 'Neither version passes: go back to step 5.1 and revise the pairs' + (one ? '.' : ' (start with the pair that has the widest spread).') });
      if (c.res.cr < 0.1) humanJ().forEach(function (h) { if (h.j) { var rr = E.ahpWeights(E.matrixFromJudgments(h.j)); if (rr.cr >= 0.1) out.push({ severity: 'warn', msg: (APP.is520() ? 'Your own judgments are' : APP.trunc(h.name) + "'s own judgments are") + ' inconsistent (CR = ' + rr.cr.toFixed(4) + ') although the group matrix passes.', fix: 'Review the pairs in step 5.1 (for example if X > Y and Y > Z then X should be clearly > Z); you may continue and explain it in your report.' }); } });
      out.push({ severity: 'info', msg: 'The CR of the synthetic members is for information only; only the group CR must be below 0.10.', fix: '' });
      var need = one ? 'your strongest judgment' : 'the pair with the widest spread among the humans (' + widest(allSets(r).humansJ).label + ')';
      if ((S.ahp.discussion || '').trim().length < 15) out.push({ severity: 'error', msg: 'The explanation of ' + need + ' is missing or shorter than 15 characters.', fix: 'Write at least one sentence in the box below.' });
      else out.push({ severity: 'ok', msg: 'The explanation of ' + need + ' is recorded.' });
      return out;
    },
    say: function () {
      var r = ctx(), s = allSets(r), a = s.humansJ.length ? groupResult(s.humansJ) : null, b = groupResult(s.allJ), c = carried(r), w = widest(s.humansJ.length ? s.humansJ : c.js);
      return [(fill(T.say['5.3a'], { wh: a ? wtxt(a.w) : 'n/a', crh: a ? a.cr.toFixed(4) : 'n/a', wa: wtxt(b.w), cra: b.cr.toFixed(4), carry: S.ahp.carry === 'humans' ? 'your own judgments only' : 'your judgments plus the synthetic members' })) + ' Report both versions.',
        oneHuman() ? fill(T.say['5.3b_one'], { pair: w.label }) : fill(T.say['5.3b'], { pair: w.label, sp: w.value.toFixed(4) })];
    }
  };

  // ------------------------------------------------------------- 4.4
  function parseOv(str) {
    str = String(str || '').trim(); if (!str) return null;
    var m = str.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
    var v = m ? parseFloat(m[1]) / parseFloat(m[2]) : (/^\d*\.?\d+$/.test(str) ? parseFloat(str) : NaN);
    return v;
  }
  function overrides() { // {c: {"i,j": v}}; an override is applied only when its value and reason pass the checks
    var o = {}, probs = [], pending = {}, keys = {};
    Object.keys(S.ahp.ov).forEach(function (k) { keys[k] = 1; }); Object.keys(S.ahp.reasons).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (key) {
      var p = key.split('_'), c = +p[0], i = +p[1], j = +p[2], raw = String(S.ahp.ov[key] || '').trim(), why = String(S.ahp.reasons[key] || '').trim(), lb = 'the override for ' + CL[c] + ' (alternatives ' + (i + 1) + ' vs ' + (j + 1) + ')';
      if (!raw && !why) return;
      if (!raw && why) { probs.push({ key: key, sev: 'warn', msg: 'Reason ignored: no override value was entered for ' + CL[c] + ' (alternatives ' + (i + 1) + ' vs ' + (j + 1) + ').', fix: 'Enter the override value, or clear the reason.' }); return; }
      var v = parseOv(raw), okv = v >= 1 / 9 - 1e-9 && v <= 9 + 1e-9;
      if (!okv) { probs.push({ key: key, sev: 'error', msg: 'The value "' + raw + '" for ' + lb + ' is not a number from 1/9 to 9. It is not applied and it blocks Continue until you correct or clear it.', fix: 'Type a number between 1/9 and 9 (for example 2, 0.5 or 1/3), or clear the box.' }); pending[key] = true; return; }
      if (!why) { probs.push({ key: key, sev: 'error', msg: 'Write a reason for ' + lb + '. It is not applied until you do (this blocks Continue).', fix: 'Write the reason in the Reason box next to the value.' }); pending[key] = true; return; }
      o[c] = o[c] || {}; o[c][i + ',' + j] = v;
    });
    return { o: o, probs: probs, pending: pending };
  }
  function synthesis(r) {
    var c = carried(r), ov = overrides();
    var syn = E.ahpSynthesis(r.matrix, c.res.w, ov.o);
    return { c: c, syn: syn, ov: ov };
  }
  function f4(x) { return Number(x).toFixed(4); }
  function ratioNote(a, b) { // text about capping of the ratio judgment
    if (a === 0 && b === 0) return ' (both scores 0: judgment 1)';
    if (b === 0) return ' (capped at 9 because the second alternative scores 0)';
    if (a === 0) return ' (capped at 1/9 because the first alternative scores 0)';
    var raw = a / b;
    if (raw > 9) return ' (capped at 9: the real ratio is ' + raw.toFixed(1) + ', and a judgment cannot be larger than 9; for example 0.40 against 0.02 gives 20, so 9 is used)';
    if (raw < 1 / 9) return ' (capped at 1/9: ratio ' + raw.toFixed(3) + ')';
    return '';
  }
  function cappedLabel(a, b) { // null when the ratio is not capped
    if (a === 0 && b === 0) return '1 (both scores 0)';
    if (b === 0) return '9 (capped: score 0)';
    if (a === 0) return '1/9 (capped: score 0)';
    var raw = a / b;
    if (raw > 9) return '9 (capped: ratio ' + raw.toFixed(1) + ')';
    if (raw < 1 / 9) return '1/9 (capped: ratio ' + raw.toFixed(3) + ')';
    return null;
  }
  function usedTextFull(c, i, j, r) {
    var key = c + '_' + i + '_' + j, perf = r.matrix.map(function (row) { return row[c]; }), base = E.altJudgments(perf)[i][j], ov = overrides();
    var raw = String(S.ahp.ov[key] || '').trim();
    if (!raw) { var cl = cappedLabel(perf[i], perf[j]); return (cl || f4(base)) + (String(S.ahp.reasons[key] || '').trim() ? ' (reason ignored: no override value)' : (cl ? '' : ' (ratio of the scores)')); }
    if (ov.pending[key]) return f4(base) + ' (override "' + raw + '" not applied: ' + (!String(S.ahp.reasons[key] || '').trim() ? 'write a reason' : 'value outside 1/9 to 9') + ')';
    if (!raw && String(S.ahp.reasons[key] || '').trim()) return f4(base) + ' (reason ignored: no override value)';
    return f4(parseOv(raw)) + ' (override applied; reason: ' + S.ahp.reasons[key].trim() + ')';
  }
  function checksErrors() { return APP.stepChecks('5.4').filter(function (c) { return c.severity === 'error'; }).length; }
  function synthHtml(r) {
    var x = synthesis(r), s = x.syn, w = x.c.res.w, ev = r.evals;
    var rows = [['Criterion weight'].concat(w.map(f3), ['', ''])];
    ev.forEach(function (e, k) { rows.push([e.code].concat(s.local.map(function (l) { return f3(l[k]); }), [f3(s.global[k]), s.rank[k]])); });
    var h = '<h4>Synthesis: global priority = sum of (weight x local priority)</h4>' + APP.table('tbl_synthesis', ['Alternative', 'X', 'Y', 'Z', 'L', 'Global priority', 'Rank'], rows, [1, 2, 3, 4, 5, 6]);
    var bad = checksErrors();
    h += '<p id="synth_result">Best alternative: <b>' + esc(ev[s.best].code) + '</b>; margin over second (best - second) / best = ' + pct(s.margin, 1) + '% (' + (bad ? 'result not final: fix the failed checks' : s.verdict) + ').</p>';
    h += '<p class="note" id="local_cr">Consistency of the alternative comparisons (CR): ' + s.localCR.map(function (c2, i) { return CL[i] + ' ' + c2.toFixed(4); }).join(', ') + '.</p>';
    return h;
  }
  function updateUsed(r) { document.querySelectorAll('span[data-used]').forEach(function (sp) { var k = sp.dataset.used.split('_'); sp.textContent = usedTextFull(+k[0], +k[1], +k[2], r); }); }
  APP.steps['5.4'] = {
    show: function (el) {
      var r = ctx();
      if (!r) { el.innerHTML = '<p>Complete Stage 4 first.</p>'; return; }
      var x = synthesis(r), h = '<p>Criteria weights carried forward (X / Y / Z / L): <b id="weights_carried">' + wtxt(x.c.res.w) + '</b> (CR ' + x.c.res.cr.toFixed(4) + ', ' + (S.ahp.carry === 'humans' ? 'humans only' : 'humans + synthetic') + ').</p>';
      var left = '<p class="note">Optional: override a ratio judgment (value from 1/9 to 9, e.g. 2, 0.5 or 1/3). Every override needs a reason.</p>';
      for (var c = 0; c < 4; c++) {
        h += '<h4>' + CNAME[c] + '</h4><table id="tbl_alt_' + CL[c] + '"><tr><th>Pair</th><th>Scores</th><th>Ratio judgment (first over second)</th><th>Judgment used</th></tr>';
        left += '<h5 style="margin:8px 0 2px 0">' + CNAME[c] + '</h5><table class="inputs" id="tbl_ov_' + CL[c] + '"><tr><th>Pair</th><th>Override</th><th>Reason</th></tr>';
        for (var i = 0; i < r.evals.length; i++) for (var j = i + 1; j < r.evals.length; j++) {
          var key = c + '_' + i + '_' + j, pi = r.matrix[i][c], pj = r.matrix[j][c], rj = E.altJudgments(r.matrix.map(function (row) { return row[c]; }))[i][j];
          h += '<tr><td>' + esc(r.evals[i].code + ' vs ' + r.evals[j].code) + '</td><td>' + f3(pi) + ' / ' + f3(pj) + '</td><td>' + esc(cappedLabel(pi, pj) || rj.toFixed(4)) + '</td><td><span id="used_' + CL[c] + '_' + (i + 1) + '_' + (j + 1) + '" data-used="' + key + '"></span></td></tr>';
          left += '<tr><td>' + esc(r.evals[i].code + ' vs ' + r.evals[j].code) + '</td>' +
            '<td><input type="text" id="ov_' + CL[c] + '_' + (i + 1) + '_' + (j + 1) + '" data-key="' + key + '" data-w="ov" maxlength="12" value="' + esc(S.ahp.ov[key] || '') + '"></td>' +
            '<td><input type="text" id="ovr_' + CL[c] + '_' + (i + 1) + '_' + (j + 1) + '" data-key="' + key + '" data-w="reason" maxlength="150" value="' + esc(S.ahp.reasons[key] || '') + '"></td></tr>';
        }
        h += '</table>'; left += '</table>';
      }
      h += '<div id="synth_box">' + synthHtml(r) + '</div>';
      el.innerHTML = '<div class="to-left" id="form_44">' + left + '</div>' + h;
      updateUsed(r);
      el.querySelectorAll('input[data-key]').forEach(function (inp) {
        inp.oninput = function () {
          if (inp.dataset.w === 'ov') S.ahp.ov[inp.dataset.key] = inp.value; else S.ahp.reasons[inp.dataset.key] = inp.value;
          APP.invalidateFrom('5.4'); var rr = ctx(); updateUsed(rr); $('synth_box').innerHTML = synthHtml(rr); APP.refresh(); $('synth_box').innerHTML = synthHtml(rr);
        };
      });
    },
    checks: function () {
      var n = needAlts(); if (n) return n;
      var r = ctx(), x = synthesis(r), out = [], hasOv = Object.keys(x.ov.o).length > 0;
      if (x.c.res.cr >= 0.1) out.push({ severity: 'error', msg: 'The criteria matrix is inconsistent: CR = ' + x.c.res.cr.toFixed(4) + '.', fix: 'Go back to step 5.3.' });
      x.ov.probs.forEach(function (p) { out.push({ severity: p.sev, msg: p.msg, fix: p.fix }); });
      x.syn.localCR.forEach(function (c, i) { if (c >= 0.1) out.push({ severity: 'warn', msg: 'The comparison of the alternatives under ' + CL[i] + ' has CR = ' + c.toFixed(4) + ((x.ov.o[i] && Object.keys(x.ov.o[i]).length) ? ' after the overrides.' : ' because ratio judgments are limited to 1/9..9 (a score of 0 or a ratio beyond 9 is capped).'), fix: (x.ov.o[i] && Object.keys(x.ov.o[i]).length) ? 'Check that your overrides are consistent with each other.' : 'Either override the capped pair with a reasoned judgment (value from 1/9 to 9 and a reason), or accept the warning: the cap comes from a score of 0, which is not an override.' }); });
      if (!out.length) out.push({ severity: 'ok', msg: 'Criteria matrix consistent (CR ' + x.c.res.cr.toFixed(4) + ')' + (hasOv ? '; every override has a valid value and a reason.' : '; no overrides entered.') });
      return out;
    },
    say: function () {
      var r = ctx(), x = synthesis(r), s = x.syn, w = x.c.res.w, ev = r.evals, out = [];
      var order = E.orderDesc(s.global.length, function (i) { return s.global[i]; });
      out.push(fill(T.say['5.4a'], { a: ev[s.best].name + ' (' + ev[s.best].code + ')', m: pct(s.margin, 1), b: ev[order[1]] ? ev[order[1]].code : '-' }));
      var wo = E.orderDesc(4, function (i) { return w[i]; }).map(function (i) { return CL[i] + ' ' + f3(w[i]); }).join(' > ');
      out.push(fill(T.say['5.4b'], { order: wo, cr: x.c.res.cr.toFixed(4) }));
      out.push(fill(T.say['5.4c'], { list: order.map(function (i) { return ev[i].code + ' ' + f3(s.global[i]); }).join(', ') }));
      if (s.margin < 0.05) out.push(T.say['5.4d']);
      return out;
    }
  };
  APP.ahp = { countText: countText, candidates: candidates, ctx: ctx, carried: carried, allSets: allSets, synthetic: synthetic, groupResult: groupResult, outsideGroups: outsideGroups, humanJ: humanJ, synthesis: synthesis, f3: f3, wtxt: wtxt };
})();

/* Downloads: CSV files (UTF-8 with BOM, comma separated, numbers with up to 6 decimals, one header row, no merged cells),
   two cube PNGs and the report notes. Every file is produced in the step that makes its data (optional buttons in the left
   column) and all are listed again in Stage 8. Columns are documented in README_CSV.txt. */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, E = window.ENGINE, esc = APP.esc, $ = APP.$;
  var CL = E.CRITERIA4.slice(), AX = ['X', 'Y', 'Z'];
  var AXKEY = { X: 'stakeholder_groups', Y: 'beneficiaries', Z: 'environmental_attributes' };

  function csvCell(v) {
    if (typeof v === 'number') v = isFinite(v) ? Math.round(v * 1e6) / 1e6 : '';
    v = (v === undefined || v === null) ? '' : String(v);
    return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  function csv(rows) { return '﻿' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n'; }
  APP.csv = csv;
  function slug() { return (S.file && APP.project.projectName || 'project').replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'project'; }

  // ------------------------------------------------------------- builders (each returns an array of rows, first row = headers)
  var B = {};
  B.full_fegs_inputs = function () {
    var P = APP.project, rows = [['section', 'stakeholder_group', 'criterion', 'weight', 'score', 'beneficiary_category', 'beneficiary', 'beneficiary_pct', 'attribute_category', 'attribute', 'attribute_pct']];
    P.criteria.forEach(function (c, i) { rows.push(['criterion_weight', '', c.name, P.weights[i], '', '', '', '', '', '', '']); });
    P.groups.forEach(function (g) { P.criteria.forEach(function (c, i) { rows.push(['stakeholder_score', g.name, c.name, P.weights[i], g.scores[i], '', '', '', '', '', '']); }); });
    P.groups.forEach(function (g) { Object.keys(g.profile || {}).forEach(function (b) { if (+g.profile[b] > 0) rows.push(['beneficiary_profile', g.name, '', '', '', P.benCat[b] || '', b, +g.profile[b], '', '', '']); }); });
    Object.keys(P.attrProfiles || {}).forEach(function (b) { Object.keys(P.attrProfiles[b]).forEach(function (a) { if (+P.attrProfiles[b][a] > 0) rows.push(['attribute_profile', '', '', '', '', P.benCat[b] || '', b, '', P.attrCat[a] || '', a, +P.attrProfiles[b][a]]); }); });
    return rows;
  };
  B.task8_shared_interest_matrix = function () {
    // two sections in one file: stakeholder_groups (Table 6, groups in rank order as on screen) and beneficiaries (Table 6d: contribution C of the top 15 beneficiaries)
    var P = APP.project, res = APP.res, c3 = res.c3, cls = E.c3Classification(c3), rows = [], attrs = P.attrList.slice();
    Object.keys(res.t3.A).forEach(function (a) { if (attrs.indexOf(a) < 0) attrs.push(a); });
    var order = E.orderDesc(attrs.length, function (i) { return res.t3.A[attrs[i]] || 0; });
    var gorder = E.orderDesc(c3.groups.length, function (i) { return res.t1.R[i]; });
    var bens = E.tableB1(P, res.t2, 'sub').slice(0, 15).map(function (r) { return r.name; });
    var base = ['section', 'rank', 'top15', 'attribute_category', 'attribute', 'attribute_result'];
    rows.push(base.concat(gorder.map(function (gi) { return c3.groups[gi]; }), ['total', 'n_eff', 'classification', 'top_group', 'top_group_share']));
    order.forEach(function (oi, k) {
      var a = attrs[oi], vals = gorder.map(function (gi) { return (c3.cell[a] || [])[gi] || 0; }), kk = cls[a], hasResult = (res.t3.A[a] || 0) > 0;
      rows.push(['stakeholder_groups', hasResult ? k + 1 : '', hasResult && k < 15 ? 'yes' : 'no', P.attrCat[a] || '', a, res.t3.A[a] || 0].concat(vals, [vals.reduce(function (s, v) { return s + v; }, 0), kk ? kk.neff : 0, kk ? kk.cls : 'none', kk && kk.top.length ? kk.top[0].name : '', kk && kk.top.length ? kk.topShare : 0]));
    });
    rows.push(base.slice(0, 1).map(function () { return 'beneficiaries_header'; }).concat(base.slice(1), bens));
    order.forEach(function (oi, k) {
      var a = attrs[oi], hasResult = (res.t3.A[a] || 0) > 0;
      rows.push(['beneficiaries', hasResult ? k + 1 : '', hasResult && k < 15 ? 'yes' : 'no', P.attrCat[a] || '', a, res.t3.A[a] || 0].concat(bens.map(function (b) { return ((res.t3.C[b] || {})[a]) || 0; })));
    });
    return rows;
  };
  B['3d_ses'] = function () {
    var ax = APP.getAxes(), sub = APP.getSubAxes(), rows = [['record', 'axis', 'level', 'rank', 'category', 'name', 'value', 'share', 'min', 'max']];
    function add(a, level) { AX.forEach(function (A) { a[A].forEach(function (it, k) { rows.push(['axis', A, level, A === 'X' ? it.rank : k + 1, A === 'X' ? '' : it.category, it.name, it.value, it.share, it.min, it.max]); }); }); }
    add(ax, 'category'); add(sub, 'subcategory');
    var c = S.ui.cell;
    if (c) { var info = E.cellInfo(APP.project, APP.res, ax, c.x, c.y, c.z); rows.push(['selected_cell', 'XYZ', 'category', '', '', info.group + ' | ' + info.benItem + ' | ' + info.attrItem, info.linked, info.volume, '', '']); }
    return rows;
  };
  B['3d_ses_alternatives'] = function () {
    var r = APP.evalAlts(), ax = r.ax, rows = [['record', 'alternative_code', 'axis', 'category', 'name', 'unique_target', 'share', 'min', 'max', 'p_pct', 'q_pct', 'connected', 'cell_volume']];
    AX.forEach(function (A) { ax[A].forEach(function (it) { rows.push(['axis_item', '', A, A === 'X' ? '' : it.category, it.name, '', it.share, it.min, it.max, '', '', '', '']); }); });
    r.evals.forEach(function (e, k) {
      AX.forEach(function (A) {
        rows.push(['box', e.code, A, '', e.name, '', e.box[A][1] - e.box[A][0], e.box[A][0], e.box[A][1], '', '', '', '']);
        e.idx[A].forEach(function (i) {
          var it = ax[A][i], uniq = !r.evals.some(function (o, j) { return j !== k && o.idx[A].indexOf(i) >= 0; });
          rows.push(['target', e.code, A, A === 'X' ? '' : it.category, it.name, uniq ? 'yes' : 'no', it.share, it.min, it.max, '', '', '', '']);
        });
      });
      var c = E.connections(APP.project, APP.res, ax, e);
      c.cells.forEach(function (x) {
        var X = ax.X[x.x], Y = ax.Y[x.y], Z = ax.Z[x.z], p = 0, q = 0;
        Y.members.forEach(function (bn) { p += +((APP.project.groups[X.index].profile || {})[bn]) || 0; Z.members.forEach(function (an) { q += +(((APP.project.attrProfiles || {})[bn] || {})[an]) || 0; }); });
        rows.push(['cell', e.code, 'XYZ', '', X.name + ' | ' + Y.name + ' | ' + Z.name, '', X.share * Y.share * Z.share, '', '', p, q, x.connected ? 'yes' : 'no', X.share * Y.share * Z.share]);
      });
    });
    return rows;
  };
  B.alternatives = function () {
    // Task 9 tables in long format (one row per target; one row per indicator-target pair): table1 = strategy table, table2 = indicators, rating_used = rating and grade of every target
    var r = APP.evalAlts(), H = ['table', 'alternative', 'code', 'description', 'axis', 'target', 'indicator', 'open_data_source', 'effect_rating', 'evidence_grade'], rows = [H];
    S.alts.forEach(function (a) { AX.forEach(function (A) { a[A].forEach(function (t) { rows.push(['table1', a.name.trim(), a.code.trim(), a.description.trim(), AXKEY[A], t.target, '', '', '', '']); }); }); });
    S.alts.forEach(function (a) { a.inds.forEach(function (i) { (i.targets || []).forEach(function (tg) { rows.push(['table2', '', a.code.trim(), '', '', tg, i.indicator.trim(), i.source.trim(), +i.rating, i.grade]); }); }); });
    S.alts.forEach(function (a) { AX.forEach(function (A) { a[A].forEach(function (t) { rows.push(['rating_used', '', a.code.trim(), '', AXKEY[A], t.target, t.nInd ? t.indicator : '(no indicator)', t.nInd ? t.source : '', +t.rating, t.grade]); }); }); });
    return rows;
  };
  var EXAMPLE_NAMES = { X: 'stakeholder_groups', Y: 'beneficiaries', Z: 'environmental_attributes' };
  B.example_table1 = function () {
    var ex = window.TILLAMOOK_EXAMPLE, rows = [['alternative', 'code', 'description', 'axis', 'target']];
    ex.alts.forEach(function (a) { AX.forEach(function (A) { a[A].forEach(function (t) { rows.push([a.name, a.code, a.description, EXAMPLE_NAMES[A], t.target]); }); }); });
    return rows;
  };
  B.example_table2 = function () {
    var ex = window.TILLAMOOK_EXAMPLE, rows = [['alternative_code', 'target', 'indicator', 'open_data_source', 'effect_rating', 'evidence_grade']];
    ex.alts.forEach(function (a) { a.inds.forEach(function (i) { i.targets.forEach(function (tg) { rows.push([a.code, tg, i.indicator, i.source, i.rating, i.grade]); }); }); });
    return rows;
  };
  B.decision_matrix = function () {
    var r = APP.evalAlts(), ev = r.evals, M = E.decisionMatrix(ev), rows = [['record', 'code', 'code_b', 'alternative', 'stakeholder_support', 'beneficiaries_participation', 'environmental_impact', 'feasibility', 'n_stakeholder_groups', 'n_beneficiaries', 'n_environmental_attributes', 'box_volume', 'target_combination_volume', 'target_combinations', 'shared_stakeholder_groups', 'shared_beneficiaries', 'shared_environmental_attributes', 'box_overlap', 'target_combination_overlap', 'shared_target_combinations', 'beneficiary', 'h', 'C', 'h_x_C']];
    var blank = function (n) { var a = []; for (var i = 0; i < n; i++) a.push(''); return a; };
    ev.forEach(function (e, k) { rows.push(['alternative', e.code, '', e.name, M[k][0], M[k][1], M[k][2], M[k][3], e.idx.X.length, e.idx.Y.length, e.idx.Z.length, e.boxVolume, e.volume, e.cells.length].concat(blank(10))); });
    E.allOverlaps(ev).forEach(function (o) { var p = o.code.split(' & '); rows.push(['overlap', p[0], p[1]].concat(blank(11), [o.shared.X, o.shared.Y, o.shared.Z, o.boxOverlapVolume, o.volume, o.cells], blank(4))); });
    ev.forEach(function (e) { e.Lparts.forEach(function (p) { rows.push(['feasibility_part', e.code].concat(blank(18), [p.beneficiary, p.h, p.C, p.hC])); }); });
    return rows;
  };
  function ahpRows() {
    var A = APP.ahp, r = A.ctx(), sy = A.synthesis(r), c = sy.c, rows = [['record', 'member', 'item', 'value', 'note']], hum = A.humanJ().filter(function (h) { return h.j; });
    hum.forEach(function (h) {
      h.j.forEach(function (v, k) { rows.push(['member_judgment', h.name, E.PAIR_LABELS[k], v, 'human member']); });
      var w = E.ahpWeights(E.matrixFromJudgments(h.j)); CL.forEach(function (n, i) { rows.push(['member_weight', h.name, n, w.w[i], 'CR ' + Math.round(w.cr * 1e6) / 1e6]); });
    });
    A.synthetic(r).forEach(function (m) {
      m.judgments.forEach(function (v, k) { rows.push(['member_judgment', APP.project.groups[m.groupIndex].name, E.PAIR_LABELS[k], v, 'synthetic member (' + m.why + ')']); });
      CL.forEach(function (n, i) { rows.push(['member_weight', APP.project.groups[m.groupIndex].name, n, m.weights[i], 'CR ' + Math.round(m.cr * 1e6) / 1e6]); });
    });
    var label = S.ahp.carry === 'humans' ? 'humans only' : 'humans + synthetic members';
    c.res.judg.forEach(function (v, k) { rows.push(['group_judgment', 'group (' + label + ')', E.PAIR_LABELS[k], v, 'geometric mean of the members']); });
    CL.forEach(function (n, i) { rows.push(['criterion_weight', 'group (' + label + ')', n, c.res.w[i], '']); });
    rows.push(['consistency', 'group (' + label + ')', 'lambda_max', c.res.lambda, ''], ['consistency', 'group (' + label + ')', 'CI', c.res.ci, ''], ['consistency', 'group (' + label + ')', 'CR', c.res.cr, 'must be below 0.10']);
    CL.forEach(function (n, ci) { r.evals.forEach(function (e, i) { rows.push(['local_priority', n, e.code, sy.syn.local[ci][i], 'CR of the comparison ' + Math.round(sy.syn.localCR[ci] * 1e6) / 1e6]); }); });
    r.evals.forEach(function (e, i) { rows.push(['global_priority', e.name, e.code, sy.syn.global[i], 'rank ' + sy.syn.rank[i]]); });
    Object.keys(sy.ov.o || {}).forEach(function (c) { Object.keys(sy.ov.o[c]).forEach(function (ij) { var q = ij.split(','); rows.push(['override', CL[+c], r.evals[+q[0]].code + ' vs ' + r.evals[+q[1]].code, sy.ov.o[c][ij], (S.ahp.reasons || {})[c + '_' + q[0] + '_' + q[1]] || '']); }); });
    return rows;
  }
  function topsisRows() {
    var c = APP.topsisCtx(), t = E.topsis(c.r.matrix, c.w), codes = c.r.evals.map(function (e) { return e.code; }), rows = [['record', 'alternative', 'criterion', 'value', 'note']];
    CL.forEach(function (n, j) { rows.push(['weight', '', n, c.w[j], c.source]); });
    codes.forEach(function (cd, i) { CL.forEach(function (n, j) { rows.push(['decision_matrix', cd, n, c.r.matrix[i][j], '']); rows.push(['normalized', cd, n, t.R[i][j], '']); rows.push(['weighted', cd, n, t.V[i][j], '']); }); });
    CL.forEach(function (n, j) { rows.push(['ideal', '', n, t.ideal[j], 'A+']); rows.push(['anti_ideal', '', n, t.anti[j], 'A-']); rows.push(['column_norm', '', n, t.norms[j], '']); });
    codes.forEach(function (cd, i) { rows.push(['distance_ideal', cd, '', t.sp[i], 'S+'], ['distance_anti_ideal', cd, '', t.sm[i], 'S-'], ['closeness', cd, '', t.C[i], 'C = S- / (S+ + S-)'], ['rank', cd, '', t.rank[i], '']); });
    E.topsisStability(c.r.matrix, c.w).removal.forEach(function (x) { codes.forEach(function (cd, i) { rows.push(['stability_rank', cd, CL[x.removed], x.rank[i], 'rank when this criterion is removed']); }); });
    return rows;
  }
  B.mcda_comparison = function () {
    // one file with clear sections: comparison (scores and ranks of AHP and TOPSIS), then the AHP details (judgments, weights, CR, priorities) and the TOPSIS details (normalized and weighted matrix, distances, closeness)
    var k = APP.comparison(), ev = k.ev, M = k.c.r.matrix, rows = [['section', 'method', 'name', 'item', 'value', 'rank', 'note']];
    var ahpLab = 'AHP (' + (S.ahp.carry === 'humans' ? 'members only' : 'members + synthetic members') + ')', topLab = 'TOPSIS (' + (S.top.weights === 'new' ? 'new synthetic set' : 'AHP weights') + ')';
    ev.forEach(function (e, i) { rows.push(['comparison', ahpLab, e.code, e.name, k.ahp.global[i], k.ahp.rank[i], 'AHP global priority']); });
    ev.forEach(function (e, i) { rows.push(['comparison', topLab, e.code, e.name, k.top.C[i], k.top.rank[i], 'TOPSIS closeness']); });
    ev.forEach(function (e, i) { CL.forEach(function (c, j) { rows.push(['decision_matrix', '', e.code, c, M[i][j], '', '']); }); });
    CL.forEach(function (c, j) { rows.push(['criterion_weight', ahpLab, '', c, k.wAhp[j], '', '']); rows.push(['criterion_weight', topLab, '', c, k.c.w[j], '', '']); });
    ahpRows().slice(1).forEach(function (r) { rows.push(['ahp_' + r[0], 'AHP', r[1], r[2], r[3], '', r[4]]); });
    topsisRows().slice(1).forEach(function (r) { if (r[0] === 'weight' || r[0] === 'decision_matrix') return; rows.push(['topsis_' + r[0], 'TOPSIS', r[1], r[2], r[3], '', r[4]]); });
    return rows;
  };
  B.robustness = function () {
    var o = APP.robustness(), rows = [['record', 'criterion', 'alternative', 'value', 'detail']];
    var f4 = function (x) { return (Math.round(x * 1e4) / 1e4).toFixed(4); };
    rows.push(['winner', '', o.codeW, '', 'AHP winner ' + o.codeW + '; runner-up ' + o.codeR + '; TOPSIS winner ' + o.codeTW + '; methods agree: ' + (o.methodsAgree ? 'yes' : 'no') + '; dominates: ' + (o.dominates ? 'yes' : 'no')]);
    var k0 = APP.comparison(), ok = function (v) { return v.star !== null && v.star > 0 && v.star < 1; };
    [['break_even_ahp', o.beAhp, k0.wAhp, o.codeW, 'AHP'], ['break_even_topsis', o.beTop, k0.c.w, o.codeTW, 'TOPSIS']].forEach(function (m) {
      m[1].forEach(function (r) {
        r.vals.forEach(function (v, c) {
          rows.push([m[0], CL[c], r.code, ok(v) ? v.star : 'never', ok(v) ? m[3] + ' stays ahead of ' + r.code + ' while the ' + CL[c] + ' weight is ' + v.dir + ' ' + f4(v.star) + ' (now ' + f4(m[2][c]) + ')' : r.code + ' never overtakes ' + m[3] + ' for any ' + CL[c] + ' weight (' + m[4] + ')']);
        });
      });
    });
    rows.push(['rating_test', '', '', o.tested, 'number of single rating changes tested (one rating moved one level at a time); AHP winner changes in ' + o.nA + '; TOPSIS winner changes in ' + o.nT]);
    o.changes.forEach(function (c) { rows.push(['rating_change', c.axis, c.alt, c.to, c.target + ': ' + c.from + ' to ' + c.to + '; AHP winner ' + c.ahpWinner + '; TOPSIS winner ' + c.topWinner]); });
    return rows;
  };

  // ------------------------------------------------------------- PNG (functions are provided by ui_stage7.js)
  var FILES = {
    full_fegs_inputs: { label: 'Inputs of tasks 2 to 7 (full_fegs_inputs.csv)', ext: 'csv', step: '2.4' },
    task8_shared_interest_matrix: { label: 'Shared-interest matrix (task8_shared_interest_matrix.csv)', ext: 'csv', step: '2.5', t10: true },
    '3d_ses': { label: '3D system, axes (3d_ses.csv)', ext: 'csv', step: '3' },
    png_3d_ses: { label: 'Screenshot of the 3D system (3d_ses.png)', ext: 'png', step: '3', t10: true },
    example_table1: { label: 'Example of Table 1: Tillamook alternatives (example_table1.csv)', ext: 'csv', step: '4.1', till: true },
    example_table2: { label: 'Example of Table 2: Tillamook indicators (example_table2.csv)', ext: 'csv', step: '4.2', till: true },
    alternatives: { label: 'Table 1, Table 2 and the rating of every target (alternatives.csv)', ext: 'csv', step: '4.2' },
    decision_matrix: { label: 'Decision matrix, volumes and overlaps (decision_matrix.csv)', ext: 'csv', step: '4.2', t10: true },
    '3d_ses_alternatives': { label: '3D system with alternatives (3d_ses_alternatives.csv)', ext: 'csv', step: '4.3' },
    png_3d_ses_alternatives: { label: 'Screenshot of the 3D system with the alternatives (3d_ses_alternatives.png)', ext: 'png', step: '4.3', t10: true },
    mcda_comparison: { label: 'Comparison of AHP and TOPSIS with their details (mcda_comparison.csv)', ext: 'csv', step: '7', t10: true },
    robustness: { label: 'Robustness: break-even weights and rating test (robustness.csv)', ext: 'csv', step: '7' },
    report_notes: { label: 'Report notes (report_notes.txt)', ext: 'txt', step: '8', t10: true },
    readme_csv: { label: 'Description of every CSV file (README_CSV.txt)', ext: 'txt', step: '8', t10: true }
  };
  APP.DL_FILES = FILES;
  APP.dlRun = function (name, say) {
    var f = FILES[name], file = (name === 'readme_csv' ? 'README_CSV' : slug() + '_' + name.replace(/^png_/, '')) + '.' + f.ext;
    try {
      if (f.ext === 'csv') APP.download(file, new Blob([csv(B[name]())], { type: 'text/csv;charset=utf-8' }));
      else if (f.ext === 'txt') APP.download(file, new Blob([name === 'readme_csv' ? (window.README_CSV_TEXT || '') : APP.notesText()], { type: 'text/plain;charset=utf-8' }));
      else APP[name === 'png_3d_ses' ? 'pngSes' : 'pngAlts'](function (b) { APP.download(file, b); say('Downloaded ' + file); });
      if (f.ext !== 'png') say('Downloaded ' + file);
    } catch (e) { say('Could not create ' + file + ': ' + e.message + ' (complete this step first).'); }
  };
  APP.dlBuild = B;
  function block(names, idp) {
    return '<ul class="dllist">' + names.map(function (n) { return '<li><button type="button" id="dl_' + n + '">Download</button> ' + esc(FILES[n].label) + '</li>'; }).join('') + '</ul>';
  }
  // optional download buttons in the left column of the producing step (display controls: usable when the step is locked)
  APP.addDownloads = function (step) {
    var names = Object.keys(FILES).filter(function (n) { return FILES[n].step === step && step !== '8' && (!FILES[n].till || (APP.isTillamook && APP.isTillamook())); }), L = $('dl_body');
    if (!names.length || !L) return;
    var d = document.createElement('div'); d.className = 'viewctl'; d.id = 'dl_box';
    d.innerHTML = block(names) + '<p class="note" id="dl_status"></p>';
    L.appendChild(d);
    names.forEach(function (n) { $('dl_' + n).onclick = function () { APP.dlRun(n, function (t) { $('dl_status').textContent = t; }); }; });
    APP.updateDownloads();
  };
  APP.updateDownloads = function () {
    var d = $('dl_box'); if (!d) return;
    var errs = APP.stepChecks(APP.current).filter(function (c) { return c.severity === 'error'; }).length;
    d.querySelectorAll('button').forEach(function (b) { b.disabled = errs > 0; b.title = errs ? 'Fix the failed checks of this step first' : ''; });
  };
  APP.dlBlock = block;
})();

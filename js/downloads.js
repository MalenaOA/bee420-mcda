/* Downloads: CSV files (UTF-8 with BOM, comma separated, numbers that are not counts with 3 decimals, one header row, no merged cells),
   the report notes (tables registered in downloads_a.js). Every file is produced in the step that makes its data (optional buttons in the left
   column) and all are listed again in Stage 8. Columns are documented in README_CSV.txt. */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, E = window.ENGINE, esc = APP.esc, $ = APP.$;
  var CL = E.CRITERIA4.slice(), AX = ['X', 'Y', 'Z'];
  var AXKEY = { X: 'stakeholder_groups', Y: 'beneficiaries', Z: 'environmental_attributes' };

  function csvCell(v) {
    if (typeof v === 'number') v = isFinite(v) ? (Math.round(v) === v ? v : v.toFixed(3)) : '';
    v = (v === undefined || v === null) ? '' : String(v);
    // CSV formula injection: text that a spreadsheet would run as a formula gets a leading apostrophe (plain numbers stay untouched)
    if (/^[=+@\t\r]/.test(v) || (v.charAt(0) === '-' && !/^-\s*(\d+\.?\d*|\.\d+)(e[+-]?\d+)?\s*%?$/i.test(v))) v = "'" + v;
    return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  function csv(rows) { return '﻿' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n'; }
  APP.csv = csv;
  function slug() { return (S.file && APP.project.projectName || 'project').replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'project'; }

  // ------------------------------------------------------------- builders (each returns an array of rows, first row = headers)
  var B = {};
  B.full_fegs_inputs = function () {
    var P = APP.project, rows = [['section', 'stakeholder_group', 'criterion', 'weight', 'score', 'beneficiary_class', 'beneficiary_subclass_I', 'beneficiary_pct', 'ecological_end_product', 'ecosystem_attribute', 'attribute_pct']];
    P.criteria.forEach(function (c, i) { rows.push(['criterion_weight', '', c.name, P.weights[i], '', '', '', '', '', '', '']); });
    P.groups.forEach(function (g) { P.criteria.forEach(function (c, i) { rows.push(['stakeholder_score', g.name, c.name, P.weights[i], g.scores[i], '', '', '', '', '', '']); }); });
    P.groups.forEach(function (g) { Object.keys(g.profile || {}).forEach(function (b) { if (+g.profile[b] > 0) rows.push(['beneficiary_profile', g.name, '', '', '', P.benCat[b] || '', b, +g.profile[b], '', '', '']); }); });
    Object.keys(P.attrProfiles || {}).forEach(function (b) { Object.keys(P.attrProfiles[b]).forEach(function (a) { if (+P.attrProfiles[b][a] > 0) rows.push(['attribute_profile', '', '', '', '', P.benCat[b] || '', b, '', P.attrCat[a] || '', a, +P.attrProfiles[b][a]]); }); });
    return rows;
  };
  function ahpRows() {
    var A = APP.ahp, r = A.ctx(), sy = A.synthesis(r), c = sy.c, rows = [['record', 'member', 'item', 'value', 'note']], hum = A.humanJ().filter(function (h) { return h.j; });
    hum.forEach(function (h) {
      h.j.forEach(function (v, k) { rows.push(['member_judgment', h.name, E.PAIR_LABELS[k], v, 'human member']); });
      var w = E.ahpWeights(E.matrixFromJudgments(h.j)); CL.forEach(function (n, i) { rows.push(['member_weight', h.name, n, w.w[i], 'CR ' + w.cr.toFixed(3)]); });
    });
    A.synthetic(r).forEach(function (m) {
      m.judgments.forEach(function (v, k) { rows.push(['member_judgment', APP.project.groups[m.groupIndex].name, E.PAIR_LABELS[k], v, 'synthetic member (' + m.why + ')']); });
      CL.forEach(function (n, i) { rows.push(['member_weight', APP.project.groups[m.groupIndex].name, n, m.weights[i], 'CR ' + m.cr.toFixed(3)]); });
    });
    var label = 'all members (students + synthetic members)';
    c.res.judg.forEach(function (v, k) { rows.push(['group_judgment', 'group (' + label + ')', E.PAIR_LABELS[k], v, 'geometric mean of the members']); });
    CL.forEach(function (n, i) { rows.push(['criterion_weight', 'group (' + label + ')', n, c.res.w[i], '']); });
    rows.push(['consistency', 'group (' + label + ')', 'lambda_max', c.res.lambda, ''], ['consistency', 'group (' + label + ')', 'CI', c.res.ci, ''], ['consistency', 'group (' + label + ')', 'CR', c.res.cr, 'must be below 0.10']);
    CL.forEach(function (n, ci) { r.evals.forEach(function (e, i) { rows.push(['local_priority', n, e.code, sy.syn.local[ci][i], 'CR of the comparison ' + sy.syn.localCR[ci].toFixed(3)]); }); });
    r.evals.forEach(function (e, i) { rows.push(['global_priority', e.name, e.code, sy.syn.global[i], 'rank ' + sy.syn.rank[i]]); });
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
    var ahpLab = 'AHP (all members)', topLab = 'TOPSIS (AHP weights)';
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
    var f4 = function (x) { return Number(x).toFixed(3); };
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
    full_fegs_inputs: { label: 'Inputs of tasks 2 to 7 (full_fegs_inputs.csv)', ext: 'csv', step: '2.4', group: 'O' },
    mcda_comparison: { label: 'AHP and TOPSIS with all their details (mcda_comparison.csv, for the Excel workbook)', ext: 'csv', step: '7', group: 'O' },
    robustness: { label: 'Robustness: break-even weights and rating test (robustness.csv)', ext: 'csv', step: '7', group: 'O' },
    report_notes: { label: 'Report notes (report_notes.txt)', ext: 'txt', step: '8', group: 'O' },
    readme_csv: { label: 'Description of every CSV file (README_CSV.txt)', ext: 'txt', step: '8', group: 'O' }
  };
  APP.DL_FILES = FILES;
  APP.dlRun = function (name, say) {
    var f = FILES[name], file = (name === 'readme_csv' ? 'README_CSV' : slug() + '_' + name.replace(/^png_/, '')) + '.' + f.ext;
    try {
      if (f.ext === 'csv') APP.download(file, new Blob([csv(B[name]())], { type: 'text/csv;charset=utf-8' }));
      else if (f.ext === 'txt') APP.download(file, new Blob([name === 'readme_csv' ? (window.README_CSV_TEXT || '') : APP.notesText()], { type: 'text/plain;charset=utf-8' }));
      say('Downloaded ' + file);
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

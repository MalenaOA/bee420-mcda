/* v7 downloads of steps 2.1 to 4.3 (loaded after downloads.js). Every item registers in APP.DL_FILES with
   { label, ext, step, group: 'M' (mandatory for the final report) | 'O' (optional), rows(): array of rows (CSV) | png(cb): produces a PNG blob }.
   Tables are CSV (numbers that are not counts have three decimals), figures are PNG. Names: <project>_<name>.<ext>. */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, E = window.ENGINE, esc = APP.esc, $ = APP.$, F = APP.DL_FILES, AX = ['X', 'Y', 'Z'];
  function f3(x) { return (typeof x === 'number' && isFinite(x)) ? x.toFixed(3) : x; }
  function slug() { return (S.file && APP.project.projectName || 'project').replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'project'; }

  // ------------------------------------------------------------- figures drawn from the (pure) show() of the steps 2.x
  function stepSvg(step, id) { var d = document.createElement('div'); APP.steps[step].show(d); var el = d.querySelector('#' + id); return el; }
  function svgFile(step, id, title) { return function (cb) { var el = stepSvg(step, id); APP.svgPng(el, title, cb); }; }

  // ------------------------------------------------------------- table rows
  var R = {};
  R.table2 = function () { var t1 = APP.res.t1, P = APP.project, idx = E.orderDesc(t1.w.length, function (i) { return t1.w[i]; }); return [['criterion', 'weight', 'pct_of_total_decision']].concat(idx.map(function (i) { return [P.criteria[i].name, t1.w[i], f3(t1.wShare[i] * 100)]; })); };
  R.table3 = function () { var t1 = APP.res.t1, idx = E.orderDesc(t1.names.length, function (i) { return t1.R[i]; }); return [['rank', 'stakeholder_group', 'brief_description_to_write_in_your_report']].concat(idx.map(function (i) { return [t1.rank[i], APP.gdisp(t1.names[i]), '']; })); };
  R.tableA1 = function () {
    var t1 = APP.res.t1, P = APP.project, idx = E.orderDesc(t1.names.length, function (i) { return t1.R[i]; });
    var rows = [['rank', 'stakeholder_group'].concat(P.criteria.map(function (c) { return c.name; }), ['result'])];
    idx.forEach(function (i) { rows.push([t1.rank[i], APP.gdisp(t1.names[i])].concat(P.groups[i].scores.map(function (v) { return v === undefined || v === null ? '' : v; }), [f3(t1.R[i])])); });
    rows.push(['', 'Total'].concat(P.criteria.map(function () { return ''; }), [f3(t1.sumR)]));
    return rows;
  };
  function benRows(level, top) {
    var P = APP.project, res = APP.res, all = E.tableB1(P, res.t2, level), rows = [['rank', 'beneficiary_class', 'beneficiary_subclass_I', 'result', 'pct_of_total']], sel = top ? all.slice(0, top) : all;
    sel.forEach(function (r) { rows.push([r.rank, r.category, r.name, f3(r.value), f3(r.share * 100)]); });
    if (top) rows.push(['', 'Total (all beneficiaries)', '', f3(all.reduce(function (a, r) { return a + r.value; }, 0)), '100.000']);
    return rows;
  }
  R.table4 = function () { return benRows('sub', 15); };
  R.tableB1 = function () { return benRows('sub', 0); };
  function attrRows(top) {
    var P = APP.project, res = APP.res, all = E.tableB2(P, res.t3, 'sub'), rows = [['rank', 'ecological_end_product', 'ecosystem_attribute', 'result', 'pct_of_total']], sel = top ? all.slice(0, top) : all;
    sel.forEach(function (r) { rows.push([r.rank, r.category, r.name, f3(r.value), f3(r.share * 100)]); });
    return rows;
  }
  R.table5 = function () { return attrRows(15); };
  R.tableB2 = function () { return attrRows(0); };
  R.table6a = function () {
    var res = APP.res, c3 = res.c3, t1 = res.t1, order = E.orderDesc(c3.groups.length, function (i) { return t1.R[i]; }), top = c3.attrs.slice(0, 15);
    var rows = [['rank', 'ecosystem_attribute'].concat(order.map(function (gi) { return APP.gdisp(c3.groups[gi]); }), ['total'])];
    top.forEach(function (a, k) { rows.push([k + 1, a].concat(order.map(function (gi) { return f3(c3.cell[a][gi]); }), [f3(c3.total[a])])); });
    return rows;
  };
  R.table6b = function () {
    var rows = [['rank', 'ecosystem_attribute', 'total', 'number_of_stakeholder_groups_with_interest', 'n_eff', 'class', 'top_stakeholder_group', 'top_share_pct']];
    APP.sharedRows().forEach(function (r) { rows.push([r.rank, r.name, f3(r.total), r.nInterest, f3(r.neff), r.cls, APP.gdisp(r.topGroup), f3(r.topShare * 100)]); });
    return rows;
  };
  R.table6c = function () {
    var P = APP.project, res = APP.res, top = res.c3.attrs.slice(0, 15), bens = E.tableB1(P, res.t2, 'sub').slice(0, 15).map(function (r) { return r.name; });
    var rows = [['rank', 'ecosystem_attribute'].concat(bens)];
    top.forEach(function (a, k) { rows.push([k + 1, a].concat(bens.map(function (b) { return f3(((res.t3.C[b] || {})[a]) || 0); }))); });
    return rows;
  };
  R.table7 = function () { return APP.table7Rows().map(function (r, i) { return i ? [r[0], r[1], f3(r[2]), f3(r[3]), f3(r[4]), f3(r[5])].concat(r.slice(6).map(function (v) { return v === '' ? '' : f3(v); })) : r; }); };
  function ht(t) { return [t.head].concat(t.rows); }
  R.table9 = function () { return ht(APP.ahp.table9(APP.ahp.ctx())); };
  R.table10 = function () { return ht(APP.ahp.table10(APP.ahp.ctx())); };
  R.table11 = function () { return ht(APP.ahp.ahpTables(APP.ahp.ctx()).t11); };
  R.table12 = function () { return ht(APP.ahp.ahpTables(APP.ahp.ctx()).t12); };
  R.table13 = function () { return ht(APP.ahp.ahpTables(APP.ahp.ctx()).t13); };
  R.table14 = function () { return ht(APP.table14()); };
  R.table15 = function () { return ht(APP.table15()); };
  R.table8 = function () { return [APP.TABLE8_HEAD.map(function (h) { return h.toLowerCase().replace(/ /g, '_'); })].concat(APP.table8Rows()); };

  // ------------------------------------------------------------- PNG of the cubes (Figures 10 and 12)
  function offscreen(w, h) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-20000px;top:0;width:' + w + 'px;height:' + h + 'px;'; document.body.appendChild(d); return d; }
  function wrapText(g, t, maxW) {   // word wrap (long words are cut by characters); never adds "..."
    var words = String(t).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) {
      var tryS = cur ? cur + ' ' + w : w;
      if (g.measureText(tryS).width <= maxW) { cur = tryS; return; }
      if (cur) lines.push(cur); cur = w;
      while (g.measureText(cur).width > maxW && cur.length > 1) { var k = cur.length - 1; while (k > 1 && g.measureText(cur.slice(0, k)).width > maxW) k--; lines.push(cur.slice(0, k)); cur = cur.slice(k); }
    });
    if (cur) lines.push(cur); return lines.length ? lines : [''];
  }
  function drawLabels(g, cube, ox, oy, withShare, W, H) {
    g.font = 'bold 14px Arial'; var placed = [];
    function hit(r) { return placed.some(function (p) { return r[0] < p[2] && r[2] > p[0] && r[1] < p[3] && r[3] > p[1]; }); }
    // widest segments first; a label that would overprint an already placed one is skipped (the legend below lists every code)
    cube.labels.filter(function (l) { return l.len >= 0.02; }).sort(function (a, b) { return b.len - a.len; }).forEach(function (l) {
      var q = cube.project(l.pos[0], l.pos[1], l.pos[2]), t = withShare ? l.text + ' ' + (l.share * 100).toFixed(1) + '%' : l.text, w = g.measureText(t).width;
      var px = Math.min(Math.max(q[0], w / 2 + 4), W - w / 2 - 4), py = Math.min(Math.max(q[1], 14), H - 4), r = [px - w / 2 - 3, py - 14, px + w / 2 + 3, py + 5];
      if (hit(r)) return; placed.push(r);
      g.fillStyle = '#fff'; g.fillRect(ox + r[0], oy + r[1], r[2] - r[0], r[3] - r[1]); g.fillStyle = '#212529'; g.fillText(t, ox + px - w / 2, oy + py);
    });
    g.font = 'bold 15px Arial';
    [['x Stakeholder Share', 0.5, -0.2, 1.12], ['y Beneficiary Share', -0.22, 1.06, -0.05], ['z Ecosystem Attribute Share', 1.12, -0.2, 0.5]].forEach(function (l) {
      var q = cube.project(l[1], l[2], l[3]), w = g.measureText(l[0]).width, px = Math.min(Math.max(q[0], w / 2 + 4), W - w / 2 - 4), py = Math.min(Math.max(q[1], 16), H - 6);
      g.fillStyle = '#fff'; g.fillRect(ox + px - w / 2 - 2, oy + py - 14, w + 4, 19); g.fillStyle = '#212529'; g.fillText(l[0], ox + px - w / 2, oy + py);
    });
  }
  F.png_fig10 = { label: 'Figure 10. 3D Socio-Ecological System (PNG)', ext: 'png', step: '3', group: 'M', png: function (cb) {
    var ax = APP.getAxes(), W = 1100, H = 700, d = offscreen(W, H), cells = E.selectedCells(APP.project, APP.res, E.selectRows(APP.project, APP.res, S.ui.sel || {}));
    var cube = APP.buildCube(d, ax, null, { cells: cells });
    var lines = [[], [], []];
    ['X', 'Y', 'Z'].forEach(function (A, ai) { ax[A].forEach(function (it, k) { lines[ai].push(APP.axFull(A, k, it) + '  ' + (it.share * 100).toFixed(3) + '%  (cut-off ' + (it.max * 100).toFixed(3) + '%)'); }); });
    var top = 50, colW = Math.floor(W / 3), tw = colW - 24, m = document.createElement('canvas').getContext('2d'), heads = ['x Stakeholder Share (stakeholder groups)', 'y Beneficiary Share (Beneficiary Classes)', 'z Ecosystem Attribute Share (Ecological End-Products)'];
    m.font = 'bold 14px Arial'; var hw = heads.map(function (t) { return wrapText(m, t, tw); });
    m.font = '12px Arial'; var lw = lines.map(function (ls) { return ls.map(function (t) { return wrapText(m, t, tw); }); });
    var hN = Math.max(hw[0].length, hw[1].length, hw[2].length), bodyN = Math.max.apply(null, lw.map(function (ls) { return ls.reduce(function (a, w2) { return a + w2.length; }, 0); })), foot = 16 + hN * 18 + bodyN * 16 + 12;
    var c = document.createElement('canvas'); c.width = W; c.height = top + H + foot; var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#212529'; g.font = 'bold 22px Arial'; g.fillText('Figure 10. 3D Socio-Ecological System', 14, 30);
    g.drawImage(cube.canvas, 0, top, W, H); drawLabels(g, cube, 0, top, false, W, H);
    g.fillStyle = '#212529';
    heads.forEach(function (t, i) { g.font = 'bold 14px Arial'; hw[i].forEach(function (ln, j) { g.fillText(ln, 14 + i * colW, top + H + 22 + j * 18); }); });
    g.font = '12px Arial'; lw.forEach(function (ls, i) { var y = top + H + 22 + hN * 18 + 4; ls.forEach(function (wl) { wl.forEach(function (ln) { g.fillText(ln, 14 + i * colW, y); y += 16; }); }); });
    c.toBlob(function (b) { cube.dispose(); d.remove(); cb(b); }, 'image/png');
  } };
  F.png_fig12 = { label: 'Figure 12. Alternatives in 3D Socio-Ecological System (PNG)', ext: 'png', step: '4.3', group: 'M', png: function (cb) {
    var r = APP.evalAlts(), n = r.evals.length, cw = 640, ch = 560, W = Math.max(cw * Math.min(n, 3), 1000), cols = Math.min(n, 3), rowsC = Math.ceil(n / 3), top = 50, tableH = 40 + (n + 1) * 52 + 20;
    var c = document.createElement('canvas'); c.width = W; c.height = top + rowsC * ch + tableH + 30; var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#212529'; g.font = 'bold 22px Arial'; g.fillText('Figure 12. Alternatives in 3D Socio-Ecological System', 14, 30);
    var k = 0;
    (function next() {
      if (k >= n) {
        var ty = top + rowsC * ch + 20, heads = ['Alternative', 'Box volume', 'Box profile share', 'Target profile share'], cwid = [Math.floor(W * 0.34), Math.floor(W * 0.2), Math.floor(W * 0.22), Math.floor(W * 0.22)];
        g.font = 'bold 16px Arial'; var x = 14;
        heads.forEach(function (h, i) { g.fillStyle = '#D9D9D9'; g.fillRect(x, ty, cwid[i], 30); g.strokeStyle = '#8a8a8a'; g.strokeRect(x, ty, cwid[i], 30); g.fillStyle = '#212529'; g.fillText(h, x + 8, ty + 21); x += cwid[i]; });
        var yy = ty + 30;
        r.evals.forEach(function (e, q) {
          var col = APP.ALT_COLORS[q % 5], vals = [e.code + ': ' + e.name, (e.boxVolume * 100).toFixed(3) + '%', (e.boxProfileShare * 100).toFixed(3) + '%', e.targetProfileShare.toFixed(3)], y = yy; x = 14;
          g.font = 'bold 15px Arial'; var nl = wrapText(g, vals[0], cwid[0] - 16), rh = Math.max(32, nl.length * 19 + 12); x = 14;
          vals.forEach(function (v, i) {
            g.fillStyle = i === 0 ? '#fff' : APP.tone(col, i - 1); g.fillRect(x, y, cwid[i], rh); g.strokeStyle = '#8a8a8a'; g.strokeRect(x, y, cwid[i], rh);
            g.fillStyle = i === 0 ? col : '#212529'; g.font = (i === 0 ? 'bold ' : '') + '15px Arial';
            if (i === 0) nl.forEach(function (ln, j) { g.fillText(ln, x + 8, y + 22 + j * 19); }); else g.fillText(v, x + 8, y + 22);
            x += cwid[i];
          });
          yy += rh;
        });
        g.fillStyle = '#212529'; g.font = '13px Arial'; g.fillText('Shading of each alternative: light = Box volume, medium = Box profile share, dark = Target profile share (0-300).', 14, yy + 22);
        c.toBlob(cb, 'image/png'); return;
      }
      var d = offscreen(cw, ch), cube = APP.buildAltCube(d, r, null), q = k;
      cube.only(q);
      var ox = (q % 3) * cw, oy = top + Math.floor(q / 3) * ch;
      g.drawImage(cube.canvas, ox, oy, cw, ch); drawLabels(g, cube, ox, oy, false, cw, ch);
      g.fillStyle = APP.ALT_COLORS[q % 5]; g.font = 'bold 16px Arial'; wrapText(g, r.evals[q].code + ': ' + r.evals[q].name, cw - 20).forEach(function (ln, j) { g.fillStyle = '#fff'; g.fillRect(ox + 6, oy + 8 + j * 20, g.measureText(ln).width + 8, 20); g.fillStyle = APP.ALT_COLORS[q % 5]; g.fillText(ln, ox + 10, oy + 24 + j * 20); });
      cube.dispose(); d.remove(); k++; setTimeout(next, 0);
    })();
  } };
  function markupPng(fn, title, cb) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-20000px;top:0;width:900px;'; d.innerHTML = fn(); document.body.appendChild(d); APP.svgPng(d.querySelector('svg'), title, function (b) { d.remove(); cb(b); }); }
  F.png_fig9 = { label: 'Figure 9. Priority Distribution in the Socio-Ecological System (PNG)', ext: 'png', step: '3', group: 'M', png: function (cb) { markupPng(APP.fig9Markup, 'Figure 9. Priority Distribution in the Socio-Ecological System', cb); } };
  F.png_fig11 = { label: 'Figure 11. Alternatives Priority Distribution in the Socio-Ecological System (PNG)', ext: 'png', step: '4.3', group: 'M', png: function (cb) { markupPng(APP.fig11Markup, 'Figure 11. Alternatives Priority Distribution in the Socio-Ecological System', cb); } };

  // ------------------------------------------------------------- registry
  function add(name, label, step, group, rows, ext) { F[name] = { label: label, ext: ext || 'csv', step: step, group: group, rows: rows }; }
  add('table2', 'Table 2. Weights assigned to each criterion (CSV)', '2.1', 'O', R.table2);
  F.png_fig2 = { label: 'Figure 2. Relative weight of each stakeholder prioritization criterion (PNG)', ext: 'png', step: '2.1', group: 'O', png: svgFile('2.1', 'fig2', 'Figure 2. Relative weight of each stakeholder prioritization criterion.') };
  add('table3', 'Table 3. Stakeholder groups and a brief description of who they represent (CSV; the description is yours to write)', '2.2', 'O', R.table3);
  add('tableA1', 'Table A-1. Stakeholder group scores for the decision criteria (CSV)', '2.2', 'O', R.tableA1);
  F.png_fig3 = { label: 'Figure 3. Relative priority of stakeholders based on their scores for each weighted decision criterion (PNG)', ext: 'png', step: '2.2', group: 'O', png: svgFile('2.2', 'fig3', 'Figure 3. Relative priority of stakeholders based on their scores for each weighted decision criterion.') };
  F.png_fig5 = { label: 'Figure 5. Relative priority of beneficiaries determined by each stakeholder group (PNG)', ext: 'png', step: '2.3', group: 'O', png: svgFile('2.3', 'fig5', 'Figure 5. Relative priority of beneficiaries determined by each stakeholder group') };
  add('table4', 'Table 4. Top 15 prioritized beneficiary groups (CSV)', '2.3', 'O', R.table4);
  add('tableB1', 'Table B-1. Beneficiary groups scores (CSV)', '2.3', 'O', R.tableB1);
  F.png_fig6 = { label: 'Figure 6. Relative prioritization of beneficiaries by their broader classification (PNG)', ext: 'png', step: '2.3', group: 'O', png: svgFile('2.3', 'fig6', 'Figure 6. Relative prioritization of beneficiaries by their broader classification.') };
  F.png_fig7 = { label: 'Figure 7. Relative prioritization of environmental attributes (PNG)', ext: 'png', step: '2.4', group: 'O', png: svgFile('2.4', 'fig7', 'Figure 7. Relative prioritization of environmental attributes') };
  add('table5', 'Table 5. Top 15 individual environmental attributes (CSV)', '2.4', 'O', R.table5);
  add('tableB2', 'Table B-2. Environmental attributes scores (CSV)', '2.4', 'O', R.tableB2);
  F.png_fig8 = { label: 'Figure 8. Relative priority of environmental attributes, grouped by their broader categories (PNG)', ext: 'png', step: '2.4', group: 'O', png: svgFile('2.4', 'fig8', 'Figure 8. Relative priority of environmental attributes, grouped by their broader categories.') };
  add('table6a', 'Table 6a. Results of stakeholder interests for each of the top 15 ecosystem attributes (CSV)', '2.5', 'M', R.table6a);
  add('table6b', 'Table 6b. Classification of ecosystem attributes based on effective stakeholder interest (CSV)', '2.5', 'M', R.table6b);
  add('table6c', 'Table 6c. Contribution of each top beneficiary to each top ecosystem attribute (CSV)', '2.5', 'M', R.table6c);
  add('table7', 'Table 7. Complete profile for the selection (CSV)', '3', 'M', R.table7);
  add('table8', 'Table 8. Engineered Alternatives (CSV)', '4.2', 'M', R.table8);
  add('table9', 'Table 9. Pairwise comparison of criteria (CSV)', '5.2', 'M', R.table9);
  add('table10', 'Table 10. Criterion Weights (CSV)', '5.2', 'M', R.table10);
  add('table11', 'Table 11. Pairwise comparison matrix of alternatives (CSV)', '5.3', 'M', R.table11);
  add('table12', 'Table 12. Alternative Priority Weights (CSV)', '5.3', 'M', R.table12);
  add('table13', 'Table 13. Alternatives Rank by AHP (CSV)', '5.3', 'M', R.table13);
  add('table14', 'Table 14. Alternatives Rank by TOPSIS (CSV)', '6.1', 'M', R.table14);
  add('table15', 'Table 15. AHP and TOPSIS Comparison (CSV)', '7', 'M', R.table15);
  // display order of the download stage (the order of the final report); files that are not listed come last
  APP.DL_ORDER = ['table6a', 'table6b', 'table6c', 'table7', 'png_fig9', 'png_fig10', 'table8', 'png_fig11', 'png_fig12', 'table9', 'table10', 'table11', 'table12', 'table13', 'table14', 'table15',
    'table2', 'png_fig2', 'table3', 'tableA1', 'png_fig3', 'png_fig5', 'table4', 'tableB1', 'png_fig6', 'png_fig7', 'table5', 'tableB2', 'png_fig8', 'robustness', 'mcda_comparison', 'full_fegs_inputs', 'report_notes', 'readme_csv'];
  if (F.full_fegs_inputs) F.full_fegs_inputs.group = 'O';

  // ------------------------------------------------------------- run and show
  var runOld = APP.dlRun;
  APP.dlRun = function (name, say) {
    var f = F[name];
    if (!f || (!f.rows && !f.png)) return runOld(name, say);
    var file = slug() + '_' + name.replace(/^png_/, '') + '.' + f.ext;
    try {
      if (f.rows) { APP.download(file, new Blob([APP.csv(f.rows())], { type: 'text/csv;charset=utf-8' })); say('Downloaded ' + file); }
      else f.png(function (b) { if (!b) { say('Could not create ' + file + '.'); return; } APP.download(file, b); say('Downloaded ' + file); });
    } catch (e) { say('Could not create ' + file + ': ' + e.message + ' (complete this step first).'); }
  };
  function list(names) { return '<ul class="dllist">' + names.map(function (n) { return '<li><button type="button" id="dl_' + n + '">Download</button> ' + esc(F[n].label) + '</li>'; }).join('') + '</ul>'; }
  APP.dlBlock2 = function (mand, opt) { // mandatory first, then the OPTIONAL group
    return (mand.length ? '<p class="note"><b>Needed for your final report</b></p>' + list(mand) : '') + (opt.length ? '<p class="note" id="dl_optional"><b>OPTIONAL</b></p>' + list(opt) : '');
  };
  APP.addDownloads = function (step) {
    var names = Object.keys(F).filter(function (n) { return F[n].step === step && step !== '8' && (!F[n].till || (APP.isTillamook && APP.isTillamook())); }), L = $('dl_body');
    if (!names.length || !L) return;
    var mand = names.filter(function (n) { return F[n].group === 'M'; }), opt = names.filter(function (n) { return F[n].group !== 'M'; });
    var d = document.createElement('div'); d.className = 'viewctl'; d.id = 'dl_box';
    d.innerHTML = APP.dlBlock2(mand, opt) + '<p class="note" id="dl_status"></p>';
    L.appendChild(d);
    names.forEach(function (n) { $('dl_' + n).onclick = function () { APP.dlRun(n, function (t) { var st = $('dl_status'); if (st) st.textContent = t; }); }; });
    APP.updateDownloads();
  };
})();

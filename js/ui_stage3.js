/* Stage 4: alternatives (3.1 strategy table, 3.2 evidence and decision matrix, 3.3 3D view of the alternatives).
   Targets: 2 to 5 stakeholder groups, 2 to 5 beneficiary SUBCATEGORIES and 2 to 5 environmental attribute SUBCATEGORIES per alternative
   (3 recommended). The beneficiaries and environmental attributes do not have to belong to the targeted stakeholder groups (a design choice). */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, T = window.TEXTS, E = window.ENGINE, esc = APP.esc, $ = APP.$, fill = APP.fill, pct = APP.pct;
  var AX = ['X', 'Y', 'Z'];
  var AXNAME = { X: 'Stakeholder groups', Y: 'Beneficiary subcategories', Z: 'Environmental attribute subcategories' };
  var AXSHORT = { X: 'groups', Y: 'beneficiaries', Z: 'environmental attributes' };
  var COLORS = ['#D73F09', '#006A8E', '#4A773C', '#8E46A6', '#FFB500']; APP.ALT_COLORS = COLORS;
  var NMIN = E.MIN_TARGETS, NMAX = E.MAX_TARGETS;
  S.nAlts = 3; S.alts = [];

  function blank() { return { target: '', rating: '', grade: '', evidence: '', indicator: '', source: '' }; }
  function mkAlt() { return { name: '', code: '', description: '', inds: [newInd()], X: [blank(), blank(), blank()], Y: [blank(), blank(), blank()], Z: [blank(), blank(), blank()] }; }
  function setN(a, A, n) { while (a[A].length < n) a[A].push(blank()); a[A].length = n; }
  function ensure() {
    while (S.alts.length < S.nAlts) S.alts.push(mkAlt());
    S.alts.length = S.nAlts;
    var ax = APP.getSubAxes();
    S.alts.forEach(function (a) { AX.forEach(function (A) { a[A].forEach(function (t) { if (t.target && E.findItem(ax[A], t.target) < 0) t.target = ''; }); }); });
    S.alts.forEach(function (a) { a.inds = a.inds && a.inds.length ? a.inds : [newInd()]; var tg = []; AX.forEach(function (A) { a[A].forEach(function (t) { if (t.target) tg.push(t.target); }); }); a.inds.forEach(function (r) { r.targets = (r.targets || []).filter(function (n) { return tg.indexOf(n) >= 0; }); }); });
  }
  // items of an axis ordered by rank (largest result first) with the rank number
  function ranked(A) {
    var ax = APP.getSubAxes()[A];
    var order = E.orderDesc(ax.length, function (i) { return ax[i].value; });
    return order.map(function (i, k) { return { it: ax[i], rank: k + 1 }; });
  }
  // normalized copy for the engine
  APP.engineAlts = function () {
    syncRatings();
    return S.alts.map(function (a) {
      var o = { name: a.name.trim(), code: a.code.trim(), description: a.description.trim() };
      AX.forEach(function (A) { o[A] = a[A].map(function (t) { return { target: t.target, rating: t.rating === '' ? 0 : parseFloat(t.rating), grade: t.grade, evidence: t.evidence, indicator: t.indicator, source: t.source }; }); });
      return o;
    });
  };
  APP.evalAlts = function () {
    syncRatings();
    var ax = APP.getSubAxes(), alts = APP.engineAlts(), evals = [];
    for (var k = 0; k < alts.length; k++) {
      for (var a = 0; a < 3; a++) {
        var list = alts[k][AX[a]];
        if (list.length < NMIN || list.length > NMAX) return null;
        var names = list.map(function (t) { return t.target; });
        if (names.some(function (n) { return !n; }) || names.some(function (n, i) { return names.indexOf(n) !== i; })) return null;
      }
      var ev = E.evaluateAlternative(APP.project, APP.res, ax, alts[k]);
      if (ev.errors.length || AX.some(function (A) { return ev.idx[A].length !== alts[k][A].length; })) return null;
      evals.push(ev);
    }
    return { ax: ax, catAx: APP.getAxes(), alts: alts, evals: evals };
  };
  function countsText(a) { return AX.map(function (A) { return a[A].length; }).join(' / '); }

  function onField(e) {
    var d = e.target.dataset, a = S.alts[+d.k];
    if (d.ax) a[d.ax][+d.j][d.f] = e.target.value; else a[d.f] = e.target.value;
    APP.invalidateFrom(APP.current);
    if (APP.current === '4.1' && APP.updateOverview) APP.updateOverview();
    if (APP.current === '4.2' && APP.updateMatrix) APP.updateMatrix();
    if (APP.current === '4.2' && APP.updateCards) APP.updateCards();
    APP.refresh();
  }
  function wire(root) { root.querySelectorAll('[data-k]:not([data-count])').forEach(function (el) { el.oninput = onField; el.onchange = onField; }); }

  // ------------------------------------------------------------- Table 1 (strategy table) and Table 2 (indicators) of Task 9
  var RATING_SET = [1, 0.67, 0.33, 0.11];
  var GRADES = ['A', 'E', 'J'];
  var T1_HEAD = ['alternative', 'code', 'description', 'axis', 'target'];   // long format: one row per target; axis = stakeholder_groups, beneficiaries or environmental_attributes
  var AXKEY = { X: 'stakeholder_groups', Y: 'beneficiaries', Z: 'environmental_attributes' };
  var T2_HEAD = ['alternative_code', 'target', 'indicator', 'open_data_source', 'effect_rating', 'evidence_grade'];
  APP.T1_HEAD = T1_HEAD; APP.T2_HEAD = T2_HEAD;
  function newInd() { return { targets: [], indicator: '', source: '', rating: '', grade: '' }; }
  var DEFAULT_RATING = '0.33', DEFAULT_GRADE = 'J';   // a target that no indicator measures counts with rating 0.33 and grade J (team judgment, no indicator)
  // the rating of every target comes from Table 2: the highest rating of the indicators that cover it; no indicator = 0.33 with grade J
  function syncRatings() {
    S.alts.forEach(function (a) {
      a.inds = a.inds || [newInd()];
      AX.forEach(function (A) {
        a[A].forEach(function (t) {
          var rows = a.inds.filter(function (r) { return t.target && (r.targets || []).indexOf(t.target) >= 0 && RATING_SET.indexOf(parseFloat(r.rating)) >= 0; }), best = null;
          rows.forEach(function (r) {
            var v = parseFloat(r.rating);
            if (!best || v > best.v || (v === best.v && GRADES.indexOf(r.grade) >= 0 && (best.g === '' || GRADES.indexOf(r.grade) < GRADES.indexOf(best.g)))) best = { v: v, g: r.grade || '' };
          });
          t.rating = best ? String(best.v) : (t.target ? DEFAULT_RATING : '');
          t.grade = best ? best.g : (t.target ? DEFAULT_GRADE : '');
          t.indicator = rows.map(function (r) { return r.indicator.trim(); }).join(' | ');
          t.source = rows.map(function (r) { return r.source.trim(); }).join(' | ');
          t.evidence = rows.length ? 'Rated by ' + rows.length + ' indicator(s) in Table 2' : 'No indicator: rating 0.33, grade J';
          t.nInd = rows.length;
        });
      });
    });
  }
  APP.syncRatings = syncRatings;
  function parseCSV(text) {
    text = String(text).replace(/^﻿/, '');
    var rows = [], row = [], f = '', q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; rows.push(row); row = []; }
      else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return String(x).trim() !== ''; }); });
  }
  function csvObjects(text, head, label) {
    var rows = parseCSV(text), errs = [];
    if (!rows.length) return { errs: [label + ': the file is empty.'], rows: [] };
    var h = rows[0].map(function (x) { return String(x).trim().toLowerCase().replace(/[ -]+/g, '_'); });
    var miss = head.filter(function (x) { return h.indexOf(x) < 0; });
    if (miss.length) return { errs: [label + ': the header row must contain exactly these columns: ' + head.join(', ') + '. Missing: ' + miss.join(', ') + '. Use the downloadable template.'], rows: [] };
    var out = rows.slice(1).map(function (r, k) { var o = { _line: k + 2 }; head.forEach(function (x) { o[x] = String(r[h.indexOf(x)] === undefined ? '' : r[h.indexOf(x)]).trim(); }); return o; });
    if (!out.length) errs.push(label + ': the file has a header row but no data rows.');
    return { errs: errs, rows: out };
  }
  function status(id, errs, okMsg) {
    var b = $(id); if (!b) return;
    b.className = errs.length ? 'errbox' : 'okline';
    b.innerHTML = errs.length ? '<h4>The file was not loaded (' + errs.length + ' problem' + (errs.length > 1 ? 's' : '') + ')</h4><ul class="checks">' + errs.slice(0, 15).map(function (e) { return '<li class="error">' + esc(e) + '</li>'; }).join('') + (errs.length > 15 ? '<li>... and ' + (errs.length - 15) + ' more</li>' : '') + '</ul>' : esc(okMsg);
  }
  function readFile(file, cb) { var r = new FileReader(); r.onload = function () { cb(String(r.result)); }; r.onerror = function () { cb(''); }; r.readAsText(file); }
  function template(head, name) { return function () { APP.download(name, new Blob(['﻿' + head.join(',') + '\r\n'], { type: 'text/csv;charset=utf-8' })); }; }
  function loadTable1(text) {
    var ax = APP.getSubAxes(), o = csvObjects(text, T1_HEAD, 'Table 1'), errs = o.errs.slice(), alts = [], byCode = {};
    if (!errs.length) {
      o.rows.forEach(function (r) {
        var w = 'Table 1, line ' + r._line + ' (' + (r.code || 'no code') + '): ', key = r.code.toLowerCase(), a = byCode[key];
        if (!r.code) { errs.push(w + 'the code is missing.'); return; }
        if (!a) { a = byCode[key] = mkAlt(); a.name = r.alternative; a.code = r.code; a.description = r.description; a.X = []; a.Y = []; a.Z = []; alts.push(a); }
        var A = null; Object.keys(AXKEY).forEach(function (k) { if (AXKEY[k] === r.axis.toLowerCase().replace(/[ -]+/g, '_') || k === r.axis.toUpperCase()) A = k; });
        if (!A) { errs.push(w + 'the axis "' + r.axis + '" must be stakeholder_groups, beneficiaries or environmental_attributes.'); return; }
        var i = E.findItem(ax[A], r.target);
        if (i < 0) { errs.push(w + '"' + r.target + '" is not one of the ' + AXNAME[A].toLowerCase() + ' of your project. Use the names of the drop-down lists of step 4.1 exactly.'); return; }
        a[A].push({ target: ax[A][i].name, rating: '', grade: '', evidence: '', indicator: '', source: '' });
      });
      if (alts.length < 3 || alts.length > 5) errs.push('Table 1: it has ' + alts.length + ' alternatives, the number must be 3 to 5.');
      alts.forEach(function (a) { AX.forEach(function (A) { if (a[A].length < NMIN || a[A].length > NMAX) errs.push('Table 1: alternative ' + a.code + ' has ' + a[A].length + ' rows for ' + AXKEY[A] + ', the number must be ' + NMIN + ' to ' + NMAX + ' (one row per target).'); }); });
    }
    status('csv1_status', errs, 'Table 1 loaded: ' + alts.length + ' alternatives.');
    if (errs.length) return;
    S.nAlts = alts.length; S.alts = alts;
    APP.invalidateFrom('4.1'); APP.rerenderShow();
    var nb = (APP.steps['4.1'].checks() || []).filter(function (c) { return c.severity === 'error'; }).length;
    status('csv1_status', [], nb ? 'Table 1 loaded with ' + nb + ' problem' + (nb === 1 ? '' : 's') + ': see the Check box.' : 'Table 1 loaded: ' + alts.length + ' alternatives, no problem found.');
  }
  function loadTable2(text) {
    ensure();
    var o = csvObjects(text, T2_HEAD, 'Table 2'), errs = o.errs.slice(), per = {};
    if (!errs.length) {
      o.rows.forEach(function (r) {
        var w = 'Table 2, line ' + r._line + ': ', k = -1;
        S.alts.forEach(function (a, i) { if (a.code.trim().toLowerCase() === r.alternative_code.toLowerCase() && r.alternative_code) k = i; });
        if (k < 0) { errs.push(w + 'the alternative code "' + r.alternative_code + '" is not in Table 1 (codes: ' + S.alts.map(function (a) { return a.code.trim(); }).join(', ') + ').'); return; }
        var a = S.alts[k], all = [].concat(a.X, a.Y, a.Z).map(function (t) { return t.target; }), tg = '';
        all.forEach(function (n) { if (n.toLowerCase() === r.target.toLowerCase()) tg = n; });
        if (!tg) errs.push(w + 'the target "' + r.target + '" is not one of the targets of ' + a.code.trim() + ' in Table 1.');
        if (r.indicator.length < 3) errs.push(w + 'the indicator is missing (the quantity with its unit).');
        if (r.open_data_source.length < 3) errs.push(w + 'the open data source is missing (dataset and agency).');
        var rt = parseFloat(r.effect_rating);
        if (RATING_SET.indexOf(rt) < 0) errs.push(w + 'the effect rating "' + r.effect_rating + '" must be 1, 0.67, 0.33 or 0.11.');
        var g = r.evidence_grade.toUpperCase();
        if (GRADES.indexOf(g) < 0) errs.push(w + 'the evidence grade "' + r.evidence_grade + '" must be A, E or J.');
        per[k] = per[k] || [];
        var key = r.indicator.toLowerCase() + '|' + r.open_data_source.toLowerCase(), hit = per[k].filter(function (x) { return x.key === key; })[0];
        if (hit) { if (hit.rating !== String(rt) || hit.grade !== g) errs.push(w + 'the same indicator is listed with a different rating or grade; one indicator has one rating and one grade.'); if (tg && hit.targets.indexOf(tg) < 0) hit.targets.push(tg); }
        else per[k].push({ key: key, targets: tg ? [tg] : [], indicator: r.indicator, source: r.open_data_source, rating: String(rt), grade: g });
      });
      S.alts.forEach(function (a, k) {
        if (!per[k]) errs.push('Table 2: alternative ' + a.code.trim() + ' has no indicator row (1 to 3 indicators per alternative).');
        else if (per[k].length > 3) errs.push('Table 2: alternative ' + a.code.trim() + ' has ' + per[k].length + ' different indicators, the maximum is 3.');
      });
    }
    status('csv2_status', errs, 'Table 2 loaded.');
    if (errs.length) return;
    S.alts.forEach(function (a, k) { a.inds = per[k].map(function (x) { return { targets: x.targets, indicator: x.indicator, source: x.source, rating: x.rating, grade: x.grade }; }); a.open = true; });
    APP.invalidateFrom('4.2'); APP.rerenderShow();
    status('csv2_status', [], 'Table 2 loaded: ' + o.rows.length + ' rows (one row per indicator and target).');
  }
  function csvBlock(n, label, head, fname, onLoad) {
    return '<div class="csvbox" id="csv' + n + '_box"><h4>' + label + ' as a CSV file (optional)</h4><p class="note">Columns: ' + head.join(', ') + (n === 1 ? '. One row per target.' : '. One row per indicator and target: repeat the same indicator on several rows when it measures several targets.') + '</p>' +
      '<p><button type="button" id="btn_template_' + n + '">Download the empty template</button></p>' +
      '<label for="file_table' + n + '">Upload the CSV file</label><input type="file" id="file_table' + n + '" accept=".csv,text/csv"><div id="csv' + n + '_status" class="note"></div></div>';
  }
  function wireCsv(n, head, fname, onLoad) {
    $('btn_template_' + n).onclick = template(head, fname);
    $('file_table' + n).onchange = function (e) { var f = e.target.files[0]; if (f) readFile(f, onLoad); };
  }

  // F4: class activity: the Tillamook example alternatives (only when the loaded project is the Tillamook example)
  function isTillamook() {
    var ex = window.TILLAMOOK_EXAMPLE, ax;
    if (!ex || !APP.project || !APP.res) return false;
    ax = APP.getSubAxes();
    return ex.alts.every(function (a) { return AX.every(function (A) { return a[A].every(function (t) { return E.findItem(ax[A], t.target) >= 0; }); }); }) && /tillamook/i.test(APP.project.projectName || '');
  }
  APP.isTillamook = isTillamook;
  function loadExample() {
    var ex = window.TILLAMOOK_EXAMPLE;
    S.nAlts = ex.alts.length; S.alts = [];
    ex.alts.forEach(function (a) {
      var o = mkAlt();
      ['name', 'code', 'description'].forEach(function (f) { o[f] = a[f]; });
      AX.forEach(function (A) { o[A] = a[A].map(function (t) { return { target: t.target, rating: '', grade: '', evidence: '', indicator: '', source: '' }; }); });
      o.inds = a.inds.map(function (r) { return { targets: r.targets.slice(), indicator: r.indicator, source: r.source, rating: String(r.rating), grade: r.grade }; });
      S.alts.push(o);
    });
    APP.invalidateFrom('4.1'); APP.rerenderShow();
  }
  // ------------------------------------------------------------- 3.1
  function overviewHtml() {
    var rows = S.alts.map(function (a, k) {
      var cells = AX.reduce(function (p, A) { return p * Math.max(1, a[A].length); }, 1);
      return [k + 1, a.code.trim() || '(code)', a.name.trim() || '(name)', countsText(a), cells].concat(AX.map(function (A) { return a[A].map(function (t) { return t.target || '(empty)'; }).join('; '); }));
    });
    return '<h4>Your alternatives</h4><div class="scroll">' + APP.table('tbl_alts_overview', ['#', 'Code', 'Name', 'Targets (stakeholder groups / beneficiaries / environmental attributes)', 'Target combinations', 'Stakeholder groups', 'Beneficiary subcategories', 'Environmental attribute subcategories'], rows, [0, 4]) + '</div>';
  }
  APP.steps['4.1'] = {
    show: function (el) {
      ensure();
      var h = (isTillamook() ? '<p id="example_box"><button type="button" id="btn_load_example">Load the Tillamook example alternatives</button><br><span class="note">Class activity: fills steps 4.1 and 4.2 with the three alternatives FRLA, BWR and E&RH: targets, indicators with their targets, data sources, effect ratings and evidence grades. You can edit everything afterwards.</span></p>' : '') +
        '<p><label for="num_alts" style="display:inline">Number of alternatives (3 to 5): </label><select id="num_alts" style="width:auto">';
      for (var n = 3; n <= 5; n++) h += '<option value="' + n + '"' + (n === S.nAlts ? ' selected' : '') + '>' + n + '</option>';
      h += '</select></p>';
      S.alts.forEach(function (a, k) {
        var K = k + 1;
        h += '<div class="altblock" id="alt_block_' + K + '"><h4 style="margin:0 0 4px 0;color:' + COLORS[k % 5] + '">Alternative ' + K + '</h4>' +
          '<label for="alt_' + K + '_name">Full name</label><input type="text" id="alt_' + K + '_name" data-k="' + k + '" data-f="name" maxlength="100" value="' + esc(a.name) + '">' +
          '<label for="alt_' + K + '_code">Code (2 to 5 letters; & allowed)</label><input type="text" id="alt_' + K + '_code" data-k="' + k + '" data-f="code" maxlength="5" style="max-width:120px" value="' + esc(a.code) + '">' +
          '<label for="alt_' + K + '_desc">Short description (what is built or changed, where, how big, compared with the baseline)</label><textarea id="alt_' + K + '_desc" data-k="' + k + '" data-f="description" maxlength="600">' + esc(a.description) + '</textarea>';
        AX.forEach(function (A) {
          var list = ranked(A);
          h += '<div class="card" id="card_' + K + '_' + A + '"><h5>' + AXNAME[A] + ': 2 to 5 targets, 3 recommended</h5>' +
            '<label for="alt_' + K + '_' + A + '_n">How many targets: ' + AXNAME[A].toLowerCase() + '</label><select id="alt_' + K + '_' + A + '_n" data-count="1" data-k="' + k + '" data-ax="' + A + '" style="width:auto">' +
            [2, 3, 4, 5].map(function (q) { return '<option value="' + q + '"' + (q === a[A].length ? ' selected' : '') + '>' + q + '</option>'; }).join('') + '</select>';
          a[A].forEach(function (t, j) {
            h += '<select id="alt_' + K + '_' + A + '_' + (j + 1) + '_target" data-k="' + k + '" data-ax="' + A + '" data-j="' + j + '" data-f="target" style="margin-top:3px"><option value="">(choose target ' + (j + 1) + ')</option>' +
              list.map(function (q) { return '<option value="' + esc(q.it.name) + '"' + (q.it.name === t.target ? ' selected' : '') + '>' + q.rank + '. ' + esc(A === 'X' ? APP.gdisp(q.it.name) : q.it.name + ' [' + q.it.category + ']') + ' (' + pct(q.it.share) + '%)</option>'; }).join('') + '</select>';
          });
          h += '</div>';
        });
        h += '<p class="note">The beneficiaries and environmental attributes do not have to belong to the stakeholder groups you target: choosing them freely is a design choice that lets a solution serve people and ecosystem features beyond the targeted stakeholder groups.</p></div>';
      });
      el.innerHTML = '<div class="to-left" id="form_31">' + csvBlock(1, 'Table 1', T1_HEAD) + h + '</div><div id="overview_box"></div>';
      wireCsv(1, T1_HEAD, 'table1_alternatives_template.csv', loadTable1);
      APP.updateOverview = function () { var b = $('overview_box'); if (b) b.innerHTML = overviewHtml(); };
      APP.updateOverview();
      wire(el);
      el.querySelectorAll('select[data-count]').forEach(function (s) {
        s.onchange = function () { var a = S.alts[+s.dataset.k]; setN(a, s.dataset.ax, parseInt(s.value, 10)); APP.invalidateFrom('4.1'); APP.rerenderShow(); };
      });
      if ($('btn_load_example')) $('btn_load_example').onclick = loadExample;
      $('num_alts').onchange = function (e) { S.nAlts = parseInt(e.target.value, 10); APP.invalidateFrom('4.1'); APP.rerenderShow(); };
    },
    checks: function () {
      ensure();
      var ax = APP.getSubAxes(), alts = APP.engineAlts(), out = [], bad = 0;
      alts.forEach(function (a, k) {
        var lb = 'Alternative ' + (k + 1) + (a.code ? ' (' + a.code + ')' : '');
        if (a.name.length < 3) { bad++; out.push({ severity: 'error', msg: lb + ': the full name is missing or shorter than 3 characters.', fix: 'Type a name of at least 3 characters.' }); }
        if (a.name.length > 100) { bad++; out.push({ severity: 'error', msg: lb + ': the full name has ' + a.name.length + ' characters, the limit is 100.', fix: 'Shorten the name.' }); }
        if (a.description.length < 10) { bad++; out.push({ severity: 'error', msg: lb + ': the description is missing or shorter than 10 characters (say what is built or changed, where and how big).', fix: 'Write at least one sentence.' }); }
        if (a.description.length > 600) { bad++; out.push({ severity: 'error', msg: lb + ': the description has ' + a.description.length + ' characters, the limit is 600.', fix: 'Shorten the description.' }); }
      });
      E.checkAlternatives(alts, ax, null).forEach(function (m) { if (m.id === 'evidence_missing') return; bad++; out.push({ severity: m.severity, msg: m.msg, fix: m.fix }); });
      if (!bad) out.push({ severity: 'ok', msg: 'Names, unique codes, 2 to 5 different targets per axis in every alternative and enough different targets between alternatives: all OK.' });
      return out;
    },
    say: function () {
      var alts = S.alts.map(function (a) { return a.name.trim() + ' (' + a.code.trim() + ')'; });
      return [fill(T.say['4.1'], { list: APP.list(alts) })];
    }
  };

  // ------------------------------------------------------------- 4.2
  var CRIT = E.CRITERIA4;
  function matrixHtml(mode) {   // mode 'm': decision matrix and feasibility table (step 4.2); 'v': volumes and overlaps (step 4.3)
    var r = APP.evalAlts();
    if (!r) return '<p class="note">The tables appear when every alternative has its targets (2 to 5 for each of the three groups of targets).</p>';
    var ev = r.evals, M = E.decisionMatrix(ev), h = '';
    if (mode === 'v') {
      h += '<h4>Volume of each alternative (% of the system)</h4>' + APP.table('tbl_volumes', ['Code', 'Box volume', 'Target-combination volume', 'Number of target combinations'],
        ev.map(function (e) { return [e.code, pct(e.boxVolume, 3), pct(e.volume, 3), e.cells.length]; }), [1, 2, 3]);
      var ov = E.allOverlaps(ev);
      h += '<h4>Overlaps between alternatives</h4>' + APP.table('tbl_overlap', ['Pair', 'Shared targets (stakeholder groups / beneficiaries / environmental attributes)', 'Box overlap (% of the system)', 'Target-combination overlap (% of the system)', 'Shared target combinations'],
        ov.map(function (o) { return [o.code, o.shared.X + ' / ' + o.shared.Y + ' / ' + o.shared.Z, pct(o.boxOverlapVolume, 3), pct(o.volume, 3), o.cells]; }), [2, 3, 4]);
      return h;
    }
    h += '<h4>Decision matrix</h4>' + APP.table('tbl_matrix', ['Code', 'Alternative'].concat(CRIT),
      ev.map(function (e, k) { return [e.code, e.name, M[k][0].toFixed(5), M[k][1].toFixed(5), M[k][2].toFixed(5), M[k][3].toFixed(5)]; }), [2, 3, 4, 5]);
    var lrows = [];
    ev.forEach(function (e) { e.Lparts.forEach(function (p) { lrows.push([e.code, p.beneficiary, p.h.toFixed(5), p.C.toFixed(5), p.hC.toFixed(5)]); }); });
    h += '<h4>Feasibility of each alternative</h4><div class="scroll">' + APP.table('tbl_linkage', ['Code', 'Beneficiary', 'Share of the beneficiary held by the targeted stakeholder groups (h)', 'Contribution to the targeted environmental attributes (C)', 'h x C'], lrows, [2, 3, 4]) + '</div>';
    return h;
  }
  function altTargets(a) { var o = []; AX.forEach(function (A) { a[A].forEach(function (t) { if (t.target) o.push({ A: A, name: t.target }); }); }); return o; }
  function indOk(a, r) { return !!((r.targets || []).length && r.targets.every(function (n) { return altTargets(a).some(function (t) { return t.name === n; }); }) && r.indicator.trim().length >= 3 && r.source.trim().length >= 3 && RATING_SET.indexOf(parseFloat(r.rating)) >= 0 && GRADES.indexOf(r.grade) >= 0); }
  function altComplete(a) { return a.inds.length >= 1 && a.inds.every(function (r) { return indOk(a, r); }); }
  function sumText(a, k) {
    var n = a.inds.filter(function (r) { return indOk(a, r); }).length;
    return 'Alternative ' + (k + 1) + ': ' + esc(a.name) + ' (' + esc(a.code) + ') - ' + n + ' of ' + a.inds.length + ' indicators complete' + (altComplete(a) ? ' (complete)' : '');
  }
  APP.updateCards = function () { S.alts.forEach(function (a, k) { var e = $('alt_card_' + (k + 1) + '_sum'); if (e) e.innerHTML = sumText(a, k); }); };
  function onInd(e) {
    var d = e.target.dataset, a = S.alts[+d.ik], r = a.inds[+d.ir];
    if (d.tg !== undefined) { var i = r.targets.indexOf(d.tg); if (e.target.checked && i < 0) r.targets.push(d.tg); if (!e.target.checked && i >= 0) r.targets.splice(i, 1); }
    else r[d.f] = e.target.value;
    APP.invalidateFrom(APP.current);
    if (APP.updateMatrix) APP.updateMatrix();
    if (APP.updateCards) APP.updateCards();
    APP.refresh();
  }
  function effectiveHtml() {
    syncRatings();
    var rows = [], CAT = { X: 'Stakeholder group', Y: 'Beneficiary', Z: 'Environmental attribute' };
    S.alts.forEach(function (a) { AX.forEach(function (A) { a[A].forEach(function (t) { if (t.target) rows.push([a.code.trim(), CAT[A], A === 'X' ? APP.gdisp(t.target) : t.target, t.rating, t.nInd ? t.nInd + ' indicator(s)' : 'no indicator', t.grade || '-']); }); }); });
    return '<h4>Effect rating and evidence grade used for each target</h4><div class="scroll">' +
      APP.table('tbl_effective', ['Alternative (Code)', 'Type of target', 'Target', 'Effect rating', 'Measured by', 'Evidence grade'], rows, [3]) + '</div>';
  }
  var RATING_ROWS = [['1', 'The target is directly changed by the alternative.'], ['0.67', 'Strong indirect benefit.'], ['0.33', 'Moderate indirect benefit.'], ['0.11', 'Small indirect benefit.']];
  var GRADE_ROWS = [['A', 'Calculated from your own site data.'], ['E', 'Supported by a published study, report or database about a similar intervention.'], ['J', "Your team's reasoned judgment, when no data or study is available."]];
  APP.RATING_ROWS = RATING_ROWS; APP.GRADE_ROWS = GRADE_ROWS;
  APP.steps['4.2'] = {
    show: function (el) {
      ensure(); syncRatings();
      var left = csvBlock(2, 'Table 2', T2_HEAD), firstOpen = -1;
      S.alts.forEach(function (a, k) { if (firstOpen < 0 && !altComplete(a)) firstOpen = k; });
      S.alts.forEach(function (a, k) {
        var K = k + 1, tg = altTargets(a);
        left += '<details class="altcard" id="alt_card_' + K + '"' + (k === firstOpen || a.open ? ' open' : '') + '><summary id="alt_card_' + K + '_sum" style="color:' + COLORS[k % 5] + '">' + sumText(a, k) + '</summary>';
        left += '<label for="alt_' + K + '_ind_n">How many indicators (1 to 3)</label><select id="alt_' + K + '_ind_n" data-ik="' + k + '" style="width:auto">' + [1, 2, 3].map(function (q) { return '<option value="' + q + '"' + (q === a.inds.length ? ' selected' : '') + '>' + q + '</option>'; }).join('') + '</select>';
        a.inds.forEach(function (r, j) {
          var id = 'alt_' + K + '_ind_' + (j + 1) + '_', d = ' data-ik="' + k + '" data-ir="' + j + '"';
          left += '<div class="tcard" id="tcard_' + K + '_' + (j + 1) + '"><b>Indicator ' + (j + 1) + '</b><div class="trow"><div class="full"><label>Targets that this indicator measures (one or more)</label>' +
            tg.map(function (t, q) { return '<label style="font-weight:normal;margin:1px 0"><input type="checkbox" id="' + id + 'tg_' + (q + 1) + '"' + d + ' data-tg="' + esc(t.name) + '"' + ((r.targets || []).indexOf(t.name) >= 0 ? ' checked' : '') + '> ' + esc(t.A === 'X' ? APP.gdisp(t.name) : t.name) + '</label>'; }).join('') + '</div>' +
            '<div class="full"><label for="' + id + 'indicator">Indicator (quantity with its unit)</label><textarea rows="2" id="' + id + 'indicator"' + d + ' data-f="indicator" maxlength="150">' + esc(r.indicator) + '</textarea></div>' +
            '<div class="full"><label for="' + id + 'source">Open data source (dataset, agency)</label><textarea rows="2" id="' + id + 'source"' + d + ' data-f="source" maxlength="150">' + esc(r.source) + '</textarea></div>' +
            '<div><label for="' + id + 'rating">Effect rating</label><select id="' + id + 'rating"' + d + ' data-f="rating"><option value="">(choose)</option>' + RATING_ROWS.map(function (q) { return '<option value="' + q[0] + '"' + (String(r.rating) === q[0] ? ' selected' : '') + '>' + q[0] + '</option>'; }).join('') + '</select></div>' +
            '<div><label for="' + id + 'grade">Evidence grade</label><select id="' + id + 'grade"' + d + ' data-f="grade"><option value="">(choose)</option>' + GRADES.map(function (g) { return '<option value="' + g + '"' + (r.grade === g ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></div></div></div>';
        });
        left += '</details>';
      });
      el.innerHTML = '<div class="to-left" id="form_32">' + left + '</div><div id="eff_box"></div><div id="matrix_box"></div>';
      el.querySelectorAll('[data-ik][data-f], [data-ik][data-tg]').forEach(function (e) { e.oninput = onInd; e.onchange = onInd; });
      el.querySelectorAll('select[data-ik]:not([data-f])').forEach(function (sl) {
        sl.onchange = function () { var a = S.alts[+sl.dataset.ik], n = parseInt(sl.value, 10); while (a.inds.length < n) a.inds.push(newInd()); a.inds.length = n; a.open = true; APP.invalidateFrom('4.2'); APP.rerenderShow(); };
      });
      wireCsv(2, T2_HEAD, 'table2_indicators_template.csv', loadTable2);
      APP.updateMatrix = function () { var b = $('matrix_box'), e2 = $('eff_box'); if (e2) e2.innerHTML = effectiveHtml(); if (b) b.innerHTML = matrixHtml('m'); };
      APP.updateMatrix();
    },
    checks: function () {
      ensure(); syncRatings();
      var out = [], bad = 0, ax = APP.getSubAxes(), alts = APP.engineAlts();
      S.alts.forEach(function (a, k) {
        var lb = 'Alternative ' + (a.code.trim() || k + 1) + ': ', seen = {};
        if (a.inds.length < 1 || a.inds.length > 3) { bad++; out.push({ severity: 'error', msg: lb + 'it has ' + a.inds.length + ' indicators, the number must be 1 to 3.', fix: 'Choose 1, 2 or 3 indicators.' }); }
        a.inds.forEach(function (r, j) {
          var w = lb + 'indicator ' + (j + 1) + ': ';
          if (!(r.targets || []).length) { bad++; out.push({ severity: 'error', msg: w + 'no target is chosen (it must measure one or more targets of Table 1).', fix: 'Tick the target or targets that the indicator measures.' }); }
          if (r.indicator.trim().length < 3) { bad++; out.push({ severity: 'error', msg: w + 'the indicator is missing.', fix: 'Write the quantity you would measure, with its unit (for example "days per year the road is closed").' }); }
          if (r.source.trim().length < 3) { bad++; out.push({ severity: 'error', msg: w + 'the open data source is missing.', fix: 'Name the public dataset and the agency that publishes it (for example "FEMA National Flood Hazard Layer, FEMA").' }); }
          if (RATING_SET.indexOf(parseFloat(r.rating)) < 0) { bad++; out.push({ severity: 'error', msg: w + 'the effect rating is not chosen.', fix: 'Choose 1, 0.67, 0.33 or 0.11.' }); }
          if (GRADES.indexOf(r.grade) < 0) { bad++; out.push({ severity: 'error', msg: w + 'the evidence grade is not chosen.', fix: 'Choose A, E or J.' }); }
          var key = r.indicator.trim().toLowerCase();
          if (key && seen[key]) { bad++; out.push({ severity: 'error', msg: w + 'the same indicator is listed twice for this alternative.', fix: 'Remove the duplicate: one indicator can measure several targets.' }); }
          seen[key] = true;
        });
      });
      var r = APP.evalAlts();
      E.checkAlternatives(alts, ax, r ? r.evals : null).forEach(function (m) {
        if (['criterion_no_separation', 'dominates'].indexOf(m.id) < 0) return;
        bad++; out.push({ severity: m.severity, msg: m.msg, fix: m.fix });
      });
      if (!r) { bad++; out.push({ severity: 'error', msg: 'The decision matrix cannot be built because targets are missing.', fix: 'Go back to step 4.1 and choose all targets of every alternative.' }); }
      if (!bad) out.push({ severity: 'ok', msg: 'Every indicator is complete, every criterion separates the alternatives and no alternative dominates all others.' });
      return out;
    },
    say: function () {
      var r = APP.evalAlts(), out = [];
      var M = E.decisionMatrix(r.evals);
      r.evals.forEach(function (e, k) { out.push(fill(T.say['4.2a'], { a: e.name + ' (' + e.code + ')', x: M[k][0].toFixed(4), y: M[k][1].toFixed(4), z: M[k][2].toFixed(4), l: M[k][3].toFixed(4) })); });
      return out;
    }
  };

  // ------------------------------------------------------------- 3.3 cube with alternatives (whole translucent boxes, click to select)
  function darker(hex) { var c = new THREE.Color(hex); c.multiplyScalar(0.65); return c; }
  // which targets of alternative k are unique (no other alternative targets them)
  function uniqueTargets(r, k) {
    var out = { X: [], Y: [], Z: [] }, sh = { X: [], Y: [], Z: [] };
    AX.forEach(function (A) {
      r.evals[k].idx[A].forEach(function (i) {
        var others = [];
        r.evals.forEach(function (o, j) { if (j !== k && o.idx[A].indexOf(i) >= 0) others.push(o.code); });
        if (others.length) sh[A].push({ i: i, with: others }); else out[A].push(i);
      });
    });
    return { unique: out, shared: sh };
  }
  function buildAltCube(container, r, onPick, opts) {
    opts = opts || {};
    var ax = r.ax, cat = r.catAx, W = container.clientWidth || 1000, H = container.clientHeight || 520;
    var renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(W, H); renderer.setClearColor(0xffffff, 1); container.appendChild(renderer.domElement);
    var lab = new THREE.CSS2DRenderer(); lab.setSize(W, H); lab.domElement.style.position = 'absolute'; lab.domElement.style.top = '0'; lab.domElement.style.left = '0'; lab.domElement.style.pointerEvents = 'none'; container.appendChild(lab.domElement);
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 50);
    camera.position.set(2.0, 1.3, 2.6);
    var controls = new THREE.OrbitControls(camera, renderer.domElement); controls.target.set(0.5, 0.42, 0.5); controls.update();
    var ed = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0x000000 })); ed.position.set(0.5, 0.5, 0.5); scene.add(ed);
    var sys = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); sys.position.set(0.5, 0.5, 0.5); sys.visible = false; scene.add(sys);
    // grey lines: cut points of the category slices on the three back faces; category bars on the three edges
    var pts = []; function cuts(items) { var c = [0]; items.forEach(function (i) { c.push(i.max); }); return c; }
    cuts(cat.X).forEach(function (c) { pts.push(c, 0, 0, c, 1, 0, c, 0, 0, c, 0, 1); }); cuts(cat.Y).forEach(function (c) { pts.push(0, c, 0, 1, c, 0, 0, c, 0, 0, c, 1); }); cuts(cat.Z).forEach(function (c) { pts.push(0, 0, c, 0, 1, c, 0, 0, c, 1, 0, c); });
    var gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); scene.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0xcccccc })));
    function barMesh(A, min, max, th, off, color, op) {
      var len = Math.max(max - min, 0.006), mid = (min + max) / 2, g, p;
      if (A === 'X') { g = new THREE.BoxGeometry(len, th, th); p = [mid, off, off]; } else if (A === 'Y') { g = new THREE.BoxGeometry(th, len, th); p = [off, mid, off]; } else { g = new THREE.BoxGeometry(th, th, len); p = [off, off, mid]; }
      var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: color, transparent: op < 1, opacity: op }));
      m.position.set(p[0], p[1], p[2]); return m;
    }
    function label(t, x, y, z, full) { var d = document.createElement('div'); d.className = 'label3d'; d.textContent = !full && t.length > 22 ? t.slice(0, 21) + '...' : t; d.title = t; var o = new THREE.CSS2DObject(d); o.position.set(x, y, z); return o; }
    if (!opts.boxesOnly) ['X', 'Y', 'Z'].forEach(function (A) { cat[A].forEach(function (it, k) { scene.add(barMesh(A, it.min, it.max, 0.02, -0.02, k % 2 ? 0x006A8E : 0x7FB3C6, 1)); }); });
    scene.add(label('X stakeholder groups', 0.5, -0.12, 1.12, 1)); scene.add(label('Y beneficiaries', -0.16, 1.06, -0.05, 1)); scene.add(label('Z environmental attributes', 0.98, -0.14, 0.5, 1));
    var dyn = new THREE.Group(); scene.add(dyn);
    var vis = r.evals.map(function () { return true; }), sel = null, sysOn = true, picks = [];
    var uq = r.evals.map(function (e, k) { return uniqueTargets(r, k); });
    var conns = r.evals.map(function (e) { return E.connections(APP.project, APP.res, ax, e); });
    function minLen(len) { return Math.max(len, 0.012); }
    function draw() {
      while (dyn.children.length) { var c = dyn.children[0]; dyn.remove(c); if (c.geometry) c.geometry.dispose(); }
      picks.length = 0;
      sys.visible = sysOn;
      r.evals.forEach(function (e, k) {
        if (!vis[k]) return;
        var b = e.box, col = COLORS[k % 5], on = sel === k;
        var g = new THREE.BoxGeometry(Math.max(b.X[1] - b.X[0], 0.012), Math.max(b.Y[1] - b.Y[0], 0.012), Math.max(b.Z[1] - b.Z[0], 0.012));
        var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: sel === null ? (opts.boxesOnly ? 0.3 : 0.2) : (on ? 0.28 : 0.12), depthWrite: false }));
        m.renderOrder = 1;
        m.position.set((b.X[0] + b.X[1]) / 2, (b.Y[0] + b.Y[1]) / 2, (b.Z[0] + b.Z[1]) / 2); m.userData = { alt: k };
        var ol = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: col, depthTest: false, transparent: true, opacity: on || sel === null ? 1 : 0.8 }));
        ol.renderOrder = 20; m.add(ol);   // the outline is always drawn on top, so every alternative stays visible
        dyn.add(m); picks.push(m);
      });
      // bands of the targets on the three axes (thin bars inside the category slice)
      if (!opts.boxesOnly) AX.forEach(function (A) {
        r.evals.forEach(function (e, k) {
          if (!vis[k]) return;
          e.idx[A].forEach(function (i) {
            var it = ax[A][i], isU = uq[k].unique[A].indexOf(i) >= 0, col = COLORS[k % 5];
            if (sel === null) dyn.add(barMesh(A, it.min, it.max, 0.03, -0.075, isU ? col : 0x555555, 1));
            else if (sel === k) {
              dyn.add(barMesh(A, it.min, it.max, isU ? 0.055 : 0.03, -0.09, isU ? col : 0x555555, 1));
              if (isU) { var mid = (it.min + it.max) / 2, p = A === 'X' ? [mid, -0.16, -0.16] : (A === 'Y' ? [-0.16, mid, -0.16] : [-0.16, -0.16, mid]); dyn.add(label((A === 'X' ? APP.gdisp(it.name) : it.name), p[0], p[1], p[2])); }
            } else dyn.add(barMesh(A, it.min, it.max, 0.015, -0.06, 0xbbbbbb, 1));
          });
        });
      });
      // target-profile connections inside the selected box: solid where g holds b AND b values a, faint otherwise
      if (sel !== null && vis[sel]) {
        var col2 = COLORS[sel % 5];
        conns[sel].cells.forEach(function (c) {
          var X = ax.X[c.x], Y = ax.Y[c.y], Z = ax.Z[c.z], ex = c.connected ? minLen(X.share) : X.share, ey = c.connected ? minLen(Y.share) : Y.share, ez = c.connected ? minLen(Z.share) : Z.share;
          var g = new THREE.BoxGeometry(ex, ey, ez);
          var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c.connected ? darker(col2) : 0xdddddd, transparent: !c.connected, opacity: c.connected ? 1 : 0.18, depthWrite: c.connected }));
          m.position.set((X.min + X.max) / 2, (Y.min + Y.max) / 2, (Z.min + Z.max) / 2);
          m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: c.connected ? 0x000000 : 0xcccccc })));
          dyn.add(m);
        });
      }
      render();
    }
    function render() { renderer.render(scene, camera); lab.render(scene, camera); }
    controls.addEventListener('change', render);
    var down = null, ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    renderer.domElement.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; });
    renderer.domElement.addEventListener('pointerup', function (e) {
      if (!down || Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]) > 4) return;
      var rc = renderer.domElement.getBoundingClientRect(); mouse.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1); ray.setFromCamera(mouse, camera);
      var h = ray.intersectObjects(picks, false)[0]; if (h) onPick(h.object.userData.alt);
    });
    var home = camera.position.clone();
    var api = {
      resetView: function () { camera.position.copy(home); controls.target.set(0.5, 0.42, 0.5); controls.update(); render(); },
      camera: camera, size: [W, H], project: function (x, y, z) { var v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
      setVisible: function (k, v) { vis[k] = v; draw(); }, setSystem: function (v) { sysOn = v; draw(); },
      select: function (k) { sel = k; draw(); }, connections: conns, unique: uq,
      dispose: function () { controls.dispose(); renderer.dispose(); container.innerHTML = ''; }, canvas: renderer.domElement, render: render
    };
    draw();
    return api;
  }
  APP.buildAltCube = buildAltCube;

  function nameOf(A, it) { return A === 'X' ? APP.gdisp(it.name) : it.name; }
  function occupancy(r) { // where each alternative sits in the system (one box)
    return r.evals.map(function (e) {
      var c = E.connections(APP.project, APP.res, r.ax, e);
      return e.code + ' fills a box of ' + pct(e.boxVolume, 2) + '% of the system; ' + c.nConnected + ' of its ' + c.nCells + ' target combinations are connected in the FEGS profiles' +
        (c.unconnected.X.length + c.unconnected.Y.length + c.unconnected.Z.length ? ' (targets without a connection: ' + AX.reduce(function (a, A) { return a.concat(c.unconnected[A].map(function (u) { return nameOf(A, { name: u.name }); })); }, []).join(', ') + ')' : '') + '. Its Feasibility is ' + e.L.toFixed(4) + '.';
    });
  }
  function overlapStatements(r) {
    var out = [], ov = E.allOverlaps(r.evals), AXN = { X: 'stakeholder groups', Y: 'beneficiaries', Z: 'environmental attributes' };
    ov.forEach(function (o) {
      var ia = o.code.split(' & '), ka = r.evals.map(function (e) { return e.code; }).indexOf(ia[0]), kb = r.evals.map(function (e) { return e.code; }).indexOf(ia[1]), sh = [];
      AX.forEach(function (A) {
        var names = r.alts[ka][A].filter(function (t) { return r.alts[kb][A].some(function (u) { return u.target === t.target; }); }).map(function (t) { return t.target; });
        if (names.length) sh.push(AXN[A] + ': ' + names.join(', '));
      });
      out.push(o.code.replace(' & ', ' and ') + ': ' + (o.sharedTargets ? 'shared targets (' + sh.join('; ') + ')' : 'no shared target') + '; ' + (o.cells > 0 ? 'they share ' + o.cells + ' target combination(s) (' + pct(o.volume, 2) + '% of the system), so they compete for the same combinations' : 'they share no target combination, so they complement each other') + (o.shared.X > 0 ? '; they target the same stakeholder group(s), a basis for cooperation' : '') + '.');
    });
    return out;
  }
  function linkRows(c) {
    var rows = [], bens = [];
    c.gb.forEach(function (x) { if (bens.indexOf(x.ben) < 0) bens.push(x.ben); });
    bens.forEach(function (b) {
      var tot = 0;
      c.gb.filter(function (x) { return x.ben === b; }).forEach(function (x) { tot += x.h; rows.push([APP.gdisp(x.group), x.ben, x.p > 0 ? x.p.toFixed(1) + '%' : '0 (not in the profile)', x.h.toFixed(4)]); });
      rows.push(['Total over the targeted stakeholder groups', b, '', tot.toFixed(5)]);
    });
    return rows;
  }
  // F6: prompt for Task 9.5 (graduate): cooperation or conflict among the targeted stakeholder groups, filled with this run's shared targets and overlaps
  APP.coopLines = function () {
    var r = APP.evalAlts(); if (!r) return null;
    var out = [], AXN = { X: 'groups', Y: 'beneficiaries', Z: 'environmental attributes' };
    E.allOverlaps(r.evals).forEach(function (o) {
      var ia = o.code.split(' & '), ka = r.evals.map(function (e) { return e.code; }).indexOf(ia[0]), kb = r.evals.map(function (e) { return e.code; }).indexOf(ia[1]), sh = [];
      AX.forEach(function (A) {
        var names = r.alts[ka][A].filter(function (t) { return r.alts[kb][A].some(function (u) { return u.target === t.target; }); }).map(function (t) { return (A === 'X' ? APP.gdisp(t.target) : t.target); });
        if (names.length) sh.push(AXN[A] + ': ' + names.join(', '));
      });
      out.push(ia[0] + ' and ' + ia[1] + ': ' + (sh.length ? 'shared targets (' + sh.join('; ') + ')' : 'no shared target') + '; box overlap ' + pct(o.boxOverlapVolume, 2) + '% of the system, cell overlap ' + pct(o.volume, 2) + '%.');
    });
    return out;
  };
  APP.coopHtml = function (step) {
    return '';
    if (step !== '4.3') return '';
    var L = APP.coopLines(); if (!L) return '';
    return '<section class="part" id="sec_coop" style="border-left-color:#8E46A6"><h3>Discuss in your report (BEE 520)</h3><p>' + esc(window.TEXTS.coopIntro) + '</p><ul>' + L.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') +
      '</ul><p>Which targeted stakeholder groups would cooperate (alternatives that target the same stakeholder groups), and which would compete (the same beneficiaries or environmental attributes with different effects)? Which targets have no connection in the FEGS profiles, and whose interests are left out? Use these sentences and the link tables of the selected alternative as evidence.</p></section>';
  };
  APP.coopText = function () {
    var L = APP.coopLines(); if (!L) return '';
    return 'DISCUSS IN YOUR REPORT (BEE 520, step 4.3: cooperation or conflict among the targeted stakeholder groups)\n\n' + L.map(function (t) { return '  - ' + t; }).join('\n') + '\n\n  Which targeted stakeholder groups would cooperate, which would compete, which targets have no connection in the FEGS profiles, and whose interests are left out?';
  };

  // centre panel of the selected alternative: unique targets, link tables, unconnected targets
  function altPanel(r, k, cube) {
    var e = r.evals[k], ax = r.ax, c = cube && cube.connections ? cube.connections[k] : E.connections(APP.project, APP.res, ax, e), u = cube && cube.unique ? cube.unique[k] : uniqueTargets(r, k);
    function nm(A, i) { return nameOf(A, ax[A][i]); }
    function lst(A, ids) { return ids.length ? ids.map(function (i) { return nm(A, i); }).join('; ') : '(none)'; }
    function shared(A) { return u.shared[A].length ? u.shared[A].map(function (s) { return nm(A, s.i) + ' (also ' + s.with.join(', ') + ')'; }).join('; ') : '(none)'; }
    var h = '<h4 id="alt_panel_title" style="color:' + COLORS[k % 5] + '">Selected: ' + esc(e.code) + ', ' + esc(e.name) + '</h4>';
    h += APP.table('tbl_alt_summary', ['Item', 'Value'], [
      ['Unique targets, X: stakeholder groups', lst('X', u.unique.X)], ['Unique targets, Y: beneficiary subcategories', lst('Y', u.unique.Y)], ['Unique targets, Z: environmental attribute subcategories', lst('Z', u.unique.Z)],
      ['Targets shared with other alternatives, X', shared('X')], ['Targets shared with other alternatives, Y', shared('Y')], ['Targets shared with other alternatives, Z', shared('Z')],
      ['Box (from lowest to highest target)', 'X ' + e.box.X[0].toFixed(3) + ' to ' + e.box.X[1].toFixed(3) + '; Y ' + e.box.Y[0].toFixed(3) + ' to ' + e.box.Y[1].toFixed(3) + '; Z ' + e.box.Z[0].toFixed(3) + ' to ' + e.box.Z[1].toFixed(3)],
      ['Box volume (share of the system)', pct(e.boxVolume, 3) + '%']]);
    h += '<p id="alt_conn_count"><b>Connected target combinations:</b> ' + c.nConnected + ' of ' + c.nCells + ' (the targeted stakeholder group holds the targeted beneficiary and that beneficiary values the targeted environmental attribute). They are drawn solid in the cube; the others stay faint.</p>';
    h += '<h4>Link 1: targeted stakeholder group to targeted beneficiary</h4><div class="scroll">' + APP.table('tbl_link_gb', ['Stakeholder group', 'Beneficiary', "Share of the stakeholder group's beneficiary profile", 'Share of the beneficiary held by the stakeholder group'],
      linkRows(c), [2, 3]) + '<p class="note">The total row is the share of this beneficiary held by all targeted stakeholder groups together.</p></div>';
    h += '<h4>Link 2: targeted beneficiary to targeted environmental attribute</h4><div class="scroll">' + APP.table('tbl_link_ba', ['Beneficiary', 'Environmental attribute', "Share of the beneficiary's environmental attribute profile", 'Contribution to the environmental attribute (percentage points of the total)'],
      c.ba.map(function (x) { return [x.ben, x.attr, x.q > 0 ? x.q.toFixed(1) + '%' : '0 (not in the profile)', x.C.toFixed(4)]; }), [2, 3]) + '</div>';
    h += '<p id="alt_L"><b>Feasibility = ' + e.L.toFixed(4) + '</b>. A beneficiary that no targeted stakeholder group holds, or that values none of the targeted environmental attributes, adds 0.</p>';
    var AXH = { X: 'X: stakeholder groups', Y: 'Y: beneficiary subcategories', Z: 'Z: environmental attribute subcategories' }, any = false, uh = '';
    AX.forEach(function (A) {
      if (!c.unconnected[A].length) return;
      any = true;
      uh += '<h5 style="margin:4px 0 2px 0">' + AXH[A] + '</h5><ul>' + c.unconnected[A].map(function (x) { return '<li>' + esc(nameOf(A, { name: x.name }) + ' is targeted but ' + x.reason + '.') + '</li>'; }).join('') + '</ul>';
    });
    h += '<div id="alt_unconnected"><h4>Targets without a profile connection</h4>' + (any ? uh + '<p class="note">' + esc(T.say['4.3_unconn_note']) + '</p>' : '<p>Every target of this alternative is part of at least one connected combination.</p>') + '</div>';
    return h;
  }
  APP.steps['4.3'] = {
    show: function (el) {
      var r = APP.evalAlts();
      if (!r) { el.innerHTML = '<p>The alternatives are incomplete. Go back to step 4.1.</p>'; return; }
      if (S.ui.selAlt === undefined || S.ui.selAlt === null || S.ui.selAlt >= r.evals.length) S.ui.selAlt = 0;
      var left = '<p><button id="btn_reset_view" type="button">Reset view</button></p><p id="sel_buttons"><b>Select an alternative</b><br>';
      r.evals.forEach(function (e, k) { left += '<button type="button" id="sel_alt_' + (k + 1) + '" class="selbtn" style="border-color:' + COLORS[k % 5] + '"><span style="color:' + COLORS[k % 5] + '">&#9632;</span> ' + esc(e.code) + '</button> '; });
      left += '</p><p id="toggles"><b>Show or hide</b><br>';
      r.evals.forEach(function (e, k) { left += '<label style="display:block;font-weight:normal"><input type="checkbox" id="toggle_alt_' + (k + 1) + '" checked> <span style="color:' + COLORS[k % 5] + '">&#9632;</span> ' + esc(e.code) + ': ' + esc(e.name) + '</label>'; });
      left += '<label style="display:block;font-weight:normal"><input type="checkbox" id="toggle_system" checked> system</label></p>';
      var centre = '<div id="cube3d"></div><div class="legend3d" id="legend3d">' + r.evals.map(function (e, k) { return '<span><span class="sw" style="background:' + COLORS[k % 5] + '"></span>' + esc(e.code) + '</span>'; }).join('') + '<span><span class="sw" style="background:#555"></span>shared target</span><span><span class="sw" style="background:#444"></span>solid = connected target combination</span></div>' +
        '<div id="alt_panel"></div><div id="matrix_box">' + matrixHtml('v') + '</div>';
      el.innerHTML = '<div class="to-left viewctl" id="form_33">' + left + '</div>' + centre;
      function choose(k) {
        S.ui.selAlt = k;
        $('alt_panel').innerHTML = altPanel(r, k, APP.cube);
        r.evals.forEach(function (e, q) { var b = $('sel_alt_' + (q + 1)); if (b) b.className = 'selbtn' + (q === k ? ' on' : ''); });
        if (APP.cube) APP.cube.select(k);
      }
      try {
        APP.cube = buildAltCube($('cube3d'), r, function (k) { choose(k); });
      } catch (e) { $('cube3d').innerHTML = '<p>The 3D view could not start (' + esc(e.message) + ').</p>'; APP.cube = null; }
      $('btn_reset_view').onclick = function () { if (APP.cube && APP.cube.resetView) APP.cube.resetView(); };
      r.evals.forEach(function (e, k) {
        $('sel_alt_' + (k + 1)).onclick = function () { choose(k); };
        $('toggle_alt_' + (k + 1)).onchange = function (ev) { if (APP.cube) APP.cube.setVisible(k, ev.target.checked); };
      });
      $('toggle_system').onchange = function (ev) { if (APP.cube) APP.cube.setSystem(ev.target.checked); };
      choose(S.ui.selAlt);
    },
    checks: function () {
      var r = APP.evalAlts();
      if (!r) return [{ severity: 'error', msg: 'The alternatives are incomplete.', fix: 'Go back to steps 4.1 and 4.2 and complete all targets and ratings.' }];
      var out = [{ severity: 'ok', msg: r.evals.length + ' alternatives are drawn inside the system, each as one box around its targets.' }];
      r.evals.forEach(function (e) { var c = E.connections(APP.project, APP.res, r.ax, e); if (!c.nConnected) out.push({ severity: 'warn', msg: e.code + ': none of its ' + c.nCells + ' target combinations is connected in the FEGS profiles (L = ' + e.L.toFixed(4) + ').', fix: 'This is allowed (a design choice), but the alternative then adds nothing to the linkage L. Change targets in step 4.1 if you want it to use the existing links between stakeholder groups, beneficiaries and environmental attributes.' }); });
      return out;
    },
    say: function () { var r = APP.evalAlts(); return occupancy(r).concat(overlapStatements(r)); },
    hideSay: true
  };
})();

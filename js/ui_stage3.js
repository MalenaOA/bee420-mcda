/* Stage 4: alternatives (3.1 strategy table, 3.2 evidence and decision matrix, 3.3 3D view of the alternatives).
   Targets: 2 to 5 stakeholder groups, 2 to 5 beneficiary SUBCATEGORIES and 2 to 5 environmental attribute SUBCATEGORIES per alternative
   (3 recommended). The beneficiaries and environmental attributes do not have to belong to the targeted stakeholder groups (a design choice). */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, T = window.TEXTS, E = window.ENGINE, esc = APP.esc, $ = APP.$, fill = APP.fill, pct = APP.pct;
  var AX = ['X', 'Y', 'Z'];
  var AXNAME = { X: 'Stakeholder groups', Y: 'Beneficiary Subclass I', Z: 'Ecosystem Attributes' };
  var AXONE = { X: 'Stakeholder group', Y: 'Beneficiary Subclass I', Z: 'Ecosystem Attribute' };
  var AXSHORT = { X: 'groups', Y: 'beneficiary subclasses', Z: 'ecosystem attributes' };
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
      AX.forEach(function (A) { o[A] = a[A].map(function (t) { return { target: t.target, rating: t.rating === '' ? 0 : parseFloat(t.rating), grade: t.grade, evidence: t.evidence, indicator: t.indicator, source: t.source, nInd: t.nInd || 0 }; }); });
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
    if (miss.length) return { errs: [label + ': the header row must contain exactly these columns: ' + head.join(', ') + '. Missing: ' + miss.join(', ') + '. The separator must be a comma (not a semicolon or tab). Use the downloadable template.'], rows: [] };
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
    var ax = APP.getSubAxes(), o = csvObjects(text, T1_HEAD, 'Table 1'), errs = o.errs.slice(), alts = [], byCode = Object.create(null);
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
      if (alts.length < 3 || alts.length > 5) errs.push('Table 1: it has ' + alts.length + (alts.length === 1 ? ' alternative' : ' alternatives') + ', the number must be 3 to 5.');
      alts.forEach(function (a) { AX.forEach(function (A) { if (a[A].length < NMIN || a[A].length > NMAX) errs.push('Table 1: alternative ' + a.code + ' has ' + a[A].length + ' rows for ' + AXKEY[A] + ', the number must be ' + NMIN + ' to ' + NMAX + ' (one row per target).'); }); });
    }
    status('csv1_status', errs, 'Table 1 loaded: ' + alts.length + (alts.length === 1 ? ' alternative.' : ' alternatives.'));
    if (errs.length) return;
    S.nAlts = alts.length; S.alts = alts;
    APP.invalidateFrom('4.1'); APP.rerenderShow();
    var nb = (APP.steps['4.1'].checks() || []).filter(function (c) { return c.severity === 'error'; }).length;
    status('csv1_status', [], nb ? 'Table 1 loaded with ' + nb + ' problem' + (nb === 1 ? '' : 's') + ': see the Check box.' : 'Table 1 loaded: ' + alts.length + (alts.length === 1 ? ' alternative' : ' alternatives') + ', no problem found.');
  }
  function loadTable2(text) {
    ensure();
    var o = csvObjects(text, T2_HEAD, 'Table 2'), errs = o.errs.slice(), per = Object.create(null);
    if (!errs.length) {
      o.rows.forEach(function (r) {
        var w = 'Table 2, line ' + r._line + ': ', k = -1;
        S.alts.forEach(function (a, i) { if (a.code.trim().toLowerCase() === r.alternative_code.toLowerCase() && r.alternative_code) k = i; });
        if (k < 0) { errs.push(w + 'the alternative code "' + r.alternative_code + '" is not in Table 1 (codes: ' + S.alts.map(function (a) { return a.code.trim(); }).join(', ') + ').'); return; }
        var a = S.alts[k], all = [].concat(a.X, a.Y, a.Z).map(function (t) { return t.target; }), tg = '';
        var nzt = function (x) { return String(x || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
        all.forEach(function (n) { if (nzt(n) === nzt(r.target)) tg = n; });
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
  function loadExample42() {   // fills only the inputs of step 4.2 (indicators) for alternatives that match the example
    var ex = window.TILLAMOOK_EXAMPLE;
    ex.alts.forEach(function (a) {
      var o = S.alts.filter(function (x) { return x.code.trim().toLowerCase() === a.code.toLowerCase(); })[0];
      if (!o) return;
      o.inds = a.inds.map(function (r) { return { targets: r.targets.slice(), indicator: r.indicator, source: r.source, rating: String(r.rating), grade: r.grade }; }); o.open = true;
    });
    APP.invalidateFrom('4.2'); APP.rerenderShow();
  }
  function loadExample() {   // step 4.1: names, codes, descriptions and targets only
    var ex = window.TILLAMOOK_EXAMPLE;
    S.nAlts = ex.alts.length; S.alts = [];
    ex.alts.forEach(function (a) {
      var o = mkAlt();
      ['name', 'code', 'description'].forEach(function (f) { o[f] = a[f]; });
      AX.forEach(function (A) { o[A] = a[A].map(function (t) { return { target: t.target, rating: '', grade: '', evidence: '', indicator: '', source: '' }; }); });
      S.alts.push(o);
    });
    APP.invalidateFrom('4.1'); APP.rerenderShow();
  }
  // ------------------------------------------------------------- 3.1
  function overviewHtml() {
    var rows = S.alts.map(function (a, k) {
      return [k + 1, a.code.trim() || '(code)', a.name.trim() || '(name)'].concat(AX.map(function (A) { return a[A].map(function (t) { return t.target ? (A === 'X' ? APP.gdisp(t.target) : t.target) : '(empty)'; }).join('; '); }));
    });
    return '<h4>Your alternatives</h4><div class="scroll">' + APP.table('tbl_alts_overview', ['#', 'Code', 'Name', 'Stakeholder groups', 'Beneficiary Subclass I', 'Ecosystem Attributes'], rows, [0]) + '</div>';
  }
  APP.steps['4.1'] = {
    show: function (el) {
      ensure();
      var h = (isTillamook() ? '<p id="example_box"><button type="button" id="btn_load_example">Use the Tillamook example</button></p>' : '') +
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
            '<label for="alt_' + K + '_' + A + '_n">How many targets: ' + AXNAME[A] + '</label><select id="alt_' + K + '_' + A + '_n" data-count="1" data-k="' + k + '" data-ax="' + A + '" style="width:auto">' +
            [2, 3, 4, 5].map(function (q) { return '<option value="' + q + '"' + (q === a[A].length ? ' selected' : '') + '>' + q + '</option>'; }).join('') + '</select>';
          a[A].forEach(function (t, j) {
            h += '<select id="alt_' + K + '_' + A + '_' + (j + 1) + '_target" data-k="' + k + '" data-ax="' + A + '" data-j="' + j + '" data-f="target" style="margin-top:3px"><option value="">(choose target ' + (j + 1) + ')</option>' +
              list.map(function (q) { return '<option value="' + esc(q.it.name) + '"' + (q.it.name === t.target ? ' selected' : '') + '>' + q.rank + '. ' + esc(A === 'X' ? APP.gdisp(q.it.name) + (q.it.outside ? ' [not in the 3D system]' : '') : q.it.name + ' [' + q.it.category + ']') + ' (' + pct(q.it.share, 3) + '%)</option>'; }).join('') + '</select>';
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
      outsideWarn(alts).forEach(function (m) { out.push(m); });
      if (!bad) out.push({ severity: 'ok', msg: 'Names, unique codes, 2 to 5 different targets per axis in every alternative and enough different targets between alternatives: all OK.' });
      return out;
    },
    say: function () {
      var alts = S.alts.map(function (a) { return a.name.trim() + ' (' + a.code.trim() + ')'; });
      return [fill(T.say['4.1'], { list: APP.list(alts) })];
    }
  };

  // v7: warning for targeted stakeholder groups that have no beneficiary profile (not in the 3D system)
  function outsideWarn(alts) {
    var ax = APP.getSubAxes(), seen = Object.create(null), out = [];
    alts.forEach(function (a) { (a.X || []).forEach(function (t) {
      var i = t.target ? E.findItem(ax.X, t.target) : -1;
      if (i >= 0 && ax.X[i].outside && !seen[t.target]) { seen[t.target] = 1; out.push({ severity: 'warn', msg: APP.gdisp(t.target) + ' has no beneficiary profile, so it is not in the 3D socio-ecological system; its profile shares are 0 and it adds nothing to the Box profile share.', fix: 'You may keep it as a target, or choose a stakeholder group that has a beneficiary profile.' }); }
    }); });
    return out;
  }
  // ------------------------------------------------------------- 4.2
  var CRIT = E.CRITERIA4;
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
  // Table 8. Engineered Alternatives: one row per target (merges Table 1 and Table 2 of Task 9)
  var AXTXT = { X: 'Stakeholder group', Y: 'Beneficiary Subclass I', Z: 'Ecosystem Attribute' };
  APP.table8Rows = function () {
    syncRatings();
    var rows = [];
    S.alts.forEach(function (a) {
      AX.forEach(function (A) { a[A].forEach(function (t) {
        if (!t.target) return;
        rows.push([a.name.trim(), a.code.trim(), a.description.trim(), AXTXT[A], A === 'X' ? APP.gdisp(t.target) : t.target, t.nInd ? t.indicator : 'none', t.nInd ? t.source : '', t.rating, t.grade || '-']);
      }); });
    });
    return rows;
  };
  APP.TABLE8_HEAD = ['Alternative', 'Code', 'Description', 'Axis', 'Target', 'Indicator', 'Open data source', 'Effect rating', 'Evidence grade'];
  APP.table8Html = function (noDesc) {
    var head = APP.TABLE8_HEAD, rows = APP.table8Rows(), num = [7];
    if (noDesc) { head = head.filter(function (h, i) { return i !== 2; }); rows = rows.map(function (r) { return r.filter(function (c, i) { return i !== 2; }); }); num = [6]; }
    return '<h4>Table 8. Engineered Alternatives</h4><div class="scrollx">' + APP.table(noDesc ? 'tbl_table8_43' : 'tbl_effective', head, rows, num) + '</div>';
  };
  function effectiveHtml() { return APP.table8Html(); }
  var RATING_ROWS = [['1', 'The target is directly changed by the alternative.'], ['0.67', 'Strong indirect benefit.'], ['0.33', 'Moderate indirect benefit.'], ['0.11', 'Small indirect benefit.']];
  var GRADE_ROWS = [['A', 'Calculated from your own site data.'], ['E', 'Supported by a published study, report or database about a similar intervention.'], ['J', "Your team's reasoned judgment, when no data or study is available."]];
  APP.RATING_ROWS = RATING_ROWS; APP.GRADE_ROWS = GRADE_ROWS;
  APP.steps['4.2'] = {
    show: function (el) {
      ensure(); syncRatings();
      var left = (isTillamook() ? '<p id="example_box_42"><button type="button" id="btn_load_example_42">Use the Tillamook example</button></p>' : '') + csvBlock(2, 'Table 2', T2_HEAD), firstOpen = -1;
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
      el.innerHTML = '<div class="to-left" id="form_32">' + left + '</div><div id="eff_box"></div>';
      if ($('btn_load_example_42')) $('btn_load_example_42').onclick = loadExample42;
      el.querySelectorAll('[data-ik][data-f], [data-ik][data-tg]').forEach(function (e) { e.oninput = onInd; e.onchange = onInd; });
      el.querySelectorAll('select[data-ik]:not([data-f])').forEach(function (sl) {
        sl.onchange = function () { var a = S.alts[+sl.dataset.ik], n = parseInt(sl.value, 10); while (a.inds.length < n) a.inds.push(newInd()); a.inds.length = n; a.open = true; APP.invalidateFrom('4.2'); APP.rerenderShow(); };
      });
      wireCsv(2, T2_HEAD, 'table2_indicators_template.csv', loadTable2);
      APP.updateMatrix = function () { var e2 = $('eff_box'); if (e2) e2.innerHTML = effectiveHtml(); };
      APP.updateMatrix();
    },
    checks: function () {
      ensure(); syncRatings();
      var out = [], bad = 0, ax = APP.getSubAxes(), alts = APP.engineAlts();
      S.alts.forEach(function (a, k) {
        var lb = 'Alternative ' + (a.code.trim() || k + 1) + ': ', seen = Object.create(null);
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
      if (!bad) E.checkAlternatives(alts, ax, r ? r.evals : null).forEach(function (m) {   // only when every indicator is complete (no premature 'dominates' on empty inputs)
        if (['criterion_no_separation', 'dominates'].indexOf(m.id) < 0) return;
        bad++; out.push({ severity: m.severity, msg: m.msg, fix: m.fix });
      });
      if (!r) { bad++; out.push({ severity: 'error', msg: 'The decision matrix cannot be built because targets are missing.', fix: 'Go back to step 4.1 and choose all targets of every alternative.' }); }
      outsideWarn(alts).forEach(function (m) { out.push(m); });
      if (!bad) out.push({ severity: 'ok', msg: 'Every indicator is complete, every criterion separates the alternatives and no alternative dominates all others.' });
      return out;
    },
    say: function () {
      syncRatings();
      var out = [];
      S.alts.forEach(function (a) {
        var n = 0, m = 0, g = { A: 0, E: 0, J: 0 };
        AX.forEach(function (A) { a[A].forEach(function (t) { if (!t.target) return; m++; if (t.nInd) n++; g[t.grade] = (g[t.grade] || 0) + 1; }); });
        out.push(fill(T.say['4.2a'], { a: a.code.trim(), k: a.inds.length, n: n, m: m, u: m - n, ga: g.A, ge: g.E, gj: g.J }));
      });
      return out;
    }
  };

  // ------------------------------------------------------------- 4.3: alternatives in the 3D socio-ecological system (v7)
  function nameOf(A, it) { return A === 'X' ? APP.gdisp(it.name) : it.name; }
  var GREY = '#C4C9CE';
  function light(hex) { return APP.tone(hex, 0); }
  // target positions of an alternative on the category axes
  function targetPos(r, k) {
    var cat = r.catAx, e = r.evals[k], P = APP.project, o = { X: [], Y: [], Z: [], ySubs: [], zSubs: [] };
    e.idx.X.forEach(function (i) { var q = E.findItem(cat.X, r.ax.X[i].name); if (q >= 0) o.X.push(q); });
    e.idx.Y.forEach(function (i) { var n = r.ax.Y[i].name; o.ySubs.push(n); var q = E.findItem(cat.Y, P.benCat[n]); if (q >= 0 && o.Y.indexOf(q) < 0) o.Y.push(q); });
    e.idx.Z.forEach(function (i) { var n = r.ax.Z[i].name; o.zSubs.push(n); var q = E.findItem(cat.Z, P.attrCat[n]); if (q >= 0 && o.Z.indexOf(q) < 0) o.Z.push(q); });
    return o;
  }
  function boxText(r, e) { var R = e.boxRange; return 'x' + (R.X[0] + 1) + '-x' + (R.X[1] + 1) + ' / y' + (R.Y[0] + 1) + '-y' + (R.Y[1] + 1) + ' / z' + (R.Z[0] + 1) + '-z' + (R.Z[1] + 1); }
  APP.boxText = boxText;
  function p3(x) { return pct(x, 3) + '%'; }
  function n3(x) { return Number(x).toFixed(3); }

  function tableHl(id, head, rows, num, hl) {
    var h = '<table id="' + id + '"><thead><tr>' + head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r, i) { h += '<tr' + (hl(r, i) ? ' class="hl"' : '') + '>' + r.map(function (c, j) { return '<td' + (num.indexOf(j) >= 0 ? ' class="num"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; });
    return h + '</tbody></table>';
  }
  function measuresTable(r, sel) {
    var rows = r.evals.map(function (e) { return [e.code, boxText(r, e), p3(e.boxVolume), p3(e.boxProfileShare), n3(e.targetProfileShare)]; });
    var h = tableHl('tbl_alt_measures', ['Code', 'Box (x / y / z)', 'Box volume', 'Box profile share', 'Target profile share'], rows, [2, 3, 4], function (x, i) { return sel !== 'all' && i === +sel; });
    return '<h4>Measures of each alternative in the 3D socio-ecological system</h4>' + h;
  }
  function axisTable(r, sel) {
    if (sel === 'all') {
      return '<h4>Target profile share by axis (subtotals = rated criterion values)</h4>' + APP.table('tbl_alt_axis', ['Code', 'Stakeholder support', 'Beneficiaries participation', 'Environmental impact', 'Total (0-300)'],
        r.evals.map(function (e) { return [e.code, n3(e.sum.X), n3(e.sum.Y), n3(e.sum.Z), n3(e.targetProfileShare)]; }), [1, 2, 3, 4]);
    }
    var e = r.evals[+sel], rows = [], AXN = { X: 'Stakeholder support', Y: 'Beneficiaries participation', Z: 'Environmental impact' };
    AX.forEach(function (A) {
      e.targets[A].forEach(function (t) { rows.push([nameOf(A, { name: t.name }), AXTXT[A], n3(t.value), t.rating + (t.measured ? ' (indicator)' : ' (not measured)'), n3(t.rated)]); });
      rows.push(['Subtotal ' + AXN[A], '', '', '', n3(e.sum[A])]);
    });
    rows.push(['Total (0-300)', '', '', '', n3(e.targetProfileShare)]);
    return '<h4>Target profile share by axis (subtotals = rated criterion values)</h4><div class="scrollx">' + APP.table('tbl_alt_axis', ['Target', 'Axis', 'Profile share before rating', 'Effect rating', 'Target profile share'], rows, [2, 3, 4]) + '</div>';
  }
  function overlapTable(r, sel) {
    var ov = E.allOverlaps(r.evals), h = tableHl('tbl_overlap', ['Pair', 'Box overlap'], ov.map(function (o) { return [o.code, p3(o.boxOverlapVolume)]; }), [1], function (x) { return sel !== 'all' && x[0].split(' & ').indexOf(r.evals[+sel].code) >= 0; });
    return '<h4>Overlaps between alternatives</h4>' + h;
  }
  // rows of the proposing groups of alternative k
  function propRows(e) { return E.profileRows(APP.project, APP.res).rows.filter(function (r) { return e.proposers.indexOf(r.g) >= 0; }); }
  function subTables(r, k) {
    var e = r.evals[k], P = APP.project, cat = r.catAx, rows = propRows(e), tp = targetPos(r, k), whole = e.wholeBoxShare || 1;
    var ben = Object.create(null), att = Object.create(null), pairSeen = Object.create(null), seenB = Object.create(null);
    rows.forEach(function (x) {
      var b = ben[x.b] || (ben[x.b] = { n: x.b, groups: {}, ps: 0 }); b.groups[x.g] = 1; b.ps += x.ps;
      var a = att[x.a] || (att[x.a] = { n: x.a, pairs: {}, ps: 0 }); a.pairs[x.g + '|' + x.b] = 1; a.ps += x.ps;
    });
    tp.ySubs.forEach(function (n) { if (!ben[n]) ben[n] = { n: n, groups: {}, ps: 0, out: true }; });
    tp.zSubs.forEach(function (n) { if (!att[n]) att[n] = { n: n, pairs: {}, ps: 0, out: true }; });
    var OUTNOTE = 'outside the profiles of the proposing stakeholder groups (allowed in Task 9)';
    var bl = Object.keys(ben).map(function (n) { return ben[n]; }).sort(function (a, b) { return b.ps - a.ps || a.n.localeCompare(b.n); });
    var al = Object.keys(att).map(function (n) { return att[n]; }).sort(function (a, b) { return b.ps - a.ps || a.n.localeCompare(b.n); });
    var tb = bl.map(function (b) { var tgt = tp.ySubs.indexOf(b.n) >= 0; return [b.n, 'y' + ((cat.pos.y[b.n] || 0) + 1), Object.keys(b.groups).length, p3(b.ps / whole), (tgt ? 'yes' : '') + (b.out ? ' (' + OUTNOTE + ')' : '')]; });
    var ta = al.map(function (a) { var tgt = tp.zSubs.indexOf(a.n) >= 0; return [a.n, 'z' + ((cat.pos.z[a.n] || 0) + 1), Object.keys(a.pairs).length, p3(a.ps / whole), (tgt ? 'yes' : '') + (a.out ? ' (' + OUTNOTE + ')' : '')]; });
    var full = !!S.ui.showAllAttr, shown = full ? ta : ta.slice(0, 12);
    return '<h4>Beneficiary Subclass I in the whole box</h4><div class="scroll">' + APP.table('tbl_sub_ben', ['Beneficiary Subclass I', 'y#', 'Times', 'Share of the whole box', 'Target'], tb, [2, 3]) + '</div>' +
      '<h4>Ecosystem Attributes in the whole box</h4><div class="scroll">' + APP.table('tbl_sub_attr', ['Ecosystem Attribute', 'z#', 'Times', 'Share of the whole box', 'Target'], shown, [2, 3]) + '</div>' +
      (ta.length > 12 ? '<p><button type="button" id="btn_show_all_attr" class="viewctl">' + (full ? 'Show the top 12 rows' : 'Show all rows') + '</button></p>' : '');
  }
  function fig11(r, sel) {
    var cat = r.catAx, cols = [{ title: 'Alternative', nodes: r.evals.map(function (e, k) { return { id: 'a' + k, label: e.code, tip: e.code + ' ' + e.name, value: 0 }; }) },
      { title: 'Stakeholder Share', nodes: cat.X.map(function (it, k) { return { id: 'x' + k, label: 'x' + (k + 1), tip: full0('X', k, it), value: 0 }; }) },
      { title: 'Beneficiary Share', nodes: cat.Y.map(function (it, k) { return { id: 'y' + k, label: 'y' + (k + 1), tip: full0('Y', k, it), value: 0 }; }) },
      { title: 'Ecosystem Attribute Share', nodes: cat.Z.map(function (it, k) { return { id: 'z' + k, label: 'z' + (k + 1), tip: full0('Z', k, it), value: 0 }; }) }];
    var links = [];
    r.evals.forEach(function (e, k) {
      var tp = targetPos(r, k), rows = propRows(e), c = COLORS[k % 5], dark = sel === 'all' || +sel === k ? c : GREY, lite = sel === 'all' || +sel === k ? light(c) : '#E4E7EA';
      var m1 = Object.create(null), m2 = Object.create(null), m3 = Object.create(null);
      function add(m, key, row, isT) { var o = m[key] || (m[key] = { t: 0, o: 0 }); if (isT) o.t += row.ps; else o.o += row.ps; }
      rows.forEach(function (x) {
        var xp = cat.pos.x[x.g], yp = cat.pos.y[x.b], zp = cat.pos.z[x.a], tb = tp.ySubs.indexOf(x.b) >= 0, ta = tp.zSubs.indexOf(x.a) >= 0;
        add(m1, xp, x, tb); add(m2, xp + ',' + yp, x, tb); add(m3, yp + ',' + zp, x, ta);
      });
      function push(m, sid, tid, nm) { Object.keys(m).forEach(function (key) { var q = key.split(','), v = m[key]; links.push({ s: sid(q), t: tid(q), parts: [{ v: v.t, color: dark, tip: e.code + ' ' + nm(q) + ' · dark (targeted) ' + p3(v.t) }, { v: v.o, color: lite, tip: e.code + ' ' + nm(q) + ' · light (rest of the whole box) ' + p3(v.o) }] }); }); }
      push(m1, function () { return 'a' + k; }, function (q) { return 'x' + q[0]; }, function (q) { return '→ x' + (+q[0] + 1); });
      push(m2, function (q) { return 'x' + q[0]; }, function (q) { return 'y' + q[1]; }, function (q) { return 'x' + (+q[0] + 1) + ' → y' + (+q[1] + 1); });
      push(m3, function (q) { return 'y' + q[0]; }, function (q) { return 'z' + q[1]; }, function (q) { return 'y' + (+q[0] + 1) + ' → z' + (+q[1] + 1); });
    });
    return APP.sankey({ id: 'fig11', title: 'Figure 11. Alternatives Priority Distribution in the Socio-Ecological System', columns: cols, links: links, W: 900, H: 600 });
  }
  APP.fig11Markup = function () { var r = APP.evalAlts(); return fig11(r, 'all'); };   // for the PNG download of the last stage
  function full0(A, k, it) { return APP.axFull(A, k, it) + ' · ' + p3(it.share); }

  // cube of Figure 12: the category axes with x#/y#/z# labels, the light box of every alternative and its dark cells
  function buildAltCube(container, r, onPick, opts) {
    opts = opts || {};
    var cat = r.catAx, W = container.clientWidth || 1000, H = container.clientHeight || 520;
    var renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(W, H); renderer.setClearColor(0xffffff, 1); container.appendChild(renderer.domElement);
    var lr = new THREE.CSS2DRenderer(); lr.setSize(W, H); lr.domElement.style.position = 'absolute'; lr.domElement.style.top = '0'; lr.domElement.style.left = '0'; lr.domElement.style.pointerEvents = 'none'; container.appendChild(lr.domElement);
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 50);
    camera.position.set(2.0, 1.3, 2.6);
    var controls = new THREE.OrbitControls(camera, renderer.domElement); controls.target.set(0.5, 0.42, 0.5); controls.update();
    var ed = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0x000000 })); ed.position.set(0.5, 0.5, 0.5); scene.add(ed);
    var pts = []; function cuts(items) { var c = [0]; items.forEach(function (i) { c.push(i.max); }); return c; }
    cuts(cat.X).forEach(function (c) { pts.push(c, 0, 0, c, 1, 0, c, 0, 0, c, 0, 1); }); cuts(cat.Y).forEach(function (c) { pts.push(0, c, 0, 1, c, 0, 0, c, 0, 0, c, 1); }); cuts(cat.Z).forEach(function (c) { pts.push(0, 0, c, 0, 1, c, 0, 0, c, 1, 0, c); });
    var gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); scene.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0xcccccc })));
    function barMesh(A, min, max, th, off, color) {
      var len = Math.max(max - min, 0.006), mid = (min + max) / 2, g, p;
      if (A === 'X') { g = new THREE.BoxGeometry(len, th, th); p = [mid, off, off]; } else if (A === 'Y') { g = new THREE.BoxGeometry(th, len, th); p = [off, mid, off]; } else { g = new THREE.BoxGeometry(th, th, len); p = [off, off, mid]; }
      var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: color })); m.position.set(p[0], p[1], p[2]); return m;
    }
    var labels = [];
    function addLabel(t, x, y, z, title) { var d = document.createElement('div'); d.className = 'label3d'; d.textContent = t; d.title = title || t; var o = new THREE.CSS2DObject(d); o.position.set(x, y, z); scene.add(o); }
    ['X', 'Y', 'Z'].forEach(function (A) { cat[A].forEach(function (it, k) {
      scene.add(barMesh(A, it.min, it.max, 0.03, -0.03, k % 2 ? 0x006A8E : 0x7FB3C6));
      var mid = (it.min + it.max) / 2, pos = A === 'X' ? [mid, -0.1, -0.1] : (A === 'Y' ? [-0.1, mid, -0.1] : [-0.1, -0.1, mid]), t = APP.axLab(A, k, it);
      labels.push({ A: A, k: k, text: t, pos: pos, len: it.max - it.min, share: it.share, name: APP.axFull(A, k, it) });
      if (it.max - it.min >= 0.03) addLabel(t, pos[0], pos[1], pos[2], APP.axFull(A, k, it));
    }); });
    addLabel('x Stakeholder Share', 0.5, -0.2, 1.12); addLabel('y Beneficiary Share', -0.22, 1.06, -0.05); addLabel('z Ecosystem Attribute Share', 1.12, -0.2, 0.5);
    var dyn = new THREE.Group(); scene.add(dyn);
    var vis = r.evals.map(function () { return true; }), sel = null, picks = [];
    var tps = r.evals.map(function (e, k) { return targetPos(r, k); });
    function draw() {
      while (dyn.children.length) { var c = dyn.children[0]; dyn.remove(c); if (c.geometry) c.geometry.dispose(); }
      picks.length = 0;
      r.evals.forEach(function (e, k) {
        if (!vis[k]) return;
        var b = e.box, col = COLORS[k % 5], on = sel === null || sel === k, tp = tps[k];
        var g = new THREE.BoxGeometry(Math.max(b.X[1] - b.X[0], 0.012), Math.max(b.Y[1] - b.Y[0], 0.012), Math.max(b.Z[1] - b.Z[0], 0.012));
        var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: on ? col : 0xbbbbbb, transparent: true, opacity: on ? 0.16 : 0.05, depthWrite: false }));
        m.renderOrder = 1; m.position.set((b.X[0] + b.X[1]) / 2, (b.Y[0] + b.Y[1]) / 2, (b.Z[0] + b.Z[1]) / 2); m.userData = { alt: k };
        var ol = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: on ? col : 0xbbbbbb, depthTest: false, transparent: true, opacity: on ? 1 : 0.6 })); ol.renderOrder = 20; m.add(ol);
        dyn.add(m); picks.push(m);
        // dark cells: targeted group x category of a targeted subclass x category of a targeted attribute
        tp.X.forEach(function (xi) { tp.Y.forEach(function (yi) { tp.Z.forEach(function (zi) {
          var X = cat.X[xi], Y = cat.Y[yi], Z = cat.Z[zi], cg = new THREE.BoxGeometry(Math.max(X.share, 0.008), Math.max(Y.share, 0.008), Math.max(Z.share, 0.008));
          var cm = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: on ? col : 0xcfcfcf, transparent: !on, opacity: on ? 1 : 0.35 })); cm.position.set((X.min + X.max) / 2, (Y.min + Y.max) / 2, (Z.min + Z.max) / 2);
          cm.add(new THREE.LineSegments(new THREE.EdgesGeometry(cg), new THREE.LineBasicMaterial({ color: on ? 0x212529 : 0xdddddd }))); dyn.add(cm);
        }); }); });
      });
      render();
    }
    function render() { renderer.render(scene, camera); lr.render(scene, camera); }
    controls.addEventListener('change', render);
    var down = null, ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    renderer.domElement.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; });
    renderer.domElement.addEventListener('pointerup', function (e) {
      if (!down || Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]) > 4) return;
      var rc = renderer.domElement.getBoundingClientRect(); mouse.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1); ray.setFromCamera(mouse, camera);
      var h = ray.intersectObjects(picks, false)[0]; if (h && onPick) onPick(h.object.userData.alt);
    });
    var home = camera.position.clone();
    var api = { resetView: function () { camera.position.copy(home); controls.target.set(0.5, 0.42, 0.5); controls.update(); render(); }, camera: camera, size: [W, H], labels: labels,
      project: function (x, y, z) { var v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
      select: function (k) { sel = k; draw(); }, only: function (k) { vis = r.evals.map(function (e, q) { return k === null || q === k; }); sel = null; draw(); },
      dispose: function () { controls.dispose(); renderer.dispose(); container.innerHTML = ''; }, canvas: renderer.domElement, render: render };
    draw();
    return api;
  }
  APP.buildAltCube = buildAltCube;

  // F6: prompt for Task 9.5 (graduate): cooperation or conflict among the targeted stakeholder groups, filled with this run's shared targets and overlaps
  APP.coopLines = function () {
    var r = APP.evalAlts(); if (!r) return null;
    var out = [], AXN = { X: 'groups', Y: 'beneficiary subclasses', Z: 'ecosystem attributes' };
    E.allOverlaps(r.evals).forEach(function (o) {
      var ia = o.code.split(' & '), ka = r.evals.map(function (e) { return e.code; }).indexOf(ia[0]), kb = r.evals.map(function (e) { return e.code; }).indexOf(ia[1]), sh = [];
      AX.forEach(function (A) {
        var names = r.alts[ka][A].filter(function (t) { return r.alts[kb][A].some(function (u) { return u.target === t.target; }); }).map(function (t) { return (A === 'X' ? APP.gdisp(t.target) : t.target); });
        if (names.length) sh.push(AXN[A] + ': ' + names.join(', '));
      });
      out.push(ia[0] + ' and ' + ia[1] + ': ' + (sh.length ? 'shared targets (' + sh.join('; ') + ')' : 'no shared target') + '; box overlap ' + pct(o.boxOverlapVolume, 3) + '% of the system.');
    });
    return out;
  };
  APP.coopHtml = function () { return ''; };
  APP.coopText = function () {
    var L = APP.coopLines(); if (!L) return '';
    return 'DISCUSS IN YOUR REPORT (BEE 520, step 4.3: cooperation or conflict among the targeted stakeholder groups)\n\n' + L.map(function (t) { return '  - ' + t; }).join('\n') + '\n\n  Which targeted stakeholder groups would cooperate, which would compete, and whose interests are left out?';
  };

  function evalLines(r, k) {
    var e = r.evals[k], out = [];
    out.push(fill(T.say['4.3a'], { c: e.code, bv: p3(e.boxVolume), bps: p3(e.boxProfileShare) }));
    out.push(fill(T.say['4.3b'], { tps: n3(e.targetProfileShare), x: n3(e.sum.X), y: n3(e.sum.Y), z: n3(e.sum.Z) }));
    return out;
  }
  APP.steps['4.3'] = {
    show: function (el) {
      var r = APP.evalAlts();
      if (!r) { el.innerHTML = '<p>The alternatives are incomplete. Go back to step 4.1.</p>'; return; }
      if (S.ui.selAlt === undefined || S.ui.selAlt === null || S.ui.selAlt === 'all') S.ui.selAlt = 'all';
      if (S.ui.selAlt !== 'all' && +S.ui.selAlt >= r.evals.length) S.ui.selAlt = 'all';
      var left = '<div class="to-left viewctl" id="form_33"><label for="sel_alt">Alternative shown</label><select id="sel_alt"><option value="all">All</option>' + r.evals.map(function (e, k) { return '<option value="' + k + '"' + (String(S.ui.selAlt) === String(k) ? ' selected' : '') + '>' + esc(e.code) + ': ' + esc(e.name) + '</option>'; }).join('') + '</select>' +
        '<p class="note">The choice drives every table, figure and the reading box of this step.</p></div>';
      el.innerHTML = left + '<div id="m43"></div><div class="chart"><h4>Figure 11. Alternatives Priority Distribution in the Socio-Ecological System</h4><div id="fig11_box"></div></div>' +
        '<h4>Figure 12. Alternatives in 3D Socio-Ecological System</h4><div id="cube3d"></div><div class="legend3d" id="legend3d">' + r.evals.map(function (e, k) { return '<span><span class="sw" style="background:' + COLORS[k % 5] + '"></span>' + esc(e.code) + '</span>'; }).join('') + '<span>light box = Box volume; solid cells = where the targets of the alternative meet</span></div>' +
        '<p><button id="btn_reset_view" type="button" class="viewctl">Reset view</button></p><div id="sub43"></div>';
      function upd() {
        var sel = S.ui.selAlt;
        $('m43').innerHTML = APP.table8Html(true) + measuresTable(r, sel) + axisTable(r, sel) + overlapTable(r, sel);
        $('fig11_box').innerHTML = fig11(r, sel);
        $('sub43').innerHTML = sel === 'all' ? '' : subTables(r, +sel);
        if ($('btn_show_all_attr')) $('btn_show_all_attr').onclick = function () { S.ui.showAllAttr = !S.ui.showAllAttr; upd(); };
        if (APP.cube) APP.cube.select(sel === 'all' ? null : +sel);
        APP.refresh();
      }
      try { APP.cube = buildAltCube($('cube3d'), r, function (k) { S.ui.selAlt = k; $('sel_alt').value = String(k); upd(); }); } catch (e) { $('cube3d').innerHTML = '<p>The 3D view could not start (' + esc(e.message) + ').</p>'; APP.cube = null; }
      $('sel_alt').onchange = function (ev) { S.ui.selAlt = ev.target.value; S.ui.showAllAttr = false; upd(); };
      $('btn_reset_view').onclick = function () { if (APP.cube && APP.cube.resetView) APP.cube.resetView(); };
      upd();
    },
    checks: function () {
      var r = APP.evalAlts();
      if (!r) return [{ severity: 'error', msg: 'The alternatives are incomplete.', fix: 'Go back to steps 4.1 and 4.2 and complete all targets and ratings.' }];
      return [{ severity: 'ok', msg: r.evals.length + (r.evals.length === 1 ? ' alternative is' : ' alternatives are') + ' drawn in the 3D socio-ecological system, each as one box around its targets.' }];
    },
    say: function () {
      var r = APP.evalAlts(); if (!r) return [];
      var sel = S.ui.selAlt === undefined ? 'all' : S.ui.selAlt, out = [];
      if (sel === 'all') r.evals.forEach(function (e, k) { out = out.concat(evalLines(r, k)); }); else out = evalLines(r, +sel);
      out.push(T.say['4.3c']); out.push(T.say['4.3d']);
      return out;
    },
    hideSay: false
  };
})();

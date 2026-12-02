/* UI core: state, helpers, SVG charts, step framework (Show, Check, Confirm, How to read it, What your results say),
   progress bar, gates and re-locking. Classic script. Defines window.APP. */
(function () {
  'use strict';
  var T = window.TEXTS;
  var APP = window.APP = {
    STEPS: ['1.1', '2.1', '2.2', '2.3', '2.4', '2.5', '3', '4.1', '4.2', '4.3', '5.1', '5.2', '5.3', '6.1', '7', '8'],
    steps: {},
    current: '1.1',
    state: {
      info: { course: '', nMembers: 3, members: [], project: '', question: '', spatial: '', temporal: '', functional: '' },
      file: null, seed: 0, done: {}, confirm: {}, ack: {}, checked: {},
      ui: { b1: 'category', b2: 'category', levelY: 'category', levelZ: 'category', cell: null, hidden: {} },
      statements: {}, notes: [], warnNotes: {}
    },
    res: null, project: null, dirty: false
  };
  var S = APP.state;
  var _tf = Number.prototype.toFixed; Number.prototype.toFixed = function (d) { var s = _tf.call(this, d); return /^-0(\.0+)?$/.test(s) ? s.slice(1) : s; };   // never print -0.0000
  APP.trunc = function (x, n) { x = String(x === undefined || x === null ? '' : x); n = n || 60; return x.length > n ? x.slice(0, n - 3) + '...' : x; };
  var NOBRACE = { dir: 1, def: 1, note: 1, head: 1, carry: 1 };   // plain words are not put in braces

  // ------------------------------------------------------------- helpers
  APP.esc = function (s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var esc = APP.esc;
  APP.gdisp = function (name) { var g = (APP.project && APP.project.groups || []).filter(function (x) { return x.name === name; })[0]; return g && g.display ? g.display : name; };
  APP.is520 = function () { return S.info.course === 'BEE 520'; };
  APP.confirmText = function (step) { return (APP.is520() && T.individual && T.individual.confirm[step]) || T.confirm[step]; };
  APP.howtoFor = function (step) { return (APP.is520() && T.individual && T.individual.howto[step]) || T.howto[step]; };
  function wrapLabel(label, n) { if (label.length <= n) return [label]; var i = label.lastIndexOf(' ', n); if (i < 8) i = n; var a = label.slice(0, i), b = label.slice(i).trim(); if (b.length > n) b = b.slice(0, n - 1) + '...'; return [a, b]; }
  APP.wrapLabel = wrapLabel;
  APP.$ = function (id) { return document.getElementById(id); };
  APP.fill = function (tpl, vars) { return tpl.replace(/\{(\w+)\}(%?)/g, function (m, k, p) { return vars[k] === undefined ? m : (NOBRACE[k] ? vars[k] + p : '{' + vars[k] + p + '}'); }); };
  APP.plain = function (t) { return String(t).replace(/\{([^{}]*)\}/g, '$1'); }; // statements without the braces (report notes, CSV)
  APP.pct = function (x, d) { return (x * 100).toFixed(d === undefined ? 3 : d); };   // v7: three decimals unless a count or rank is meant
  APP.num = function (x, d) { return Number(x).toFixed(d === undefined ? 3 : d); };
  APP.list = function (a) { // "a, b and c"
    if (a.length <= 1) return a.join('');
    return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  };
  APP.table = function (id, headers, rows, numCols) {
    numCols = numCols || [];
    var h = '<table id="' + id + '"><thead><tr>' + headers.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) { h += '<tr>' + r.map(function (c, i) { return '<td' + (numCols.indexOf(i) >= 0 ? ' class="num"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; });
    return h + '</tbody></table>';
  };
  // ---- SVG charts (classic script, no library): horizontal bars, horizontal stacked bars and pie charts. Every bar chart has a labelled x-axis
  // with tick labels; the label column is sized to the longest label so that no label is clipped.
  var PAL = ['#006A8E', '#8E46A6', '#4A773C', '#FFB500', '#D73F09', '#9F1414', '#3FA7A3', '#8C6D46', '#6C757D', '#E377C2', '#BCBD22', '#17BECF', '#7B4173', '#AEC7E8', '#FF9896', '#98DF8A', '#C49C94', '#C7C7C7'];
  APP.greys = PAL;
  var PW = 720, PH = 940;   // all plots have the same size (the size of the largest one); text is at least 14 px (10 pt)
  APP.PLOT = { w: PW, h: PH };
  function tw(text, fs) { return String(text).length * fs * 0.6 + 4; }
  function lab(t) { return APP.trunc(t, 36); }
  function niceStep(max, n) {
    if (!(max > 0)) return 1;
    var raw = max / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  }
  // x-axis under a bar area: x0 = left edge, bw = width of the area for the value `top`, returns {svg, top}
  function axis(x0, y, bw, max, label, fs) {
    var st = niceStep(max, 6), top = Math.ceil(max / st - 1e-9) * st, s = '', v, dec = st < 1 ? (st < 0.1 ? 2 : 1) : 0;
    if (!(top > 0)) top = 1;
    s += '<line x1="' + x0 + '" y1="' + y + '" x2="' + (x0 + bw) + '" y2="' + y + '" stroke="#333"/>';
    for (v = 0; v <= top + st * 1e-6; v += st) {
      var x = x0 + v / top * bw;
      s += '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 5) + '" stroke="#333"/><text x="' + x + '" y="' + (y + 18) + '" text-anchor="middle" font-size="' + fs + '">' + (+v.toFixed(dec)) + '</text>';
    }
    s += '<text x="' + (x0 + bw / 2) + '" y="' + (y + 38) + '" text-anchor="middle" font-size="' + (fs + 1) + '">' + esc(label) + '</text>';
    return { svg: s, top: top };
  }
  // simple horizontal bars: items [{label, value, text, fill}]
  APP.barChart = function (id, title, items, opt) {
    opt = opt || {};
    var fs = 14, bh = 20, gap = 5, max = 0, lw = 0, textW = 0;
    items.forEach(function (i) { if (i.value > max) max = i.value; lw = Math.max(lw, tw(lab(i.label), fs)); textW = Math.max(textW, tw(i.text || '', fs + 1)); });
    lw = Math.min(330, lw + 10);
    var bw = Math.max(150, PW - lw - textW - 20), W = Math.max(PW, lw + bw + textW + 20), ax = axis(lw, 8 + items.length * (bh + gap), bw, max, opt.xLabel || 'Measure of relative priority', fs), H = 8 + items.length * (bh + gap) + 48;
    var s = '<svg id="' + id + '" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(title) + '"><g font-family="Arial, Helvetica, sans-serif">';
    items.forEach(function (it, k) {
      var y = 8 + k * (bh + gap), L = it.value / ax.top * bw;
      s += '<text x="' + (lw - 6) + '" y="' + (y + bh / 2 + 4) + '" text-anchor="end" font-size="' + fs + '">' + esc(lab(it.label)) + '</text>';
      s += '<rect x="' + lw + '" y="' + y + '" width="' + Math.max(0, L) + '" height="' + bh + '" fill="' + (it.fill || PAL[0]) + '"><title>' + esc(it.label + ': ' + (it.text || '')) + '</title></rect>';
      s += '<text x="' + (lw + L + 5) + '" y="' + (y + bh / 2 + 4) + '" font-size="' + (fs + 1) + '">' + esc(it.text || '') + '</text>';
    });
    return '<div class="chart"><h4>' + esc(title) + '</h4>' + s + ax.svg + '</g></svg></div>';
  };
  // horizontal stacked bars: rows [{label, segs:[number...]}], keys = segment names (legend below the axis)
  APP.stackedChart = function (id, title, rows, keys, opt) {
    opt = opt || {};
    var fs = 14, bh = 18, gap = 5, max = 0, lw = 0;
    rows.forEach(function (r) { var t = 0; r.segs.forEach(function (v) { t += v; }); r.total = t; if (t > max) max = t; lw = Math.max(lw, tw(lab(r.label), fs)); });
    lw = Math.min(330, lw + 10);
    var bw = Math.max(150, PW - lw - 70), W = Math.max(PW, lw + bw + 70), colW = 0;
    keys.forEach(function (k) { colW = Math.max(colW, tw(lab(k), fs) + 24); });
    var cols = Math.max(1, Math.min(keys.length, Math.floor((W - 20) / colW))), legendRows = Math.ceil(keys.length / cols), ay = 8 + rows.length * (bh + gap);
    var ax = axis(lw, ay, bw, max, opt.xLabel || 'Measure of relative priority', fs), H = ay + 50 + legendRows * 20 + 8;
    var s = '<svg id="' + id + '" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(title) + '"><g font-family="Arial, Helvetica, sans-serif">';
    rows.forEach(function (r, k) {
      var y = 8 + k * (bh + gap), x = lw;
      s += '<text x="' + (lw - 6) + '" y="' + (y + 13) + '" text-anchor="end" font-size="' + fs + '">' + esc(lab(r.label)) + '</text>';
      r.segs.forEach(function (v, j) {
        var L = v / ax.top * bw;
        if (L > 0) s += '<rect x="' + x + '" y="' + y + '" width="' + L + '" height="' + bh + '" fill="' + PAL[j % PAL.length] + '" stroke="#fff" stroke-width="0.5"><title>' + esc(r.label + ' / ' + keys[j] + ': ' + v.toFixed(2)) + '</title></rect>';
        x += L;
      });
      s += '<text x="' + (x + 4) + '" y="' + (y + 13) + '" font-size="' + fs + '">' + r.total.toFixed(3) + '</text>';
    });
    var ly = ay + 50;
    keys.forEach(function (k, j) {
      var lx = 10 + (j % cols) * colW, yy = ly + Math.floor(j / cols) * 20;
      s += '<rect x="' + lx + '" y="' + yy + '" width="12" height="12" fill="' + PAL[j % PAL.length] + '" stroke="#000" stroke-width="0.5"/><text x="' + (lx + 17) + '" y="' + (yy + 11) + '" font-size="' + fs + '">' + esc(lab(k)) + '</text>';
    });
    return '<div class="chart"><h4>' + esc(title) + '</h4>' + s + ax.svg + '</g></svg></div>';
  };
  // pie chart: items [{label, value}] (largest first); the legend below the pie lists every slice as "Label (12.3%)"
  APP.pieChart = function (id, title, items, opt) {
    var fs = 14, r = 170, its = items.filter(function (i) { return i.value > 0; }), tot = 0, lw = 0;
    its.forEach(function (i) { tot += i.value; });
    its.forEach(function (i) { i.pc = tot > 0 ? i.value / tot * 100 : 0; i.txt = i.label + ' (' + (+i.pc.toFixed(1)) + '%)'; lw = Math.max(lw, tw(lab(i.txt), fs)); });
    var cols0 = Math.max(1, Math.min(its.length, Math.floor((PW - 20) / (lw + 26)))), W = PW, H = r + 20 + 30 + Math.ceil(its.length / cols0) * 22 + 20, cx = W / 2, cy = r + 20, ang = -Math.PI / 2, s = '<svg id="' + id + '" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(title) + '"><g font-family="Arial, Helvetica, sans-serif">';
    its.forEach(function (it, j) {
      var a1 = ang, a2 = ang + (tot > 0 ? it.value / tot : 0) * 2 * Math.PI, col = PAL[j % PAL.length];
      ang = a2;
      if (its.length === 1) s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + col + '"><title>' + esc(it.txt) + '</title></circle>';
      else {
        var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1), x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
        s += '<path d="M' + cx + ' ' + cy + ' L' + x1 + ' ' + y1 + ' A' + r + ' ' + r + ' 0 ' + (a2 - a1 > Math.PI ? 1 : 0) + ' 1 ' + x2 + ' ' + y2 + ' Z" fill="' + col + '" stroke="#fff" stroke-width="1"><title>' + esc(it.txt) + '</title></path>';
      }
    });
    var colW = lw + 26, cols = Math.max(1, Math.min(its.length, Math.floor((W - 20) / colW))), ly = cy + r + 30;
    its.forEach(function (it, j) {
      var lx = 10 + (j % cols) * colW, yy = ly + Math.floor(j / cols) * 22;
      s += '<rect x="' + lx + '" y="' + yy + '" width="14" height="14" fill="' + PAL[j % PAL.length] + '" stroke="#000" stroke-width="0.5"/><text x="' + (lx + 20) + '" y="' + (yy + 12) + '" font-size="' + fs + '">' + esc(lab(it.txt)) + '</text>';
    });
    return '<div class="chart"><h4>' + esc(title) + '</h4>' + s + '</g></svg></div>';
  };
  APP.setStatements = function (step, arr) { S.statements[step] = arr; };

  // ------------------------------------------------------------- gating and invalidation
  APP.idx = function (step) { return APP.STEPS.indexOf(step); };
  APP.invalidateFrom = function (step) {
    for (var i = APP.idx(step); i < APP.STEPS.length; i++) { var id = APP.STEPS[i]; S.done[id] = false; S.confirm[id] = null; S.ack[id] = false; S.checked[id] = false; delete S.statements[id]; }
    APP.renderNav();
  };
  APP.allowed = function (step) {
    for (var i = 0; i < APP.idx(step); i++) if (!S.done[APP.STEPS[i]]) return false;
    return true;
  };
  function clipUiTxt(t, max) { t = String(t == null ? '' : t); t = t.replace(/\S{81,}/g, function (m) { return m.slice(0, 77) + '\u2026'; }); return t.length > max ? t.slice(0, max - 1) + '\u2026' : t; }
  function clipUi(c) { c.msg = clipUiTxt(c.msg, 600); c.fix = clipUiTxt(c.fix, 600); if (Array.isArray(c.items)) c.items = c.items.map(function (x) { return typeof x === 'string' ? clipUiTxt(x, 160) : x; }); return c; }
  APP.stepChecks = function (step) {
    var m = APP.steps[step];
    try { return (m.checks() || []).map(function (c) { return clipUi(c); }); } catch (e) { return [{ severity: 'error', msg: 'Internal error while checking: ' + e.message, fix: 'Reload the page.' }]; }
  };

  // ------------------------------------------------------------- screen framework (three columns)
  // LEFT = inputs (blocks marked class "to-left" by the step are moved here) and the confirmation,
  // CENTRE = checks (errors first) and results, RIGHT = how to read it, tips, learning statements.
  // Elements with class "viewctl" are display controls (toggles, pickers): they stay usable when a step is locked.
  function part(id, title, inner) { return '<section class="part" id="' + id + '"><h3>' + title + '</h3>' + inner + '</section>'; }
  function stageOfStep(s) { return parseInt(s, 10); }
  APP.isLocked = function (step) { return !!S.done[step || APP.current]; };
  APP.go = function (step) {
    if (!APP.allowed(step)) return;
    if (APP.cube && APP.cube.dispose) { APP.cube.dispose(); APP.cube = null; }
    APP.current = step;
    var m = APP.steps[step], el = APP.$('screen');
    var how = APP.howtoFor(step) || { text: [] };
    var tips = (APP.coopHtml ? APP.coopHtml(step) : '') + (APP.feedbackHtml ? APP.feedbackHtml(step) : '');
    var task = step === '1.1' ? '' : ' <span class="note">(' + esc(String(T.stepTasks[step]).replace(/\s*\(([^()]*)\)/g, ', $1')) + ')</span>';
    el.innerHTML = '<h2 id="step_title">' + (step.indexOf('.') < 0 ? 'Stage ' + step : 'Step ' + step) + ': ' + esc(T.stepNames[step]) + task + '</h2>' +
      '<div class="cols">' +
      '<aside class="col" id="col_left">' + part('sec_inputs', 'Inputs', '<p class="note" id="lock_line">' + esc(T.lockLine) + '</p><div id="inputs_body"></div>') + '</aside>' +
      '<div class="col" id="col_centre">' + part('sec_show', 'Results', '<div id="show_body"></div>') + part('sec_dl', 'Downloads', '<div id="dl_body"></div>') + part('sec_confirm', 'Confirm', '<div id="lock_note"></div><div id="confirm_body"></div>') + part('sec_check', 'Check', '<div id="check_body"></div>') + '</div>' +
      '<aside class="col" id="col_right">' + part('sec_how', 'How to read your results', '<div class="subbox" id="box_defs"><h4>DEFINITIONS</h4>' + how.text.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + (how.table ? APP.table('tbl_howto', how.table.head, how.table.rows) : '') + (how.html || '') + (how.htmlFn ? how.htmlFn() : '') + ((T.nescsSteps && T.nescsSteps[step]) ? '<p class="nescs" id="nescs_note">' + esc(T.nescsNote) + '</p>' : '') + '</div><div class="subbox" id="box_eval"><h4>EVALUATION</h4><div id="say_body" class="say"></div></div>') + tips + '</aside></div>';
    m.show(APP.$('show_body'));
    if (step === '8') { APP.$('sec_confirm').hidden = true; APP.$('sec_how').hidden = true; }
    APP.place();
    APP.refresh();
    APP.renderNav();
    window.scrollTo(0, 0);
  };
  // move the input blocks of the step into the left column
  APP.place = function () {
    var L = APP.$('inputs_body'), root = APP.$('screen');
    if (!L) return;
    var blocks = Array.prototype.slice.call(root.querySelectorAll('#show_body .to-left'));
    blocks.forEach(function (b) { L.appendChild(b); });
    var secIn = APP.$('sec_inputs'); if (secIn) secIn.hidden = !blocks.length && !L.children.length;
    var colsEl = root.querySelector('.cols'); if (colsEl) colsEl.className = 'cols' + (secIn && secIn.hidden ? ' noleft' : '');
    if (APP.$('dl_body')) APP.$('dl_body').innerHTML = '';
    if (APP.addDownloads) APP.addDownloads(APP.current);
    var secDl = APP.$('sec_dl'); if (secDl) secDl.hidden = !APP.$('dl_body').children.length;
  };
  APP.rerenderShow = function () {
    var m = APP.steps[APP.current];
    if (APP.cube && APP.cube.dispose) { APP.cube.dispose(); APP.cube = null; }
    var L = APP.$('inputs_body'); if (L) L.innerHTML = '';
    m.show(APP.$('show_body')); APP.place(); APP.refresh();
  };

  // read-only state of a confirmed step
  APP.applyLock = function () {
    var step = APP.current, locked = APP.isLocked(step), box = APP.$('lock_note');
    if (box) {
      box.innerHTML = locked ? '<div class="lockbox" id="lockbox"><b>Confirmed: this step is read-only.</b><br><button id="btn_edit" class="viewctl" type="button">Edit this step</button></div>' : '';
      if (locked) APP.$('btn_edit').onclick = function () { APP.askEdit(step); };
    }
    var root = APP.$('screen');
    root.querySelectorAll('input, select, textarea, button').forEach(function (e) {
      if (e.id === 'btn_edit' || (e.closest && e.closest('.viewctl'))) return;
      if (locked) { if (!e.disabled) { e.disabled = true; e.setAttribute('data-locked', '1'); } }
      else if (e.getAttribute('data-locked')) { e.disabled = false; e.removeAttribute('data-locked'); }
    });
  };
  // names the confirmed steps that a change at `step` resets (the step itself is included when inclusive is true)
  APP.resetNames = function (step, inclusive) {
    var later = APP.STEPS.filter(function (s) { return (APP.idx(s) > APP.idx(step) || (inclusive && s === step)) && S.done[s]; });
    if (!later.length) return '';
    return later.length === 1 ? 'Step ' + later[0] : 'Steps ' + later[0] + ' to ' + later[later.length - 1];
  };
  APP.editMessage = function (step) {
    var later = APP.STEPS.filter(function (s) { return APP.idx(s) > APP.idx(step) && S.done[s]; });
    if (!later.length) return 'Step ' + step + ' reopens for editing. No later step is confirmed yet, so nothing else is reset. Continue?';
    var names = APP.resetNames(step, false);
    return 'Step ' + step + ' reopens for editing and ' + names + (later.length === 1 ? ' resets' : ' reset') + ' (your entries there are kept but must be confirmed again). Continue?';
  };
  APP.askConfirm = function (msg, onOk) {
    var d = APP.$('edit_dialog');
    APP.$('edit_msg').textContent = msg;
    d.hidden = false;
    APP.$('edit_cancel').onclick = function () { d.hidden = true; };
    APP.$('edit_ok').onclick = function () { d.hidden = true; onOk(); };
    APP.$('edit_ok').focus();
  };
  APP.askEdit = function (step) {
    APP.askConfirm(APP.editMessage(step), function () { APP.invalidateFrom(step); APP.dirty = true; if (APP.cube && APP.cube.dispose) { APP.cube.dispose(); APP.cube = null; } APP.go(step); });
  };

  // check panel: nothing is shown before the student ticks the confirmation; when the box is ticked the checks run:
  // errors untick the box and are listed (errors first), warnings need an acknowledgement, all OK shows the passed line.
  APP.refresh = function () {
    var step = APP.current, m = APP.steps[step];
    if (!m) return;
    var checks = APP.stepChecks(step), id = step.replace('.', '_');
    var errs = checks.filter(function (c) { return c.severity === 'error'; }).length;
    var warns = checks.filter(function (c) { return c.severity === 'warn'; }).length;
    S.checked = S.checked || {};
    var ticked = !!(S.confirm[step] && S.confirm[step][0]);
    if (ticked && errs && !S.done[step]) { S.confirm[step][0] = false; ticked = false; S.checked[step] = true; }   // S.checked = a tick failed: the problems stay visible until the inputs change
    if (ticked && !errs) S.checked[step] = false;
    var shown = !!(ticked || S.checked[step] || S.done[step] || step === '8');
    var tags = { ok: 'OK', warn: 'WARNING', error: 'FAILED', info: 'INFO' };
    function li(c, i) { return '<li class="' + c.severity + '" id="check_' + id + '_' + i + '"><span class="tag">' + tags[c.severity] + '</span>' + esc(c.msg) + (c.fix && c.severity !== 'ok' ? '<span class="fix">How to fix: ' + esc(c.fix) + '</span>' : '') + '</li>'; }
    function group(sev, head) {
      var rows = checks.map(function (c, i) { return c.severity === sev ? li(c, i) : ''; }).join('');
      return rows ? '<div id="check_box_' + sev + '">' + (head ? '<p class="note"><b>' + head + '</b></p>' : '') + '<ul class="checks">' + rows + '</ul></div>' : '';
    }
    var nsub = checks.filter(function (c) { return c.id === 'attr_profile_missing' && c.severity === 'error'; }).length;
    var nok = checks.filter(function (c) { return c.severity === 'ok'; }).length;
    var okRows = checks.map(function (c, i) { return c.severity === 'ok' ? li(c, i) : ''; }).join('');
    var okLine = okRows ? '<details class="okline" id="check_box_ok"><summary>' + (errs || warns ? nok + ' check(s) passed' : (nok === 1 ? 'All checks passed (1 check)' : 'All ' + nok + ' checks passed')) + '</summary><ul class="checks">' + okRows + '</ul></details>' : '';
    S.seen = S.seen || []; S.cur = S.cur || {}; S.cur[step] = checks.filter(function (c) { return c.severity === 'error' || c.severity === 'warn'; }).map(function (c) { return c.msg; });
    if (shown) {
      var skipForm = /^(Choose the course|Project name:|Decision question:|Spatial boundary|Temporal boundary|Functional boundary|Every team member|Two members|No FST project file|Member \d+ name)/;
      checks.forEach(function (c) { var keep = c.severity === 'warn' || step.indexOf('2.') === 0 || (step === '1.1' && !skipForm.test(c.msg)) || /inconsistent|not below 0\.10|Neither/.test(c.msg); if (keep && (c.severity === 'error' || c.severity === 'warn') && !S.seen.some(function (x) { return x.step === step && x.msg === c.msg; })) S.seen.push({ step: step, sev: c.severity, msg: c.msg, fix: c.fix || '', status: 'open' }); });
      APP.$('check_body').innerHTML = '<div id="check_list">' + group('error', 'Problems to fix (' + (nsub ? (errs - nsub > 0 ? (errs - nsub) + ' summary + ' : '') + nsub + ' beneficiar' + (nsub === 1 ? 'y' : 'ies') : errs) + '): the step is blocked until they are fixed.') + group('warn', 'Warnings') + (step === '1.1' ? '' : group('info', '')) + okLine + '</div><p class="note" id="check_summary">' + errs + ' failed, ' + warns + ' warning(s).</p>';
    } else {
      APP.$('check_body').innerHTML = '<p class="note" id="check_pending">' + esc(T.checkPending) + '</p>';
    }
    if (APP.$('sec_check')) APP.$('sec_check').className = 'part' + (shown && errs ? ' haserr' : '');
    // confirm
    var conf = [APP.confirmText(step)];
    var box = '';
    conf.forEach(function (t, i) {
      var on = S.confirm[step] && S.confirm[step][i];
      box += '<label><input type="checkbox" id="confirm_' + id + '_' + (i + 1) + '"' + (on ? ' checked' : '') + '> ' + esc(t) + '</label>';
    });
    var showAck = warns && shown && ticked;
    if (showAck) box += '<label><input type="checkbox" id="confirm_' + id + '_warn"' + (S.ack[step] ? ' checked' : '') + '> ' + esc(T.confirmWarnings) + '</label>';
    if (showAck && step !== '2.3' && step !== '2.4') box += '<label for="warn_note_' + id + '">Optional: explain the warning in your own words (it goes into the report notes).</label><textarea id="warn_note_' + id + '" class="wide" maxlength="600">' + esc(S.warnNotes[step] || '') + '</textarea>';
    APP.$('confirm_body').innerHTML = box;
    if (showAck && APP.$('warn_note_' + id)) APP.$('warn_note_' + id).oninput = function (e) { S.warnNotes[step] = e.target.value; };
    conf.forEach(function (t, i) {
      APP.$('confirm_' + id + '_' + (i + 1)).onchange = function (e) { S.confirm[step] = S.confirm[step] || []; S.confirm[step][i] = e.target.checked; APP.refresh(); };
    });
    if (showAck) APP.$('confirm_' + id + '_warn').onchange = function (e) { S.ack[step] = e.target.checked; APP.updateGate(); };
    // statements
    var say = [];
    if (!errs || m.sayAlways) { try { say = m.say ? (m.say() || []) : []; } catch (e) { say = ['(could not build the statements: ' + e.message + ')']; } }
    S.statements[step] = say;
    APP.$('say_body').innerHTML = m.hideSay ? '' : say.map(function (t, i) { return '<p id="say_' + id + '_' + (i + 1) + '">' + esc(APP.plain(t)) + '</p>'; }).join('');
    APP.updateGate();
    APP.applyLock();
    if (APP.updateDownloads) APP.updateDownloads();
  };
  APP.updateGate = function () {
    var step = APP.current, checks = APP.stepChecks(step);
    var errs = checks.filter(function (c) { return c.severity === 'error'; }).length, warns = checks.filter(function (c) { return c.severity === 'warn'; }).length;
    var ticked = S.confirm[step] && S.confirm[step][0];
    var locked = !!S.done[step], last = step === '7';
    var ok = !errs && (ticked || step === '8') && (!warns || S.ack[step]);
    var b = APP.$('btn_continue');
    b.disabled = step === '8' ? true : (locked ? last : !ok);
    b.textContent = last ? 'Finish' : 'Next';
    APP.$('btn_back').disabled = APP.idx(step) === 0;
    APP.$('gate_msg').textContent = locked ? 'Confirmed (read-only). Use Edit in the left column to change it.' : (ok ? 'Ready: press Next.' : (S.checked[step] && errs ? 'Blocked: fix the failed check(s) first.' : (ticked && warns ? 'Tick the warning box to continue.' : 'Tick the confirmation box to continue.')));
  };
  APP.continueStep = function () {
    var step = APP.current, i = APP.idx(step);
    // do not trust the disabled attribute: re-run the checks and refuse to advance on any error
    if (!S.done[step] && step !== '8' && APP.stepChecks(step).some(function (c) { return c.severity === 'error'; })) { APP.updateGate(); return; }
    if (!S.done[step]) {
      (S.seen || []).forEach(function (x) { if (x.step === step) x.status = (S.cur[step] || []).indexOf(x.msg) < 0 ? 'fixed before confirming' : (x.sev === 'warn' ? 'warning acknowledged at confirmation' : 'open'); });
      S.done[step] = true;
      var t = APP.confirmText(step);
      S.notes = S.notes.filter(function (n) { return n.step !== step; });
      S.notes.push({ step: step, kind: 'confirmation', text: t });
      (S.statements[step] || []).forEach(function (s) { S.notes.push({ step: step, kind: 'statement', text: APP.plain(s) }); });
    }
    if (i + 1 < APP.STEPS.length) APP.go(APP.STEPS[i + 1]);
    else { APP.renderNav(); APP.applyLock(); APP.$('gate_msg').textContent = 'All stages are complete. Remember to keep your downloads: this page keeps nothing.'; }
  };

  // ------------------------------------------------------------- stage strip (clickable only for confirmed steps)
  APP.renderNav = function () {
    var cur = APP.current, p = '';
    T.stages.forEach(function (st) {
      var steps = APP.STEPS.filter(function (s) { return stageOfStep(s) === st.id; });
      var cls = 'stage';
      if (!steps.length) cls += ' later';
      else if (stageOfStep(cur) === st.id) cls += ' current';
      else if (steps.every(function (s) { return S.done[s]; })) cls += ' done';
      p += '<div class="' + cls + '" id="stage_' + st.id + '"><span class="sname">' + st.id + '. ' + esc(st.name) + '</span><span class="ssteps">' +
        steps.map(function (s) { return '<button id="nav_' + s.replace('.', '_') + '" type="button" class="' + (s === cur ? 'current ' : '') + (S.done[s] ? 'done' : '') + '"' + (S.done[s] || s === cur ? '' : ' disabled') + ' title="' + esc(T.stepNames[s] || '') + (S.done[s] ? ' (confirmed)' : '') + '">' + s + '</button>'; }).join('') + '</span></div>';
    });
    APP.$('progress').innerHTML = p;
    APP.STEPS.forEach(function (s) { var b = APP.$('nav_' + s.replace('.', '_')); if (b) b.onclick = function () { APP.go(s); }; });
  };

  // ------------------------------------------------------------- character counters on every limited text field
  APP.counters = function () {
    var root = APP.$('screen');
    if (!root) return;
    function upd(e, c, max) { var n = e.value.length; c.textContent = n + ' / ' + max + ' characters'; c.className = 'counter' + (n >= max ? ' full' : ''); }
    root.querySelectorAll('input[type=text][maxlength], textarea[maxlength]').forEach(function (e) {
      if (!e.id || (e.closest && e.closest('.tcard'))) return;
      var cid = 'cnt_' + e.id, c = document.getElementById(cid), max = parseInt(e.getAttribute('maxlength'), 10);
      if (!c) { c = document.createElement('span'); c.className = 'counter'; c.id = cid; e.insertAdjacentElement('afterend', c); e.addEventListener('input', function () { upd(e, c, max); }); }
      upd(e, c, max);
    });
  };
  var cTimer = 0;
  new MutationObserver(function () { if (cTimer) return; cTimer = setTimeout(function () { cTimer = 0; APP.counters(); }, 20); }).observe(document.getElementById('screen'), { childList: true, subtree: true });

  window.addEventListener('beforeunload', function (e) {
    if (APP.dirty) { e.preventDefault(); e.returnValue = ''; return ''; }
  });
  APP.$('btn_back').onclick = function () { var i = APP.idx(APP.current); if (i > 0) APP.go(APP.STEPS[i - 1]); };
  APP.$('btn_continue').onclick = function () { APP.continueStep(); };
})();

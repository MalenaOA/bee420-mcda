/* Step 3: 3D socio-ecological system (v7). Five multi-select lists choose profile rows; Table 7 (profile tree), Figure 9 (Sankey), Figure 10 (3D cube),
   cell inspector and axis tables show the selection. Terms follow NESCS Plus (Beneficiary Class, Beneficiary Subclass I, Ecological End-Product, Ecosystem Attribute). */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, T = window.TEXTS, E = window.ENGINE, esc = APP.esc, $ = APP.$, fill = APP.fill, pct = APP.pct;
  function p3(x) { return pct(x, 3) + '%'; }
  APP.p3 = p3;

  // category axes (Step 3 and Figure 12) and subclass axes (targets of the alternatives); cached in the engine / per analysis
  var cache = { res: null, sub: null };
  function ensureCache() { if (cache.res !== APP.res) cache = { res: APP.res, sub: null }; }
  APP.getAxes = function () { ensureCache(); var ax = E.catAxes(APP.project, APP.res); APP.axes = ax; return ax; };
  APP.getSubAxes = function () { ensureCache(); if (!cache.sub) {
    cache.sub = E.axes(APP.project, APP.res, { y: 'sub', z: 'sub' });
    // stakeholder groups without a beneficiary profile are not on the x axis; they stay valid targets with Stakeholder Share 0 (v7 warning)
    (cache.sub.groupsOut || []).forEach(function (n) {
      var gi = -1; APP.project.groups.forEach(function (g, i) { if (g.name === n) gi = i; });
      if (gi >= 0) cache.sub.X.push({ name: n, index: gi, level: 'group', value: 0, share: 0, min: 1, max: 1, rank: 0, tier: 0, members: [n], outside: true });
    });
  } return cache.sub; };
  APP.MAXG = 99;
  var AXL = { X: 'x', Y: 'y', Z: 'z' };
  function lab(A, k, it) { return AXL[A] + (k + 1); }
  function full(A, k, it) { return AXL[A] + (k + 1) + ' ' + (A === 'X' ? APP.gdisp(it.name) : it.name); }
  APP.axLab = lab; APP.axFull = full;

  // ------------------------------------------------------------- 3D cube (Figure 10)
  // opts: cells [{x,y,z}] orange boxes; slabs when exactly one x, y and z are chosen; plain = no selection
  function buildCube(container, ax, onPick, opts) {
    opts = opts || {};
    var W = container.clientWidth || 1000, H = container.clientHeight || 520;
    var renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(W, H); renderer.setClearColor(0xffffff, 1);
    container.appendChild(renderer.domElement);
    var lr = new THREE.CSS2DRenderer();
    lr.setSize(W, H); lr.domElement.style.position = 'absolute'; lr.domElement.style.top = '0'; lr.domElement.style.left = '0'; lr.domElement.style.pointerEvents = 'none';
    container.appendChild(lr.domElement);
    var tip = document.createElement('div'); tip.className = 'tip3d'; container.appendChild(tip);
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 50);
    camera.position.set(2.0, 1.3, 2.6);
    var controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.set(0.5, 0.42, 0.5); controls.update();
    var edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0x000000 }));
    edges.position.set(0.5, 0.5, 0.5); scene.add(edges);
    var pts = [];
    function cuts(items) { var c = [0]; items.forEach(function (i) { c.push(i.max); }); return c; }
    cuts(ax.X).forEach(function (c) { pts.push(c, 0, 0, c, 1, 0); pts.push(c, 0, 0, c, 0, 1); });
    cuts(ax.Y).forEach(function (c) { pts.push(0, c, 0, 1, c, 0); pts.push(0, c, 0, 0, c, 1); });
    cuts(ax.Z).forEach(function (c) { pts.push(0, 0, c, 0, 1, c); pts.push(0, 0, c, 1, 0, c); });
    var gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    scene.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0xbbbbbb })));
    var picks = [], dyn = new THREE.Group(); scene.add(dyn);
    var labels = [];
    function addLabel(txt, x, y, z, title) { var d = document.createElement('div'); d.className = 'label3d'; d.textContent = txt; d.title = title || txt; var o = new THREE.CSS2DObject(d); o.position.set(x, y, z); scene.add(o); }
    var MINLEN = 0.03;
    ['X', 'Y', 'Z'].forEach(function (A) {
      ax[A].forEach(function (it, k) {
        var mid = (it.min + it.max) / 2, pos = A === 'X' ? [mid, -0.1, -0.1] : (A === 'Y' ? [-0.1, mid, -0.1] : [-0.1, -0.1, mid]);
        labels.push({ A: A, k: k, text: lab(A, k, it), pos: pos, len: it.max - it.min, share: it.share, name: full(A, k, it) });
        if (it.max - it.min >= MINLEN) addLabel(lab(A, k, it), pos[0], pos[1], pos[2], full(A, k, it));
      });
    });
    addLabel('x Stakeholder Share', 0.5, -0.2, 1.12, 'Stakeholder Share'); addLabel('y Beneficiary Share', -0.22, 1.06, -0.05, 'Beneficiary Share'); addLabel('z Ecosystem Attribute Share', 1.12, -0.2, 0.5, 'Ecosystem Attribute Share');
    var cells = [], onX = {}, onY = {}, onZ = {}, slabs = false;
    function bar(axis, it, k, on) {
      var len = it.max - it.min, mid = (it.min + it.max) / 2, t = 0.04, geo, pos;
      if (axis === 'X') { geo = new THREE.BoxGeometry(len, t, t); pos = [mid, -0.03, -0.03]; }
      else if (axis === 'Y') { geo = new THREE.BoxGeometry(t, len, t); pos = [-0.03, mid, -0.03]; }
      else { geo = new THREE.BoxGeometry(t, t, len); pos = [-0.03, -0.03, mid]; }
      var m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: on && !opts.plain ? 0x9F1414 : (k % 2 ? 0x006A8E : 0x7FB3C6) }));
      m.position.set(pos[0], pos[1], pos[2]); m.userData = { axis: axis, idx: k };
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x333333 })));
      dyn.add(m); picks.push(m);
    }
    function box(ex, ey, ez, px, py, pz, opacity, color) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(ex, ey, ez), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: opacity, depthWrite: false }));
      m.position.set(px, py, pz); dyn.add(m); return m;
    }
    function draw() {
      while (dyn.children.length) { var c = dyn.children[0]; dyn.remove(c); if (c.geometry) c.geometry.dispose(); }
      picks.length = 0;
      ax.X.forEach(function (it, k) { bar('X', it, k, onX[k]); });
      ax.Y.forEach(function (it, k) { bar('Y', it, k, onY[k]); });
      ax.Z.forEach(function (it, k) { bar('Z', it, k, onZ[k]); });
      if (opts.plain || !cells.length) { box(1, 1, 1, 0.5, 0.5, 0.5, 0.07, 0x006A8E); render(); return; }
      if (slabs) {
        var c0 = cells[0], X = ax.X[c0.x], Y = ax.Y[c0.y], Z = ax.Z[c0.z];
        box(X.share, 1, 1, (X.min + X.max) / 2, 0.5, 0.5, 0.12, 0x006A8E); box(1, Y.share, 1, 0.5, (Y.min + Y.max) / 2, 0.5, 0.12, 0x8E46A6); box(1, 1, Z.share, 0.5, 0.5, (Z.min + Z.max) / 2, 0.12, 0x4A773C);
      }
      cells.forEach(function (cc) {
        var X = ax.X[cc.x], Y = ax.Y[cc.y], Z = ax.Z[cc.z];
        var cell = box(Math.max(X.share, 0.004), Math.max(Y.share, 0.004), Math.max(Z.share, 0.004), (X.min + X.max) / 2, (Y.min + Y.max) / 2, (Z.min + Z.max) / 2, 0.9, 0xD73F09);
        cell.add(new THREE.LineSegments(new THREE.EdgesGeometry(cell.geometry), new THREE.LineBasicMaterial({ color: 0x212529 })));
      });
      render();
    }
    function render() { renderer.render(scene, camera); lr.render(scene, camera); }
    controls.addEventListener('change', render);
    var down = null, ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    function hit(e) {
      var r = renderer.domElement.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      return ray.intersectObjects(picks, false)[0];
    }
    function itemText(u) { var it = ax[u.axis][u.idx]; return full(u.axis, u.idx, it) + ' (' + p3(it.share) + ', ' + p3(it.min) + ' to ' + p3(it.max) + ' of the axis)'; }
    renderer.domElement.addEventListener('pointermove', function (e) {
      var h = hit(e);
      if (h) { var r = container.getBoundingClientRect(); tip.style.display = 'block'; tip.style.left = (e.clientX - r.left + 12) + 'px'; tip.style.top = (e.clientY - r.top + 12) + 'px'; tip.textContent = itemText(h.object.userData); }
      else tip.style.display = 'none';
    });
    renderer.domElement.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; });
    renderer.domElement.addEventListener('pointerup', function (e) {
      if (!down || Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]) > 4) return;
      var h = hit(e);
      if (h && onPick) onPick(h.object.userData.axis, h.object.userData.idx);
    });
    var home = camera.position.clone();
    var api = { resetView: function () { camera.position.copy(home); controls.target.set(0.5, 0.42, 0.5); controls.update(); render(); }, camera: camera, size: [W, H], labels: labels,
      project: function (x, y, z) { var v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
      selectCells: function (cs) { cells = cs || []; onX = {}; onY = {}; onZ = {}; cells.forEach(function (c) { onX[c.x] = 1; onY[c.y] = 1; onZ[c.z] = 1; }); slabs = Object.keys(onX).length === 1 && Object.keys(onY).length === 1 && Object.keys(onZ).length === 1; draw(); },
      dispose: function () { controls.dispose(); renderer.dispose(); container.innerHTML = ''; }, canvas: renderer.domElement, render: render };
    api.selectCells(opts.cells || []);
    return api;
  }
  APP.buildCube = buildCube;

  // ------------------------------------------------------------- selection state
  function selState() {
    var ax = APP.getAxes();
    if (S.ui.selRes !== APP.res || !S.ui.sel) { S.ui.selRes = APP.res; S.ui.sel = { groups: ax.X.length ? [ax.X[0].name] : [], bcats: [], bsubs: [], ecats: [], eattrs: [] }; }
    return S.ui.sel;
  }
  function subOptions(kind, cats) { // kind 'Y' or 'Z'; cats = chosen category names (empty = all)
    var sub = APP.getSubAxes()[kind];
    return sub.filter(function (it) { return !cats.length || cats.indexOf(it.category) >= 0; }).map(function (it) { return { v: it.name, t: it.name }; });
  }
  function catOptions(kind) { return APP.getAxes()[kind].map(function (it, k) { return { v: it.name, t: full(kind, k, it) }; }); }
  function groupOptions() { return APP.getAxes().X.map(function (it, k) { return { v: it.name, t: full('X', k, it) }; }); }

  // ------------------------------------------------------------- Table 7
  function tbl7Rows(tree, expand, out, path) {
    tree.forEach(function (n) {
      var id = path + '/' + n.key, open = expand[id] === true, has = n.children.length > 0;
      out.push({ n: n, id: id, open: open, has: has });
      if (has && open) tbl7Rows(n.children, expand, out, id);
    });
    return out;
  }
  // system shares of a row = the cube axes: Beneficiary Class (rows from level 1) and Ecological End-Product (from level 3); cell size = x * y * z
  // x-axis position of a stakeholder group in the cube
  function xRange(gi) { var it = APP.getAxes().X.filter(function (i) { return i.index === gi; })[0]; return it ? p3(it.min) + ' to ' + p3(it.max) : ''; }
  function sys7(n, par) {
    var ax = APP.getAxes(), find = function (A, name) { var h = A.filter(function (i) { return i.name === name; })[0]; return h ? h.share : null; };
    var s = { y: n.level === 1 ? find(ax.Y, n.name) : par.y, z: n.level === 3 ? find(ax.Z, n.name) : par.z };
    s.size = n.level >= 3 && s.y !== null && s.z !== null ? n.ss * s.y * s.z : null;
    return s;
  }
  function sysMap(tree) { var m = Object.create(null); (function walk(ns, path, par) { ns.forEach(function (n) { var id = path + '/' + n.key; m[id] = sys7(n, par); walk(n.children, id, m[id]); }); })(tree, '', { y: null, z: null }); return m; }
  function tbl7Html(tree) {
    var ex = S.ui.exp = S.ui.exp || {}, rows = tbl7Rows(tree, ex, [], '');
    var h = '<table id="tbl_profile7"><thead><tr><th>Selection</th><th>Stakeholder Share (system)</th><th>Beneficiary Class Share (system)</th><th>Ecological End-Product Share (system)</th><th>Cell size</th><th>Stakeholder Share (profile)</th><th>Beneficiary Class Share (profile)</th><th>Ecological End-Product Share (profile)</th></tr></thead><tbody>';
    var sm = sysMap(tree), q = function (v) { return v === null ? '&mdash;' : p3(v); };
    rows.forEach(function (r, i) {
      var n = r.n;
      h += '<tr class="lv' + n.level + '"><td class="selcell" style="padding-left:' + (8 + n.level * 28) + 'px">' + (r.has ? '<button type="button" class="tri viewctl" data-tri="' + esc(r.id) + '" aria-label="open or close">' + (r.open ? '&#9662;' : '&#9656;') + '</button> ' : '<span class="tri0"></span> ') + esc(n.level === 0 ? APP.gdisp(n.name) : n.name) +
        '</td>' + (n.level === 0 || !r.open ? [xRange(+r.id.split('/')[1]), q(sm[r.id].y), q(sm[r.id].z), q(sm[r.id].size), p3(n.ps), p3(n.bs), p3(n.as)] : ['', '', '', '', '', '', '']).map(function (v) { return '<td class="num">' + v + '</td>'; }).join('') + '</tr>';
    });
    return h + '</tbody></table>';
  }
  function allIds(tree, path, out) { tree.forEach(function (n) { var id = path + '/' + n.key; out.push(id); allIds(n.children, id, out); }); return out; }
  APP.table7Rows = function () { // CSV rows of Table 7 (all levels) for the current selection
    var P = APP.project, res = APP.res, rows = E.selectRows(P, res, selState()), tree = E.profileTree(P, res, rows), out = [['level', 'selection', 'stakeholder_share_system_x_axis_range', 'beneficiary_class_share_system_pct', 'ecological_end_product_share_system_pct', 'cell_size_pct', 'stakeholder_share_profile_pct', 'beneficiary_class_share_profile_pct', 'ecological_end_product_share_profile_pct']];
    var sm = sysMap(tree), pc = function (v) { return v === null ? '' : v * 100; };
    var LV = ['stakeholder_group', 'beneficiary_class', 'beneficiary_subclass_I', 'ecological_end_product', 'ecosystem_attribute'];
    (function walk(ns, path, ids) { ns.forEach(function (n) { var s = sm[ids + '/' + n.key]; out.push([LV[n.level], path + n.name, xRange(+(ids + '/' + n.key).split('/')[1]), pc(s.y), pc(s.z), pc(s.size), n.ps * 100, n.bs * 100, n.as * 100]); walk(n.children, path + n.name + ' > ', ids + '/' + n.key); }); })(tree, '', '');
    return out;
  };

  // ------------------------------------------------------------- Figure 9 (Sankey)
  function sankey9(rows, selRows) {
    var ax = APP.getAxes(), P = APP.project, res = APP.res, all = E.flows(P, res, E.profileRows(P, res).rows), sel = E.flows(P, res, selRows);
    var cols = [{ title: 'Stakeholder Share', nodes: ax.X.map(function (it, k) { return { id: 'x' + k, label: lab('X', k), tip: full('X', k, it) + ' · ' + p3(it.share), value: 0 }; }) },
      { title: 'Beneficiary Share', nodes: ax.Y.map(function (it, k) { return { id: 'y' + k, label: lab('Y', k), tip: full('Y', k, it) + ' · ' + p3(it.share), value: 0 }; }) },
      { title: 'Ecosystem Attribute Share', nodes: ax.Z.map(function (it, k) { return { id: 'z' + k, label: lab('Z', k), tip: full('Z', k, it) + ' · ' + p3(it.share), value: 0 }; }) }];
    var links = [];
    function add(map, selMap, a, b, pa, pb) {
      Object.keys(map).forEach(function (k) {
        var q = k.split(','), v = map[k], sv = Math.min(selMap[k] || 0, v), nm = pa(+q[0]) + ' → ' + pb(+q[1]);
        links.push({ s: a + q[0], t: b + q[1], parts: [{ v: sv, color: '#006A8E', tip: nm + ' · selected ' + p3(sv) }, { v: v - sv, color: '#C4C9CE', tip: nm + ' · not selected ' + p3(v - sv) }] });
      });
    }
    add(all.xy, sel.xy, 'x', 'y', function (i) { return full('X', i, ax.X[i]); }, function (i) { return full('Y', i, ax.Y[i]); });
    add(all.yz, sel.yz, 'y', 'z', function (i) { return full('Y', i, ax.Y[i]); }, function (i) { return full('Z', i, ax.Z[i]); });
    return APP.sankey({ id: 'fig9', title: 'Figure 9. Priority Distribution in the Socio-Ecological System', columns: cols, links: links, W: 900, H: 600 });
  }

  APP.fig9Markup = function () { var rows = E.selectRows(APP.project, APP.res, selState()); return sankey9(rows, rows); };   // for the PNG download of the last stage

  // ------------------------------------------------------------- cell inspector and axis tables
  function inspectorHtml(cells) {
    var ax = APP.getAxes();
    if (!cells.length) return '<p class="note" id="insp_none">No profile row matches the selection.</p>';
    var rows = cells.map(function (c) { return [full('X', c.x, ax.X[c.x]), full('Y', c.y, ax.Y[c.y]), full('Z', c.z, ax.Z[c.z]), p3(c.size), p3(c.profile), c.nBen + ' of ' + c.NBen, c.nAttr + ' of ' + c.NAttr]; });
    return '<div class="scroll">' + APP.table('tbl_inspector', ['x#', 'y#', 'z#', 'Cell size', 'Profile share', 'Beneficiary Subclass I', 'Ecosystem Attributes'], rows, [3, 4, 5, 6]) + '</div>';
  }
  function axisHtml(cells) {
    var ax = APP.getAxes(), hl = { X: {}, Y: {}, Z: {} };
    cells.forEach(function (c) { hl.X[c.x] = 1; hl.Y[c.y] = 1; hl.Z[c.z] = 1; });
    function tbl(id, A, head) {
      var h = '<table id="' + id + '"><thead><tr><th>Rank</th><th>' + head + '</th><th>Share</th><th>Min</th><th>Max</th></tr></thead><tbody>';
      ax[A].forEach(function (it, k) { h += '<tr' + (hl[A][k] ? ' class="hl"' : '') + '><td class="num">' + (k + 1) + '</td><td>' + esc(full(A, k, it)) + '</td><td class="num">' + p3(it.share) + '</td><td class="num">' + p3(it.min) + '</td><td class="num">' + p3(it.max) + '</td></tr>'; });
      return h + '</tbody></table>';
    }
    return '<h4>Axes: cut points (each axis runs from 0% to 100%)</h4><div class="scrollx"><b>x: Stakeholder Share (stakeholder groups)</b>' + tbl('tbl_axis_x', 'X', 'Stakeholder group') + '</div>' +
      '<div class="scrollx"><b>y: Beneficiary Share (Beneficiary Classes)</b>' + tbl('tbl_axis_y', 'Y', 'Beneficiary Class') + '</div>' +
      '<div class="scrollx"><b>z: Ecosystem Attribute Share (Ecological End-Products)</b>' + tbl('tbl_axis_z', 'Z', 'Ecological End-Product') + '</div>';
  }

  // ------------------------------------------------------------- the step
  function updateAll() {
    var P = APP.project, res = APP.res, sel = selState(), rows = E.selectRows(P, res, sel), cells = E.selectedCells(P, res, rows), tree = E.profileTree(P, res, rows);
    S.ui.selInfo = { n: rows.length, ps: rows.reduce(function (a, r) { return a + r.ps; }, 0), cells: cells };
    $('t7_box').innerHTML = tbl7Html(tree);
    $('t7_box').querySelectorAll('button[data-tri]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-tri'); S.ui.exp[id] = !S.ui.exp[id]; updateAll(); }; });
    $('fig9_box').innerHTML = sankey9(rows, rows);
    $('inspector').innerHTML = inspectorHtml(cells);
    $('axes_box').innerHTML = axisHtml(cells);
    if (APP.cube) APP.cube.selectCells(cells);
    APP.refresh();
  }
  function wireSel() {
    var sel = selState(), ax = APP.getAxes();
    function rewire(id, opts, key) { APP.mselWire(id, opts, function (v) { sel[key] = v; if (key === 'bcats' || key === 'ecats') rebuildSubs(); updateAll(); }); }
    function rebuildSubs() {
      [['bsubs', 'Y', 'bcats', 'ms_bsubs_wrap', 'Beneficiary Subclass I'], ['eattrs', 'Z', 'ecats', 'ms_eattrs_wrap', 'Ecosystem Attributes']].forEach(function (d) {
        var opts = subOptions(d[1], sel[d[2]]); sel[d[0]] = sel[d[0]].filter(function (v) { return opts.some(function (o) { return o.v === v; }); });
        $(d[3]).innerHTML = APP.msel(d[0], d[4], opts, sel[d[0]]); rewire(d[0], opts, d[0]);
      });
    }
    rewire('groups', groupOptions(), 'groups'); rewire('bcats', catOptions('Y'), 'bcats'); rewire('ecats', catOptions('Z'), 'ecats');
    rewire('bsubs', subOptions('Y', sel.bcats), 'bsubs'); rewire('eattrs', subOptions('Z', sel.ecats), 'eattrs');
  }
  APP.steps['3'] = {
    show: function (el) {
      var ax = APP.getAxes(), sel = selState();
      var left = '<div class="to-left viewctl" id="cell_picker"><p class="note">' + esc(T.step3Inputs) + '</p>' +
        APP.msel('groups', 'Stakeholder groups', groupOptions(), sel.groups) + APP.msel('bcats', 'Beneficiary Classes', catOptions('Y'), sel.bcats) +
        '<div id="ms_bsubs_wrap">' + APP.msel('bsubs', 'Beneficiary Subclass I', subOptions('Y', sel.bcats), sel.bsubs) + '</div>' +
        APP.msel('ecats', 'Ecological End-Products', catOptions('Z'), sel.ecats) +
        '<div id="ms_eattrs_wrap">' + APP.msel('eattrs', 'Ecosystem Attributes', subOptions('Z', sel.ecats), sel.eattrs) + '</div></div>';
      el.innerHTML = left + '<h4>Table 7. Complete profile for the selection</h4><p><button type="button" id="btn_expand" class="viewctl">Expand all levels</button> <button type="button" id="btn_collapse" class="viewctl">Collapse all levels</button></p>' +
        '<div id="t7_box" class="scrollx"></div><p class="note">System columns describe the cube: Stakeholder Share (system) is the position of the group on the x axis, and Cell size = width of that range x Beneficiary Class Share (system) x Ecological End-Product Share (system). Stakeholder Share (profile) is the part of the whole system held by the profile rows of the row. Numbers show on the stakeholder group row and on the lowest level you have open.</p>' +
        '<div class="chart" id="fig9_wrap"><h4>Figure 9. Priority Distribution in the Socio-Ecological System</h4><div id="fig9_box"></div></div>' +
        '<h4>Figure 10. 3D Socio-Ecological System</h4><div id="cube3d"></div><p><button id="btn_reset_view" type="button" class="viewctl">Reset view</button></p>' +
        '<h4>Cell inspector</h4><div id="inspector"></div><div id="axes_box"></div>';
      $('btn_reset_view').onclick = function () { if (APP.cube && APP.cube.resetView) APP.cube.resetView(); };
      $('btn_expand').onclick = function () { var P = APP.project, res = APP.res, tree = E.profileTree(P, res, E.selectRows(P, res, selState())); S.ui.exp = {}; allIds(tree, '', []).forEach(function (i) { S.ui.exp[i] = true; }); updateAll(); };
      $('btn_collapse').onclick = function () { S.ui.exp = {}; updateAll(); };
      wireSel();
      try {
        APP.cube = buildCube($('cube3d'), ax, function (axis, idx) {
          var it = ax[axis][idx], s2 = selState();
          if (axis === 'X') { s2.groups = [it.name]; APP.mselSet('groups', s2.groups); } else if (axis === 'Y') { s2.bcats = [it.name]; APP.mselSet('bcats', s2.bcats); s2.bsubs = []; } else { s2.ecats = [it.name]; APP.mselSet('ecats', s2.ecats); s2.eattrs = []; }
          $('ms_bsubs_wrap').innerHTML = APP.msel('bsubs', 'Beneficiary Subclass I', subOptions('Y', s2.bcats), s2.bsubs); $('ms_eattrs_wrap').innerHTML = APP.msel('eattrs', 'Ecosystem Attributes', subOptions('Z', s2.ecats), s2.eattrs);
          wireSel(); updateAll();
          var sm = ['groups', 'bcats', 'ecats']; sm.forEach(function (k) { var o = k === 'groups' ? groupOptions() : catOptions(k === 'bcats' ? 'Y' : 'Z'); if ($('msb_' + k)) $('msb_' + k).textContent = APP.mselSummary(o, s2[k]); });
        });
      } catch (e) { $('cube3d').innerHTML = '<p>The 3D view could not start (' + esc(e.message) + '). Tables and the inspector still work.</p>'; APP.cube = null; }
      updateAll();
    },
    checks: function () {
      if (!APP.res) return [{ severity: 'error', msg: 'There is no verified FST file. Go back to step 1.1.', fix: 'Upload a project file that passes step 1.1.' }];
      var ax = APP.getAxes(), out = [];
      ax.checks.forEach(function (c) {
        out.push(c.ok ? { severity: 'ok', msg: 'Axis ' + c.axis.toLowerCase() + ' ends at 100% and every item is present (' + c.n + ' items).' } : { severity: 'error', msg: 'Axis ' + c.axis.toLowerCase() + ' does not end at 100% (ends at ' + p3(c.end) + ').', fix: 'Fix the FST file so that every stakeholder group, Beneficiary Class and Ecological End-Product has a result, and upload it again.' });
      });
      var prT = E.profileRows(APP.project, APP.res).total; if (prT < 1 - 1e-6) out.push({ severity: 'warn', msg: 'The profile shares add up to ' + p3(prT) + ', not 100%: some beneficiary has no ecosystem attribute profile, so part of the system is empty.', fix: 'Check the FST file (Step 2.4) and upload it again.' });
      if (ax.groupsOut.length) out.push({ severity: 'ok', msg: ax.groupsOut.join(', ') + (ax.groupsOut.length === 1 ? ' has' : ' have') + ' no beneficiary profile and ' + (ax.groupsOut.length === 1 ? 'is' : 'are') + ' not part of the 3D system.' });
      return out;
    },
    say: function () {
      var P = APP.project, res = APP.res, ax = APP.getAxes(), sel = selState(), out = [], pr = E.profileRows(P, res);
      var gs = ax.X.filter(function (it) { return sel.groups.indexOf(it.name) >= 0; });
      gs.slice(0, 6).forEach(function (it) { out.push(fill(T.say['3.share'], { g: APP.gdisp(it.name), r: APP.num(it.value), s: APP.num(pr.sumR), p: p3(it.share) })); });
      if (gs.length > 6) out.push('... and ' + (gs.length - 6) + ' more selected stakeholder groups (see Table 7).');
      var info = S.ui.selInfo || { n: 0, ps: 0 };
      out.push(fill(T.say['3.selection'], { n: info.n, x: p3(info.ps), cells: (info.cells || []).length }));
      (info.cells || []).slice(0, 1).forEach(function (c) { out.push('Cell size of ' + APP.gdisp(ax.X[c.x].name) + ' x ' + ax.Y[c.y].name + ' x ' + ax.Z[c.z].name + ' = ' + p3(ax.X[c.x].share) + ' x ' + p3(ax.Y[c.y].share) + ' x ' + p3(ax.Z[c.z].share) + ' = ' + p3(c.size) + ' of the cube; its profile share is ' + p3(c.profile) + ' of the system' + ((info.cells || []).length > 1 ? ' (first of your selected cells; see the cell inspector for the others).' : '.')); });
      out.push(T.say['3.high']); out.push(T.say['3.low']);
      if (ax.groupsOut.length) out.push(fill(T.say['3.out'], { names: ax.groupsOut.join(', '), has: ax.groupsOut.length === 1 ? 'has' : 'have' }));
      return out;
    },
    hideSay: false
  };
})();

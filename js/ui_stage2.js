/* Stage 3: 3D socio-ecological system (axes tables, three.js cube, cell picker and inspector). */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, T = window.TEXTS, E = window.ENGINE, esc = APP.esc, $ = APP.$, fill = APP.fill, pct = APP.pct;

  // Stage 3 cube: categories only, ordered by rank (rank 1 at 0). Stage 4 works with subcategories (APP.getSubAxes).
  var cache = { res: null, cat: null, sub: null };
  function ensureCache() { if (cache.res !== APP.res) cache = { res: APP.res, cat: null, sub: null }; }
  APP.getAxes = function () { ensureCache(); if (!cache.cat) cache.cat = E.axes(APP.project, APP.res, { y: 'category', z: 'category' }); APP.axes = cache.cat; return cache.cat; };
  APP.getSubAxes = function () { ensureCache(); if (!cache.sub) cache.sub = E.axes(APP.project, APP.res, { y: 'sub', z: 'sub' }); return cache.sub; };
  // the 3D system shows at most the top 15 stakeholder groups; the others are merged into one last slice "Other n groups" (the axis still ends at 1)
  var MAXG = 15;
  APP.MAXG = MAXG;
  function axes() {
    var ax = APP.getAxes();
    if (ax.X.length <= MAXG) return ax;
    if (cache.top && cache.topSrc === ax) return cache.top;
    var X = ax.X.slice(0, MAXG), rest = ax.X.slice(MAXG), sh = 0, val = 0;
    rest.forEach(function (i) { sh += i.share; val += i.value; });
    var mn = X[X.length - 1].max, other = { name: 'Other ' + rest.length + ' groups', index: -1, indices: rest.map(function (i) { return i.index; }), level: 'group', value: val, share: sh, min: mn, max: Math.abs(mn + sh - 1) < 1e-9 ? 1 : mn + sh, rank: '', tier: '', members: rest.map(function (i) { return i.name; }), merged: true };
    var top = {}; Object.keys(ax).forEach(function (k) { top[k] = ax[k]; });
    top.X = X.concat([other]); top.checks = E.checkAxes(top);
    cache.top = top; cache.topSrc = ax;
    return top;
  }
  function axisRows(items, kind) { return items.map(function (it, k) { var r = [k + 1, kind === 'X' ? APP.gdisp(it.name) : it.name]; if (kind !== 'X') r.push(it.members.length); r.push(pct(it.share, 2) + '%', it.min.toFixed(4), it.max.toFixed(4)); return r; }); }

  // cell with the largest linked share (default cell of the inspector)
  function bestCell(ax) {
    var res = APP.res, best = { v: -1, x: 0, y: 0, z: 0 }, h = res.t2.h, C = res.t3.C;
    var csum = {};
    ax.Y.forEach(function (y, iy) { y.members.forEach(function (b) { csum[b] = csum[b] || []; ax.Z.forEach(function (z, iz) { var s = 0; z.members.forEach(function (a) { s += ((C[b] || {})[a]) || 0; }); csum[b][iz] = s; }); }); });
    ax.X.forEach(function (x, ix) {
      ax.Y.forEach(function (y, iy) {
        var acc = new Array(ax.Z.length).fill(0);
        y.members.forEach(function (b) { var hb = (h[x.index] || {})[b] || 0; if (x.indices) { hb = 0; x.indices.forEach(function (gi) { hb += (h[gi] || {})[b] || 0; }); } if (!hb) return; for (var iz = 0; iz < ax.Z.length; iz++) acc[iz] += hb * csum[b][iz]; });
        for (var iz = 0; iz < acc.length; iz++) if (acc[iz] > best.v + 1e-12) best = { v: acc[iz], x: ix, y: iy, z: iz };
      });
    });
    return best;
  }
  APP.bestCell = bestCell;

  // ------------------------------------------------------------- 3D cube
  function buildCube(container, ax, onPick, opts) {
    opts = opts || {};
    var W = container.clientWidth || 1000, H = container.clientHeight || 520;
    var renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(W, H); renderer.setClearColor(0xffffff, 1);
    container.appendChild(renderer.domElement);
    var lab = new THREE.CSS2DRenderer();
    lab.setSize(W, H); lab.domElement.style.position = 'absolute'; lab.domElement.style.top = '0'; lab.domElement.style.left = '0'; lab.domElement.style.pointerEvents = 'none';
    container.appendChild(lab.domElement);
    var tip = document.createElement('div'); tip.className = 'tip3d'; container.appendChild(tip);
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 50);
    camera.position.set(2.0, 1.3, 2.6);
    var controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.set(0.5, 0.42, 0.5); controls.update();
    var edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0x000000 }));
    edges.position.set(0.5, 0.5, 0.5); scene.add(edges);
    // slice grid lines on the three back faces
    var pts = [];
    function cuts(items) { var c = [0]; items.forEach(function (i) { c.push(i.max); }); return c; }
    var cx = cuts(ax.X), cy = cuts(ax.Y), cz = cuts(ax.Z);
    cx.forEach(function (c) { pts.push(c, 0, 0, c, 1, 0); pts.push(c, 0, 0, c, 0, 1); });
    cy.forEach(function (c) { pts.push(0, c, 0, 1, c, 0); pts.push(0, c, 0, 0, c, 1); });
    cz.forEach(function (c) { pts.push(0, 0, c, 0, 1, c); pts.push(0, 0, c, 1, 0, c); });
    var gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    scene.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0xbbbbbb })));
    var picks = [], dyn = new THREE.Group(); scene.add(dyn);
    function label(txt, x, y, z, full) { var d = document.createElement('div'); d.className = 'label3d'; d.textContent = !full && txt.length > 18 ? txt.slice(0, 17) + '...' : txt; d.title = txt; var o = new THREE.CSS2DObject(d); o.position.set(x, y, z); return o; }
    scene.add(label('X stakeholder groups', 0.5, -0.1, 1.12, 1)); scene.add(label('Y beneficiaries', -0.14, 1.06, -0.05, 1)); scene.add(label('Z environmental attributes', 1.12, -0.1, 0.5, 1));
    
    var sel = { x: -1, y: -1, z: -1 };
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
      ax.X.forEach(function (it, k) { bar('X', it, k, k === sel.x); });
      ax.Y.forEach(function (it, k) { bar('Y', it, k, k === sel.y); });
      ax.Z.forEach(function (it, k) { bar('Z', it, k, k === sel.z); });
      if (opts.plain || sel.x < 0) { box(1, 1, 1, 0.5, 0.5, 0.5, 0.07, 0x006A8E); render(); return; }
      var X = ax.X[sel.x], Y = ax.Y[sel.y], Z = ax.Z[sel.z], mx = (X.min + X.max) / 2, my = (Y.min + Y.max) / 2, mz = (Z.min + Z.max) / 2;
      box(X.share, 1, 1, mx, 0.5, 0.5, 0.12, 0x006A8E); box(1, Y.share, 1, 0.5, my, 0.5, 0.12, 0x8E46A6); box(1, 1, Z.share, 0.5, 0.5, mz, 0.12, 0x4A773C);
      var cell = box(X.share, Y.share, Z.share, mx, my, mz, 0.9, 0xD73F09);
      cell.add(new THREE.LineSegments(new THREE.EdgesGeometry(cell.geometry), new THREE.LineBasicMaterial({ color: 0x212529 })));
      dyn.add(label(X.name, mx, -0.12, -0.12)); dyn.add(label(Y.name, -0.12, my, -0.12)); dyn.add(label(Z.name, -0.12, -0.12, mz));
      render();
    }
    function render() { renderer.render(scene, camera); lab.render(scene, camera); }
    controls.addEventListener('change', render);
    var down = null, ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    function hit(e) {
      var r = renderer.domElement.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      return ray.intersectObjects(picks, false)[0];
    }
    function itemText(u) { var it = ax[u.axis][u.idx]; return u.axis + ': ' + it.name + ' (' + pct(it.share) + '%, ' + it.min.toFixed(3) + ' to ' + it.max.toFixed(3) + ')'; }
    renderer.domElement.addEventListener('pointermove', function (e) {
      var h = hit(e);
      if (h) { var r = container.getBoundingClientRect(); tip.style.display = 'block'; tip.style.left = (e.clientX - r.left + 12) + 'px'; tip.style.top = (e.clientY - r.top + 12) + 'px'; tip.textContent = itemText(h.object.userData); }
      else tip.style.display = 'none';
    });
    renderer.domElement.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; });
    renderer.domElement.addEventListener('pointerup', function (e) {
      if (!down || Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]) > 4) return;
      var h = hit(e);
      if (h) onPick(h.object.userData.axis, h.object.userData.idx);
    });
    var home = camera.position.clone();
    var api = { resetView: function () { camera.position.copy(home); controls.target.set(0.5, 0.42, 0.5); controls.update(); render(); }, camera: camera, size: [W, H], project: function (x, y, z) { var v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }, select: function (x, y, z) { sel.x = x; sel.y = y; sel.z = z; draw(); }, dispose: function () { controls.dispose(); renderer.dispose(); container.innerHTML = ''; }, canvas: renderer.domElement, render: render };
    api.select(opts.cell ? opts.cell.x : -1, opts.cell ? opts.cell.y : -1, opts.cell ? opts.cell.z : -1);
    return api;
  }
  APP.buildCube = buildCube;

  // ------------------------------------------------------------- inspector
  function inspect(ix, iy, iz) {
    var P = APP.project, res = APP.res, ax = axes(), c = S.ui.cell = S.ui.cell || { x: 0, y: 0, z: 0 };
    c.x = ix; c.y = iy; c.z = iz;
    $('sel_x').value = ix; $('sel_y').value = iy; $('sel_z').value = iz;
    var info = E.cellInfo(P, res, ax, ix, iy, iz);
    var t3 = function (l) { return l.length ? l.map(function (x) { return x.name + ' (' + pct(x.shareInItem, 0) + '% of the item)'; }).join('; ') : '(none)'; };
    var why = '';
    if (info.linked <= 0) {
      var gx = ax.X[ix], by = ax.Y[iy], az = ax.Z[iz], holds = by.members.some(function (b) { return ((res.t2.h[gx.index] || {})[b] || 0) > 0; });
      why = holds ? 'The linked share is 0 because the beneficiaries of this group in this item do not value any environmental attribute of the chosen environmental attribute item.'
        : 'The linked share is 0 because ' + gx.name + ' has no share of the beneficiary item "' + by.name + '" (its beneficiary profile does not include it), so no priority flows through this combination even though the volume is not 0.';
    }
    $('inspector').innerHTML = '<table id="tbl_inspector"><tbody>' +
      '<tr><th>Stakeholder group (X)</th><td id="insp_group">' + esc(info.group) + '</td></tr>' +
      '<tr><th>Beneficiary item (Y)</th><td id="insp_ben">' + esc(info.benItem) + '</td></tr>' +
      '<tr><th>Environmental attribute item (Z)</th><td id="insp_attr">' + esc(info.attrItem) + '</td></tr>' +
      '<tr><th>Cell volume (x * y * z, independence)</th><td id="insp_volume">' + (info.volume * 100).toFixed(4) + '% of the system (' + info.volume.toExponential(3) + ')</td></tr>' +
      '<tr><th>Linked share (Table C-3 logic)</th><td id="insp_linked">' + (info.linked * 100).toFixed(4) + '% of the system (' + info.linked.toExponential(3) + ')</td></tr>' +
      '<tr><th>Linked share / volume</th><td id="insp_ratio">' + (info.volume > 0 ? (info.linked / info.volume).toFixed(2) : 'n/a') + '</td></tr>' +
      '<tr><th>Top 3 beneficiary subcategories of the item</th><td id="insp_topben">' + esc(t3(info.topBeneficiaries)) + '</td></tr>' +
      '<tr><th>Top 3 environmental attribute subcategories of the item</th><td id="insp_topattr">' + esc(t3(info.topAttributes)) + '</td></tr></tbody></table>' +
      '<p class="note" id="insp_note">Volume assumes that groups, beneficiaries and environmental attributes are independent. The linked share counts only what flows through this exact combination.' + (why ? ' ' + esc(why) : '') + '</p>';
    if (APP.cube) APP.cube.select(ix, iy, iz);
  }

  APP.steps['3'] = {
    show: function (el) {
      var ax = axes(), P = APP.project;
      function sel(id, items, cur) { return '<select id="' + id + '"><option value=""' + (cur < 0 ? ' selected' : '') + '>(no cell selected)</option>' + items.map(function (it, k) { return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + (k + 1) + '. ' + esc(id === 'sel_x' ? APP.gdisp(it.name) : it.name) + ' (' + pct(it.share) + '%)</option>'; }).join('') + '</select>'; }
      var c = S.ui.cell;
      if (c && (c.x >= ax.X.length || c.y >= ax.Y.length || c.z >= ax.Z.length)) c = S.ui.cell = null;
      var cur = c || { x: -1, y: -1, z: -1 };
      el.innerHTML = '<div class="to-left viewctl" id="cell_picker"><p class="note">Pick a cell of the cube. These menus only change what is shown.</p><label for="sel_x">X: stakeholder group (rank order)</label>' + sel('sel_x', ax.X, cur.x) + '<label for="sel_y">Y: beneficiary category (rank order)</label>' + sel('sel_y', ax.Y, cur.y) + '<label for="sel_z">Z: environmental attribute category (rank order)</label>' + sel('sel_z', ax.Z, cur.z) +
        '</div>' +
        '<div id="cube3d"></div><p><button id="btn_reset_view" type="button" class="viewctl">Reset view</button></p>' +
        '<h4>Cell inspector</h4><div id="inspector"></div>' +
        '<h4>Axes: cut points (each axis runs from 0 to 1)</h4>' +
        '<div class="scrollx"><b>X: stakeholder groups</b>' + APP.table('tbl_axis_x', ['Rank', 'Item', 'Share', 'Min', 'Max'], axisRows(ax.X, 'X'), [0, 2, 3, 4]) + '</div>' +
        '<div class="scrollx"><b>Y: beneficiary categories</b>' + APP.table('tbl_axis_y', ['Rank', 'Item', 'Subcategories', 'Share', 'Min', 'Max'], axisRows(ax.Y, 'Y'), [0, 2, 3, 4, 5]) + '</div>' +
        '<div class="scrollx"><b>Z: environmental attribute categories</b>' + APP.table('tbl_axis_z', ['Rank', 'Item', 'Subcategories', 'Share', 'Min', 'Max'], axisRows(ax.Z, 'Z'), [0, 2, 3, 4, 5]) + '</div>';
      $('btn_reset_view').onclick = function () { if (APP.cube && APP.cube.resetView) APP.cube.resetView(); };
      var pick = function () { var v = ['sel_x', 'sel_y', 'sel_z'].map(function (id) { var q = parseInt($(id).value, 10); return isNaN(q) ? 0 : q; }); inspect(v[0], v[1], v[2]); };
      ['sel_x', 'sel_y', 'sel_z'].forEach(function (id) { $(id).onchange = pick; });
      try {
        APP.cube = buildCube($('cube3d'), ax, function (axis, idx) {
          var cc = S.ui.cell = S.ui.cell || { x: 0, y: 0, z: 0 }; if (axis === 'X') cc.x = idx; else if (axis === 'Y') cc.y = idx; else cc.z = idx; inspect(cc.x, cc.y, cc.z);
        }, { cell: S.ui.cell });
      } catch (e) { $('cube3d').innerHTML = '<p>The 3D view could not start (' + esc(e.message) + '). Tables and the inspector still work.</p>'; APP.cube = null; }
      if (c) inspect(c.x, c.y, c.z); else $('inspector').innerHTML = '<p class="note" id="insp_none">No cell is selected. Click a bar on an axis of the cube, or use the menus on the left.</p>';
    },
    checks: function () {
      if (!APP.res) return [{ severity: 'error', msg: 'There is no verified FST file. Go back to step 0.2.', fix: 'Upload a project file that passes step 0.2.' }];
      var ax = APP.getAxes(), out = [];
      ax.checks.forEach(function (c) {
        out.push(c.ok ? { severity: 'ok', msg: 'Axis ' + c.axis + ' ends at 1 and every item is present (' + c.n + ' items).' } : { severity: 'error', msg: 'Axis ' + c.axis + ' does not end at 1 (ends at ' + c.end.toFixed(6) + ').', fix: 'Fix the FST file so that every stakeholder group, beneficiary and environmental attribute has a result, and upload it again.' });
      });
      return out;
    },
    say: function () {
      var ax = APP.getAxes();
      return [fill(T.say['3a'], { x: ax.X[0].name, px: pct(ax.X[0].share) + '%', y: ax.Y[0].name, py: pct(ax.Y[0].share) + '%', z: ax.Z[0].name, pz: pct(ax.Z[0].share) + '%' }),
        fill(T.say['3b'], { nx: ax.X.length, ny: ax.Y.length, nz: ax.Z.length })];
    }
  };
})();

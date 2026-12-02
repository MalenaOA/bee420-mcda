/* v7 helpers: multi-select drop-down lists, Sankey diagrams (Figures 9 and 11), SVG to PNG and PNG composition. Classic script (after ui_core.js). */
(function () {
  'use strict';
  var APP = window.APP, esc = APP.esc, $ = APP.$;

  // ------------------------------------------------------------- multi-select drop-down (checkbox list with Select all / Clear)
  // opts = [{v:value, t:text}], sel = array of chosen values. Empty selection = "all" in the callers.
  APP.msel = function (id, label, opts, sel) {
    var chosen = sel || [];
    return '<div class="msel viewctl" id="ms_' + id + '"><label for="msb_' + id + '">' + esc(label) + '</label><details id="msd_' + id + '"><summary id="msb_' + id + '">' + esc(APP.mselSummary(opts, chosen)) + '</summary>' +
      '<div class="mslist"><button type="button" data-ms="all">Select all</button> <button type="button" data-ms="clear">Clear</button>' +
      opts.map(function (o, k) { return '<label class="msopt"><input type="checkbox" id="mso_' + id + '_' + k + '" data-v="' + esc(o.v) + '"' + (chosen.indexOf(o.v) >= 0 ? ' checked' : '') + '> ' + esc(o.t) + '</label>'; }).join('') + '</div></details></div>';
  };
  APP.mselSummary = function (opts, chosen) {
    var n = opts.filter(function (o) { return chosen.indexOf(o.v) >= 0; }).length;
    if (!n) return 'All (no choice made)';
    if (n === 1) return opts.filter(function (o) { return chosen.indexOf(o.v) >= 0; })[0].t;
    return n + ' of ' + opts.length + ' chosen';
  };
  APP.mselValues = function (id) {
    var out = []; document.querySelectorAll('#msd_' + id + ' input[type=checkbox]').forEach(function (c) { if (c.checked) out.push(c.getAttribute('data-v')); });
    return out;
  };
  APP.mselSet = function (id, vals) { document.querySelectorAll('#msd_' + id + ' input[type=checkbox]').forEach(function (c) { c.checked = vals.indexOf(c.getAttribute('data-v')) >= 0; }); };
  APP.mselWire = function (id, opts, onChange) {
    var root = $('msd_' + id); if (!root) return;
    function upd() { $('msb_' + id).textContent = APP.mselSummary(opts, APP.mselValues(id)); onChange(APP.mselValues(id)); }
    root.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.onchange = upd; });
    root.querySelectorAll('button[data-ms]').forEach(function (b) {
      b.onclick = function () { var all = b.getAttribute('data-ms') === 'all'; root.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.checked = all; }); upd(); };
    });
  };

  // ------------------------------------------------------------- Sankey diagram
  // o = { id, title, W, H, columns:[{title, nodes:[{id, label, tip, value}]}], links:[{s, t, parts:[{v, color, tip}]}] }   (node ids are unique across the columns)
  APP.sankey = function (o) {
    var W = o.W || 900, Hp = o.H || 560, top = 36, left = 44, right = 56, bw = 14, fs = 14, minSlot = 16, gap = 3;
    var cols = o.columns, nc = cols.length, byId = {}, ncol;
    cols.forEach(function (c, ci) { c.nodes.forEach(function (n, k) { n.col = ci; n.idx = k; n.out = []; n.inn = []; byId[n.id] = n; }); });
    o.links.forEach(function (l) { l.total = l.parts.reduce(function (a, p) { return a + p.v; }, 0); var s = byId[l.s], t = byId[l.t]; if (s && t) { s.out.push(l); t.inn.push(l); } });
    cols.forEach(function (c) { c.nodes.forEach(function (n) { var a = n.out.reduce(function (x, l) { return x + l.total; }, 0), b = n.inn.reduce(function (x, l) { return x + l.total; }, 0); n.value = Math.max(a, b, n.value || 0); }); });
    function fit(s) { var mx = 0; cols.forEach(function (c) { var t = 0; c.nodes.forEach(function (n) { t += Math.max(n.value * s, 3, minSlot) + gap; }); mx = Math.max(mx, t); }); return mx; }
    var lo = 0, hi = 5000, s;
    for (var it = 0; it < 60; it++) { var mid = (lo + hi) / 2; if (fit(mid) <= Hp) lo = mid; else hi = mid; }
    s = lo;
    cols.forEach(function (c, ci) {
      var y = top;
      c.nodes.forEach(function (n) { n.h = Math.max(n.value * s, 3); n.slot = Math.max(n.h, minSlot); n.y = y + (n.slot - n.h) / 2; y += n.slot + gap; });
      c.x = left + (nc > 1 ? ci * (W - left - right - bw) / (nc - 1) : 0);
    });
    var H = top + Hp + 8, svg = '<svg id="' + o.id + '" viewBox="0 0 ' + W + ' ' + H + '" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(o.title || '') + '" style="max-width:100%;height:auto"><rect width="' + W + '" height="' + H + '" fill="#fff"/><g font-family="Consolas, monospace" font-size="' + fs + '" fill="#212529">';
    cols.forEach(function (c) { svg += '<text x="' + (c.x + bw / 2) + '" y="20" text-anchor="' + (c === cols[0] ? 'start' : (c === cols[nc - 1] ? 'end' : 'middle')) + '" font-weight="bold"' + (c === cols[0] ? ' dx="-' + (bw / 2) + '"' : (c === cols[nc - 1] ? ' dx="' + (bw / 2 + right - 8) + '"' : '')) + '>' + esc(c.title) + '</text>'; });
    // order the ribbons inside each node by the position of the other end, then by their input order
    cols.forEach(function (c) { c.nodes.forEach(function (n) {
      n.out.sort(function (a, b) { return byId[a.t].idx - byId[b.t].idx || o.links.indexOf(a) - o.links.indexOf(b); });
      n.inn.sort(function (a, b) { return byId[a.s].idx - byId[b.s].idx || o.links.indexOf(a) - o.links.indexOf(b); });
      n.oo = n.y; n.io = n.y;
    }); });
    var rib = '';
    cols.forEach(function (c) { c.nodes.forEach(function (n) {
      n.out.forEach(function (l) {
        var t = byId[l.t], ys = n.oo, yt = t.io, xs = c.x + bw, xt = cols[t.col].x, xm = (xs + xt) / 2;
        // the ribbon takes its thickness from the scale; a node that is smaller than its ribbons keeps the ribbons inside its slot
        l.parts.forEach(function (p) {
          var th = Math.max(p.v * s, 0); if (th <= 0) return;
          rib += '<path d="M' + xs + ' ' + ys + ' C' + xm + ' ' + ys + ' ' + xm + ' ' + yt + ' ' + xt + ' ' + yt + ' L' + xt + ' ' + (yt + th) + ' C' + xm + ' ' + (yt + th) + ' ' + xm + ' ' + (ys + th) + ' ' + xs + ' ' + (ys + th) + ' Z" fill="' + p.color + '"' + (p.op ? ' fill-opacity="' + p.op + '"' : '') + '><title>' + esc(p.tip || '') + '</title></path>';
          ys += th; yt += th;
        });
        n.oo += l.total * s; t.io += l.total * s;
      });
    }); });
    svg += rib;
    cols.forEach(function (c, ci) { c.nodes.forEach(function (n) {
      svg += '<rect x="' + c.x + '" y="' + n.y + '" width="' + bw + '" height="' + n.h + '" fill="#212529"><title>' + esc(n.tip || n.label) + '</title></rect>';
      var ly = n.y + n.h / 2 + 5;
      if (ci === 0) svg += '<text x="' + (c.x - 4) + '" y="' + ly + '" text-anchor="end" stroke="#fff" stroke-width="5" stroke-linejoin="round" font-weight="bold" paint-order="stroke">' + esc(n.label) + '<title>' + esc(n.tip || n.label) + '</title></text>';
      else svg += '<text x="' + (c.x + bw + 4) + '" y="' + ly + '" stroke="#fff" stroke-width="5" stroke-linejoin="round" font-weight="bold" paint-order="stroke">' + esc(n.label) + '<title>' + esc(n.tip || n.label) + '</title></text>';
    }); });
    return svg + '</g></svg>';
  };

  // ------------------------------------------------------------- SVG / canvas to PNG
  APP.svgToCanvas = function (svgEl, cb) {
    var vb = svgEl.getAttribute('viewBox').split(/\s+/).map(Number), w = vb[2] * 2, h = vb[3] * 2;
    var xml = new XMLSerializer().serializeToString(svgEl);
    if (!/xmlns=/.test(xml.slice(0, 200))) xml = xml.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    xml = xml.replace(/width="100%"/, 'width="' + w + '"').replace(/style="[^"]*"/, 'height="' + h + '"');
    var img = new Image();
    img.onload = function () { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h); cb(c); };
    img.onerror = function () { cb(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
  };
  APP.svgPng = function (svgId, title, cb) {
    var el = typeof svgId === 'string' ? $(svgId) : svgId; if (!el) { cb(null); return; }
    APP.svgToCanvas(el, function (c) {
      if (!c) { cb(null); return; }
      var out = document.createElement('canvas'), th = 56; out.width = c.width; out.height = c.height + th;
      var g = out.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, out.width, out.height); g.fillStyle = '#212529'; g.font = 'bold 26px Arial'; g.fillText(title, 20, 38); g.drawImage(c, 0, th);
      out.toBlob(cb, 'image/png');
    });
  };
  // draw wrapped text lines in a column layout: cols = array of arrays of strings
  APP.drawTextCols = function (g, cols, x0, y0, colW, lh) { g.font = '15px Arial'; g.fillStyle = '#212529'; cols.forEach(function (lines, ci) { lines.forEach(function (t, li) { g.fillText(t, x0 + ci * colW, y0 + li * lh); }); }); };

  // pale / darker tones of a colour (light, medium, dark) for the Figure 12 table
  APP.tone = function (hex, level) { // level 0 light, 1 medium, 2 dark
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, k = [0.28, 0.55, 0.9][level];
    function mix(c) { return Math.round(255 - (255 - c) * k); }
    return 'rgb(' + mix(r) + ',' + mix(g) + ',' + mix(b) + ')';
  };
})();

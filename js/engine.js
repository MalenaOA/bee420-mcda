/* BEE 420/520 FEGS website: calculation engine (pure functions, no DOM).
   Classic script. Defines window.ENGINE (or module.exports in Node).
   Input: the normalized project object produced by FEGS.parse (js/fegs_parser.js):
     P = { weights:[9 numbers or null], criteria:[{key,name,short}],
           groups:[{name, scores:[9 numbers or null], profile:{beneficiary:percent}}],
           benList:[names], benCat:{name:category}, attrList:[names], attrCat:{name:category},
           attrProfiles:{beneficiary:{environmental attribute:percent}} }
   Formulas (FST manual Appendix A, verified against an independent calculation):
     Tier 1  R_s = sum_m w_m z_sm / sum_m w_m
     Tier 2  B_b = sum_s R_s p_sb / sum_s R_s        (denominator = all groups, so groups without a profile lose priority)
     Tier 3  A_a = sum_b B_b q_ba / sum_b B_b        (denominator = all beneficiaries)
     Contribution of beneficiary b to environmental attribute a: C_ba = q_ba B_b / sum_b B_b
     Table C-3 cell(s,a) = sum_b h_sb C_ba, with h_sb = p_sb / sum_s' p_s'b (share of the beneficiary held by group s,
     the definition used by the website). h weighted by R is available with opts.hMode='weighted'. */
(function (root) {
  'use strict';
  var E = {};
  var EPS = 1e-9;
  E.version = '1.0';

  // ---------------------------------------------------------------- basic helpers
  function N(v) { return (typeof v === 'number' && isFinite(v)) ? v : 0; }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function keys(o) { return Object.keys(o || {}); }
  function orderDesc(n, valFn) { // indices sorted by value descending; ties (|d|<EPS) keep original order
    var idx = [], i;
    for (i = 0; i < n; i++) idx.push(i);
    idx.sort(function (a, b) {
      var va = valFn(a), vb = valFn(b);
      if (Math.abs(va - vb) < EPS) return a - b;
      return va > vb ? -1 : 1;
    });
    return idx;
  }
  function rankOf(vals) { // spreadsheet RANK (ties share the best rank)
    return vals.map(function (v) {
      var r = 1;
      for (var i = 0; i < vals.length; i++) if (vals[i] > v + EPS) r++;
      return r;
    });
  }
  function geomean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += Math.log(a[i]); return Math.exp(s / a.length); }
  E.sum = sum; E.geomean = geomean; E.orderDesc = orderDesc; E.rankOf = rankOf;

  // ---------------------------------------------------------------- seeded PRNG
  E.hashString = function (text) { // FNV-1a 32 bit
    var h = 0x811c9dc5 >>> 0;
    text = String(text);
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  };
  E.mulberry32 = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  E.shuffle = function (arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  // ---------------------------------------------------------------- Tier 1: stakeholder prioritization
  E.tier1 = function (P) {
    var w = P.weights.map(N), sw = sum(w), m = w.length, R = [], contrib = [], g, k;
    for (g = 0; g < P.groups.length; g++) {
      var row = [];
      for (k = 0; k < m; k++) row.push(sw > 0 ? w[k] * N(P.groups[g].scores[k]) / sw : 0);
      contrib.push(row);
      R.push(sum(row));
    }
    var sR = sum(R);
    var rank = rankOf(R);
    return {
      names: P.groups.map(function (x) { return x.name; }),
      w: w, sumW: sw, wShare: w.map(function (x) { return sw > 0 ? x / sw : 0; }),
      R: R, sumR: sR, share: R.map(function (r) { return sR > 0 ? r / sR : 0; }),
      rank: rank,
      tier: rank.map(function (r) { return r <= 5 ? 'Tier 1' : (r <= 10 ? 'Tier 2' : 'Tier 3'); }),
      contrib: contrib,                       // contrib[g][m] = w_m z_gm / sum w  (Figure 3 stacked bars)
      colSums: contrib.length ? contrib[0].map(function (_, j) { return sum(contrib.map(function (r) { return r[j]; })); }) : []
    };
  };

  // ---------------------------------------------------------------- Tier 2: beneficiaries (Table B-1, Figures 5 and 6)
  function catOrder(list, catOf) {
    var c = [];
    list.forEach(function (n) { var k = catOf[n]; if (k !== undefined && c.indexOf(k) < 0) c.push(k); });
    return c;
  }
  E.tier2 = function (P, t1) {
    var B = {}, G = [], g, b, hS = {}, hW = {}, tot = {}, totW = {};
    P.benList.forEach(function (n) { B[n] = 0; });
    for (g = 0; g < P.groups.length; g++) {
      var row = {}, prof = P.groups[g].profile || {};
      keys(prof).forEach(function (bn) {
        var p = N(prof[bn]);
        if (p <= 0) return;
        row[bn] = t1.sumR > 0 ? p * t1.R[g] / t1.sumR : 0;   // G_sb
        B[bn] = (B[bn] || 0) + row[bn];
        tot[bn] = (tot[bn] || 0) + p;
        totW[bn] = (totW[bn] || 0) + p * t1.R[g];
      });
      G.push(row);
    }
    for (g = 0; g < P.groups.length; g++) {
      hS[g] = {}; hW[g] = {};
      var pr = P.groups[g].profile || {};
      keys(pr).forEach(function (bn) {
        var p = N(pr[bn]);
        if (p <= 0) return;
        hS[g][bn] = tot[bn] > 0 ? p / tot[bn] : 0;
        hW[g][bn] = totW[bn] > 0 ? p * t1.R[g] / totW[bn] : 0;
      });
    }
    var names = keys(B), sB = sum(names.map(function (n) { return B[n]; }));
    var share = {}, byCat = {};
    names.forEach(function (n) {
      share[n] = sB > 0 ? B[n] / sB : 0;
      var c = P.benCat[n] || '(unknown category)';
      byCat[c] = (byCat[c] || 0) + B[n];
    });
    var catShare = {};
    keys(byCat).forEach(function (c) { catShare[c] = sB > 0 ? byCat[c] / sB : 0; });
    var used = names.filter(function (n) { return B[n] > 0; });
    return { B: B, sumB: sB, share: share, byCat: byCat, catShare: catShare, G: G, h: hS, hWeighted: hW,
             usedBeneficiaries: used, covered: sB / 100, lostPct: 100 - sB,   // % of the group priority lost because groups have no beneficiary profile
             groupsWithoutProfile: P.groups.filter(function (x, i) { return sum(keys(x.profile || {}).map(function (k) { return N(x.profile[k]); })) <= 0; })
                                         .map(function (x) { return x.name; }) };
  };

  // ---------------------------------------------------------------- Tier 3: attributes (Table B-2, Figures 7 and 8)
  E.tier3 = function (P, t2) {
    var A = {}, C = {}, byBen = {};
    P.attrList.forEach(function (n) { A[n] = 0; });
    var lostBen = [], lost = 0;
    keys(t2.B).forEach(function (bn) {
      var prof = (P.attrProfiles || {})[bn];
      var ps = prof ? sum(keys(prof).map(function (a) { return Math.max(0, N(prof[a])); })) : 0;
      if (t2.B[bn] > 0 && ps <= 0) { lostBen.push(bn); lost += t2.B[bn]; }
      if (!prof) return;
      C[bn] = {};
      keys(prof).forEach(function (an) {
        var q = N(prof[an]);
        if (q <= 0) return;
        C[bn][an] = t2.sumB > 0 ? q * t2.B[bn] / t2.sumB : 0;  // C_ba
        A[an] = (A[an] || 0) + C[bn][an];
      });
    });
    var names = keys(A), sA = sum(names.map(function (n) { return A[n]; }));
    var share = {}, byCat = {};
    names.forEach(function (n) {
      share[n] = sA > 0 ? A[n] / sA : 0;
      var c = P.attrCat[n] || '(unknown category)';
      byCat[c] = (byCat[c] || 0) + A[n];
    });
    var catShare = {};
    keys(byCat).forEach(function (c) { catShare[c] = sA > 0 ? byCat[c] / sA : 0; });
    var usedNoProfile = [];
    keys(P.attrProfiles || {}).forEach(function (bn) { if (!(t2.B[bn] > 0)) usedNoProfile.push(bn); });
    return { A: A, sumA: sA, share: share, byCat: byCat, catShare: catShare, C: C,
             lostBeneficiaries: lostBen, lostPct: t2.sumB > 0 ? 100 * lost / t2.sumB : 0,
             unusedProfiles: usedNoProfile };
  };

  // ---------------------------------------------------------------- Table C-3 and shared interest
  E.tableC3 = function (P, t1, t2, t3, opts) {
    opts = opts || {};
    var hh = opts.hMode === 'weighted' ? t2.hWeighted : t2.h;
    var attrs = keys(t3.A).filter(function (a) { return t3.A[a] > 0; });
    attrs.sort(function (a, b) { return Math.abs(t3.A[a] - t3.A[b]) < EPS ? 0 : (t3.A[b] - t3.A[a]); });
    var cell = {}, total = {}, ng = P.groups.length;
    attrs.forEach(function (a) {
      cell[a] = [];
      for (var g = 0; g < ng; g++) {
        var s = 0;
        keys(hh[g] || {}).forEach(function (bn) {
          var cb = t3.C[bn];
          if (cb && cb[a]) s += hh[g][bn] * cb[a];
        });
        cell[a].push(s);
      }
      total[a] = sum(cell[a]);
    });
    var groupTotal = [];
    for (var g = 0; g < ng; g++) groupTotal.push(sum(attrs.map(function (a) { return cell[a][g]; })));
    return { attrs: attrs, groups: t1.names, cell: cell, total: total, groupTotal: groupTotal };
  };
  // effective number of groups and classification (shared-interest classes)
  E.sharedInterest = function (values, names, thr) {
    thr = thr || { shared: 3, concentrated: 0.7, specific: 0.5 };
    var tot = sum(values);
    if (!(tot > 0)) return { total: 0, shares: values.map(function () { return 0; }), neff: 0, cls: 'none', top: [] };
    var shares = values.map(function (v) { return v / tot; });
    var idx = orderDesc(values.length, function (i) { return shares[i]; });
    var neff = 1 / sum(shares.map(function (s) { return s * s; }));
    var top1 = shares[idx[0]], top2 = idx.length > 1 ? shares[idx[1]] : 0;
    var cls = top1 >= thr.specific ? 'Stakeholder-specific'
      : (top1 + top2 >= thr.concentrated ? 'Concentrated (2 stakeholder groups)' : (neff >= thr.shared ? 'Shared' : 'Partly shared'));
    return { total: tot, shares: shares, neff: neff, cls: cls, topShare: top1, top2Share: top1 + top2,
             top: idx.slice(0, 3).map(function (i) { return { name: names[i], share: shares[i], value: values[i] }; }) };
  };
  E.c3Classification = function (c3, thr) {
    var out = {};
    c3.attrs.forEach(function (a) { out[a] = E.sharedInterest(c3.cell[a], c3.groups, thr); });
    return out;
  };

  // ---------------------------------------------------------------- tables B-1 / B-2 (sorted lists)
  function sortedRows(rows) { // rows: [{name, category, value}], sorted by value desc, ties keep order
    var idx = orderDesc(rows.length, function (i) { return rows[i].value; });
    var tot = sum(rows.map(function (r) { return r.value; }));
    return idx.map(function (i, k) {
      var r = rows[i];
      return { rank: k + 1, name: r.name, category: r.category, value: r.value, share: tot > 0 ? r.value / tot : 0 };
    });
  }
  E.tableB1 = function (P, t2, level) { // level 'category' or 'sub'
    if (level === 'category') {
      return sortedRows(catOrder(P.benList, P.benCat).concat(keys(t2.byCat).filter(function (c) { return catOrder(P.benList, P.benCat).indexOf(c) < 0; }))
        .map(function (c) { return { name: c, category: c, value: t2.byCat[c] || 0 }; }).filter(function (r) { return r.value > 0; }));
    }
    return sortedRows(keys(t2.B).filter(function (n) { return t2.B[n] > 0; })
      .map(function (n) { return { name: n, category: P.benCat[n] || '(unknown category)', value: t2.B[n] }; }));
  };
  E.tableB2 = function (P, t3, level) {
    if (level === 'category') {
      return sortedRows(catOrder(P.attrList, P.attrCat).concat(keys(t3.byCat).filter(function (c) { return catOrder(P.attrList, P.attrCat).indexOf(c) < 0; }))
        .map(function (c) { return { name: c, category: c, value: t3.byCat[c] || 0 }; }).filter(function (r) { return r.value > 0; }));
    }
    return sortedRows(keys(t3.A).filter(function (n) { return t3.A[n] > 0; })
      .map(function (n) { return { name: n, category: P.attrCat[n] || '(unknown category)', value: t3.A[n] }; }));
  };
  // Figure 7: attribute x beneficiary category contributions (weighted values grouped by the beneficiary category)
  E.fig7 = function (P, t2, t3) {
    var out = {};
    keys(t3.C).forEach(function (bn) {
      var bc = P.benCat[bn] || '(unknown category)';
      keys(t3.C[bn]).forEach(function (an) {
        out[an] = out[an] || {};
        out[an][bc] = (out[an][bc] || 0) + t3.C[bn][an];
      });
    });
    return out;
  };

  // one call for everything
  E.analyze = function (P, opts) {
    var t1 = E.tier1(P), t2 = E.tier2(P, t1), t3 = E.tier3(P, t2), c3 = E.tableC3(P, t1, t2, t3, opts);
    return { t1: t1, t2: t2, t3: t3, c3: c3, opts: opts || {} };
  };

  // ---------------------------------------------------------------- 3D SES axes
  // level = { y:'category'|'sub', z:'category'|'sub' }; returns {X:[], Y:[], Z:[], yBands:[], zBands:[]}
  function buildAxis(list, catOf, val, share, level) {
    var used = list.filter(function (n) { return val[n] > 0; });
    var cats = catOrder(used, catOf);
    var ctot = {};
    cats.forEach(function (c) { ctot[c] = sum(used.filter(function (n) { return catOf[n] === c; }).map(function (n) { return val[n]; })); });
    var corder = orderDesc(cats.length, function (i) { return ctot[cats[i]]; }).map(function (i) { return cats[i]; });
    var items = [], bands = [], cum = 0, tot = sum(used.map(function (n) { return val[n]; }));
    corder.forEach(function (c) {
      var subs = used.filter(function (n) { return catOf[n] === c; });
      subs = orderDesc(subs.length, function (i) { return val[subs[i]]; }).map(function (i) { return subs[i]; });
      var bandMin = cum;
      if (level === 'category') {
        var s = tot > 0 ? ctot[c] / tot : 0;
        items.push({ name: c, category: c, level: 'category', value: ctot[c], share: s, min: cum, max: cum + s, members: subs });
        cum += s;
      } else {
        subs.forEach(function (n) {
          var s2 = tot > 0 ? val[n] / tot : 0;
          items.push({ name: n, category: c, level: 'sub', value: val[n], share: s2, min: cum, max: cum + s2, members: [n] });
          cum += s2;
        });
      }
      bands.push({ category: c, min: bandMin, max: cum, share: cum - bandMin });
    });
    if (items.length) items[items.length - 1].max = Math.abs(items[items.length - 1].max - 1) < 1e-9 ? 1 : items[items.length - 1].max;
    return { items: items, bands: bands };
  }
  E.axes = function (P, res, level) {
    level = level || { y: 'category', z: 'category' };
    var t1 = res.t1, t2 = res.t2, t3 = res.t3, X = [], cum = 0;
    var idx = orderDesc(t1.names.length, function (i) { return t1.R[i]; });
    idx.forEach(function (i) {
      var s = t1.share[i];
      X.push({ name: t1.names[i], index: i, level: 'group', value: t1.R[i], share: s, min: cum, max: cum + s, rank: t1.rank[i], tier: t1.tier[i], members: [t1.names[i]] });
      cum += s;
    });
    var Y = buildAxis(P.benList.concat(keys(t2.B).filter(function (n) { return P.benList.indexOf(n) < 0; })), P.benCat, t2.B, t2.share, level.y);
    var Z = buildAxis(P.attrList.concat(keys(t3.A).filter(function (n) { return P.attrList.indexOf(n) < 0; })), P.attrCat, t3.A, t3.share, level.z);
    var out = { level: level, X: X, Y: Y.items, Z: Z.items, yBands: Y.bands, zBands: Z.bands };
    out.checks = E.checkAxes(out);
    return out;
  };
  E.checkAxes = function (ax) {
    var res = [];
    [['X', ax.X], ['Y', ax.Y], ['Z', ax.Z]].forEach(function (p) {
      var it = p[1], ok = it.length > 0 && Math.abs(it[it.length - 1].max - 1) < 1e-9 && Math.abs(sum(it.map(function (x) { return x.share; })) - 1) < 1e-9;
      res.push({ axis: p[0], ok: ok, n: it.length, end: it.length ? it[it.length - 1].max : 0 });
    });
    return res;
  };
  E.findItem = function (axItems, name) {
    for (var i = 0; i < axItems.length; i++) if (axItems[i].name === name) return i;
    return -1;
  };

  // volume of the grid cell (independence assumption) and linked share (what really flows through the combination)
  E.cellInfo = function (P, res, ax, ix, iy, iz, opts) {
    opts = opts || {};
    var hh = opts.hMode === 'weighted' ? res.t2.hWeighted : res.t2.h;
    var gx = ax.X[ix], by = ax.Y[iy], az = ax.Z[iz];
    var linked = 0;
    by.members.forEach(function (bn) {
      var h = 0;
      (gx.indices || [gx.index]).forEach(function (gi) { h += (hh[gi] || {})[bn] || 0; });
      if (!h || !res.t3.C[bn]) return;
      az.members.forEach(function (an) { linked += h * (res.t3.C[bn][an] || 0); });
    });
    linked /= 100;
    function top3(members, valFn) {
      var m = members.filter(function (n) { return valFn(n) > 0; });
      var tot = sum(m.map(valFn));
      return orderDesc(m.length, function (i) { return valFn(m[i]); }).slice(0, 3).map(function (i) { return { name: m[i], value: valFn(m[i]), shareInItem: tot > 0 ? valFn(m[i]) / tot : 0 }; });
    }
    return { group: gx.name, benItem: by.name, attrItem: az.name,
             volume: gx.share * by.share * az.share, linked: linked,
             topBeneficiaries: top3(by.members, function (n) { return res.t2.B[n] || 0; }),
             topAttributes: top3(az.members, function (n) { return res.t3.A[n] || 0; }) };
  };
  // all cells of the linked-share array (for the inspector or heat map): sum over cells = covered fraction
  E.linkedTotal = function (P, res, ax, opts) {
    var s = 0;
    for (var i = 0; i < ax.X.length; i++) for (var j = 0; j < ax.Y.length; j++) for (var k = 0; k < ax.Z.length; k++) s += E.cellInfo(P, res, ax, i, j, k, opts).linked;
    return s;
  };

  // ---------------------------------------------------------------- Alternatives: decision matrix X, Y, Z, L
  // alt = { name, code, description, X:[{target, rating, grade, evidence, indicator, source}], Y:[...], Z:[...] }
  E.RATINGS = [{ value: 1, label: 'Direct target' }, { value: 0.67, label: 'Strong co-benefit' },
               { value: 0.33, label: 'Moderate co-benefit' }, { value: 0.11, label: 'Minimal effect' }, { value: 0, label: 'No effect' }];
  E.evaluateAlternative = function (P, res, ax, alt, opts) {
    opts = opts || {};
    var hh = opts.hMode === 'weighted' ? res.t2.hWeighted : res.t2.h;
    var out = { code: alt.code, name: alt.name, errors: [], idx: { X: [], Y: [], Z: [] }, sum: { X: 0, Y: 0, Z: 0 }, share: { X: 0, Y: 0, Z: 0 } };
    var axName = { X: ax.X, Y: ax.Y, Z: ax.Z }, a, k;
    ['X', 'Y', 'Z'].forEach(function (A) {
      (alt[A] || []).forEach(function (t) {
        var i = E.findItem(axName[A], t.target);
        if (i < 0) { out.errors.push(A + ': "' + t.target + '" is not an item of the axis'); return; }
        var r = N(t.rating);
        out.idx[A].push(i);
        out.sum[A] += axName[A][i].share * r;
        out.share[A] += axName[A][i].share;
      });
    });
    // cells = all combinations of the targets
    var cells = [], vol = 0;
    out.idx.X.forEach(function (i) { out.idx.Y.forEach(function (j) { out.idx.Z.forEach(function (l) {
      var v = ax.X[i].share * ax.Y[j].share * ax.Z[l].share;
      cells.push({ x: i, y: j, z: l, volume: v, key: i + ',' + j + ',' + l });
      vol += v;
    }); }); });
    out.cells = cells; out.volume = vol;
    // bounding box (box volume)
    function mm(A) {
      var it = out.idx[A].map(function (i) { return axName[A][i]; });
      return it.length ? [Math.min.apply(null, it.map(function (x) { return x.min; })), Math.max.apply(null, it.map(function (x) { return x.max; }))] : [0, 0];
    }
    out.box = { X: mm('X'), Y: mm('Y'), Z: mm('Z') };
    out.boxVolume = (out.box.X[1] - out.box.X[0]) * (out.box.Y[1] - out.box.Y[0]) * (out.box.Z[1] - out.box.Z[0]);
    // linkage L: sum over the target beneficiaries (subcategories inside the chosen items) of h x C / 100
    var tg = out.idx.X.map(function (i) { return ax.X[i].index; });
    var benSubs = [], attSubs = [];
    out.idx.Y.forEach(function (j) { ax.Y[j].members.forEach(function (n) { if (benSubs.indexOf(n) < 0) benSubs.push(n); }); });
    out.idx.Z.forEach(function (l) { ax.Z[l].members.forEach(function (n) { if (attSubs.indexOf(n) < 0) attSubs.push(n); }); });
    var parts = [], L = 0;
    benSubs.forEach(function (bn) {
      var h = 0, C = 0;
      tg.forEach(function (gi) { h += (hh[gi] || {})[bn] || 0; });
      attSubs.forEach(function (an) { C += ((res.t3.C[bn] || {})[an]) || 0; });
      parts.push({ beneficiary: bn, h: h, C: C, hC: h * C });
      L += h * C;
    });
    out.Lparts = parts;
    out.L = L / 100;
    out.criteria = { X: out.sum.X, Y: out.sum.Y, Z: out.sum.Z, L: out.L };
    return out;
  };
  // target-profile connections of an alternative (variable number of targets per axis):
  // a cell (group g, beneficiary b, attribute a) is connected when g holds b (p_gb > 0) AND b values a (q_ba > 0).
  E.connections = function (P, res, ax, ev) {
    var gs = ev.idx.X.map(function (i) { return ax.X[i]; }), bs = ev.idx.Y.map(function (i) { return ax.Y[i]; }), as = ev.idx.Z.map(function (i) { return ax.Z[i]; });
    function p(g, b) { var s = 0; b.members.forEach(function (bn) { s += N(((P.groups[g.index].profile) || {})[bn]); }); return s; }
    function hh(g, b) { var s = 0; b.members.forEach(function (bn) { s += ((res.t2.h[g.index] || {})[bn]) || 0; }); return s; }
    function q(b, a) { var s = 0; b.members.forEach(function (bn) { a.members.forEach(function (an) { s += N(((P.attrProfiles || {})[bn] || {})[an]); }); }); return s; }
    function cc(b, a) { var s = 0; b.members.forEach(function (bn) { a.members.forEach(function (an) { s += ((res.t3.C[bn] || {})[an]) || 0; }); }); return s; }
    var gb = [], ba = [], cells = [], cnt = { X: {}, Y: {}, Z: {} };
    gs.forEach(function (g) { bs.forEach(function (b) { gb.push({ group: g.name, ben: b.name, p: p(g, b), h: hh(g, b) }); }); });
    bs.forEach(function (b) { as.forEach(function (a) { ba.push({ ben: b.name, attr: a.name, q: q(b, a), C: cc(b, a) }); }); });
    gs.forEach(function (g) { bs.forEach(function (b) { as.forEach(function (a) {
      var ok = p(g, b) > 0 && q(b, a) > 0;
      cells.push({ x: ax.X.indexOf(g), y: ax.Y.indexOf(b), z: ax.Z.indexOf(a), connected: ok });
      if (ok) { cnt.X[g.name] = (cnt.X[g.name] || 0) + 1; cnt.Y[b.name] = (cnt.Y[b.name] || 0) + 1; cnt.Z[a.name] = (cnt.Z[a.name] || 0) + 1; }
    }); }); });
    var un = { X: [], Y: [], Z: [] };
    gs.forEach(function (g) { if (cnt.X[g.name]) return; var holds = bs.some(function (b) { return p(g, b) > 0; });
      un.X.push({ name: g.name, reason: holds ? 'it holds targeted beneficiaries, but none of them values a targeted environmental attribute' : 'its beneficiary profile contains none of the targeted beneficiaries' }); });
    bs.forEach(function (b) { if (cnt.Y[b.name]) return; var held = gs.some(function (g) { return p(g, b) > 0; });
      un.Y.push({ name: b.name, reason: held ? 'it is held by a targeted group, but it values none of the targeted environmental attributes' : 'no targeted group holds it' }); });
    as.forEach(function (a) { if (cnt.Z[a.name]) return; var valued = bs.some(function (b) { return q(b, a) > 0; });
      un.Z.push({ name: a.name, reason: valued ? 'it is valued only by targeted beneficiaries that no targeted group holds' : 'none of the targeted beneficiaries values it' }); });
    var nconn = cells.filter(function (c) { return c.connected; }).length;
    return { gb: gb, ba: ba, cells: cells, nConnected: nconn, nCells: cells.length, unconnected: un };
  };
  E.decisionMatrix = function (evals) {
    return evals.map(function (e) { return [e.criteria.X, e.criteria.Y, e.criteria.Z, e.criteria.L]; });
  };
  E.CRITERIA4 = ['Stakeholder support', 'Beneficiaries participation', 'Environmental impact', 'Feasibility'];   // criteria of the decision matrix (axes X, Y, Z and the linkage L are internal names)
  // overlap of two cell collections and shared targets
  E.overlap = function (ea, eb, alta, altb) {
    var set = {}, vol = 0, n = 0, i;
    ea.cells.forEach(function (c) { set[c.key] = true; });
    eb.cells.forEach(function (c) { if (set[c.key]) { vol += c.volume; n++; } });
    var shared = { X: 0, Y: 0, Z: 0 };
    ['X', 'Y', 'Z'].forEach(function (A) {
      shared[A] = ea.idx[A].filter(function (i2) { return eb.idx[A].indexOf(i2) >= 0; }).length;
    });
    var bx = 1, boxVol = 0;
    var okBox = true, lens = ['X', 'Y', 'Z'].map(function (A) {
      var lo = Math.max(ea.box[A][0], eb.box[A][0]), hi = Math.min(ea.box[A][1], eb.box[A][1]);
      if (hi <= lo) okBox = false;
      return hi - lo;
    });
    if (okBox) boxVol = lens[0] * lens[1] * lens[2];
    return { code: ea.code + ' & ' + eb.code, volume: vol, cells: n, shared: shared, sharedTargets: shared.X + shared.Y + shared.Z, boxOverlapVolume: boxVol };
  };
  E.allOverlaps = function (evals) {
    var out = [];
    for (var i = 0; i < evals.length; i++) for (var j = i + 1; j < evals.length; j++) out.push(E.overlap(evals[i], evals[j]));
    return out;
  };
  // checks of Stage 4
  E.MIN_TARGETS = 2; E.MAX_TARGETS = 5;
  var AXWORD = { X: 'stakeholder groups', Y: 'beneficiary subcategories', Z: 'environmental attribute subcategories' };
  E.checkAlternatives = function (alts, ax, evals) {
    var msgs = [];
    function add(sev, id, msg, fix) { msgs.push({ severity: sev, id: id, msg: msg, fix: fix || '' }); }
    var codes = {};
    function lab(i) { var c = String(alts[i].code || '').trim(); return 'Alternative ' + (i + 1) + (c ? ' (' + c + ')' : ''); }
    alts.forEach(function (a, i) {
      var c = String(a.code || '').trim();
      if (!/^[A-Za-z&]{2,5}$/.test(c)) add('error', 'code_format', lab(i) + ': the code "' + c + '" must have 2 to 5 letters.', 'Type a short code of 2 to 5 letters (the & sign is allowed, for example E&RH).');
      var k = c.toUpperCase();
      if (codes[k]) add('error', 'code_unique', lab(i) + ': the code "' + c + '" is already used by another alternative.', 'Give each alternative its own code.');
      codes[k] = true;
      ['X', 'Y', 'Z'].forEach(function (A) {
        var slots = (a[A] || []).length, t = (a[A] || []).map(function (x) { return x.target; }).filter(Boolean);
        if (t.length < E.MIN_TARGETS) add('error', 'targets_missing', lab(i) + ': pick at least ' + E.MIN_TARGETS + ' targets on axis ' + A + ' (now ' + t.length + ').', 'Choose the missing targets in the drop-down menus (' + E.MIN_TARGETS + ' to ' + E.MAX_TARGETS + ' per axis, 3 recommended).');
        else if (slots > t.length) add('error', 'targets_missing', lab(i) + ': ' + (slots - t.length) + ' of the ' + slots + ' target menus on axis ' + A + ' are still empty.', 'Choose a target in every menu, or reduce the number of targets on this axis.');
        if (t.length > E.MAX_TARGETS) add('error', 'targets_toomany', lab(i) + ': ' + t.length + ' targets on axis ' + A + ', the maximum is ' + E.MAX_TARGETS + '.', 'Remove targets.');
        var d = t.filter(function (x, j) { return t.indexOf(x) !== j; });
        if (d.length) add('error', 'targets_duplicate', lab(i) + ': "' + d[0] + '" is picked ' + t.filter(function (x) { return x === d[0]; }).length + ' times on axis ' + A + '.', 'Pick different targets on each axis (no target twice).');
      });
    });
    ['X', 'Y', 'Z'].forEach(function (A) {
      var n0 = ax && ax[A] ? ax[A].length : 99;
      if (n0 <= 3 && alts.length > 1) add('warn', 'axis_too_small', 'Axis ' + A + ' has only ' + n0 + ' items, so every alternative must use all of them and alternatives cannot differ on this axis.', 'This FST project has too few items on this axis; add stakeholder groups, beneficiaries or environmental attributes in the FEGS Scoping Tool and upload the file again.');
    });
    for (var i = 0; i < alts.length; i++) for (var j = i + 1; j < alts.length; j++) {
      ['X', 'Y', 'Z'].forEach(function (A) {
        var ti = (alts[i][A] || []).map(function (x) { return x.target; }).filter(Boolean), tj = (alts[j][A] || []).map(function (x) { return x.target; }).filter(Boolean);
        var dI = ti.filter(function (x) { return tj.indexOf(x) < 0; }), dJ = tj.filter(function (x) { return ti.indexOf(x) < 0; });
        var diff = Math.max(dI.length, dJ.length), n = ax && ax[A] ? ax[A].length : 99;
        if (!ti.length || !tj.length) return;
        // need scales with the number of targets: 2 for alternatives with 3 or more targets, 1 when one of them has only 2 targets; never more than the axis can offer
        var need = Math.max(0, Math.min(2, Math.min(ti.length, tj.length) - 1, n - Math.max(ti.length, tj.length)));
        if (diff < need) add('error', 'alternatives_similar', lab(i) + (dI.length ? ' has ' + dI.join(', ') : '') + ', ' + lab(j) + (dJ.length ? ' has ' + dJ.join(', ') : '') + ': ' + diff + ' difference(s) on axis ' + A + '; at least ' + need + ' needed. ' + lab(i) + ' and ' + lab(j) + ' differ by only ' + diff + ' target(s) on axis ' + A + '. Alternatives must differ by at least 2 targets on each axis (1 when one of them has only 2 targets on that axis; fewer when the axis has too few items). Axis ' + A + ' has ' + n + ' items, so at least ' + need + ' ' + (need === 1 ? 'is' : 'are') + ' required.', 'Change at least ' + (need - diff) + ' target(s) so that the two alternatives do not target almost the same ' + AXWORD[A] + '.');
      });
    }
    alts.forEach(function (a, ai) {
      ['X', 'Y', 'Z'].forEach(function (A) {
        (a[A] || []).forEach(function (t) {
          if (!t.evidence || !String(t.evidence).trim()) add('error', 'evidence_missing', lab(ai) + ', ' + A + ' target "' + t.target + '": the evidence text is empty.', 'Write the dataset, value or reasoning that supports the effect rating.');
        });
      });
    });
    if (evals && evals.length > 1) {
      var M = E.decisionMatrix(evals);
      for (var c = 0; c < 4; c++) {
        var col = M.map(function (r) { return r[c]; }), mx = Math.max.apply(null, col), mn = Math.min.apply(null, col);
        if (!(mx > 0) || (mx - mn) < 0.05 * mx) add('warn', 'criterion_no_separation', 'The criterion ' + E.CRITERIA4[c] + ' does not separate the alternatives (max - min = ' + (mx - mn).toFixed(4) + ' is below 5% of the maximum ' + mx.toFixed(4) + ').', 'Review the effect ratings or choose targets that make the alternatives differ on this criterion.');
      }
      evals.forEach(function (e, i) {
        var dom = true;
        evals.forEach(function (o, j) { if (i === j) return; var ge = true, gt = false; for (var c2 = 0; c2 < 4; c2++) { if (M[i][c2] < M[j][c2] - EPS) ge = false; if (M[i][c2] > M[j][c2] + EPS) gt = true; } if (!(ge && gt)) dom = false; });
        if (dom) add('warn', 'dominates', lab(i) + ' is at least as good as every other alternative on all four criteria and better on at least one. It dominates, so the decision is obvious and the MCDA adds little.', 'Change targets or ratings so that each alternative is best on at least one criterion, or explain in your report why one alternative dominates. Check whether the ratings of ' + e.code + ' are too generous.');
      });
    }
    return msgs;
  };
  E.topTargetedGroup = function (ev, ax) { // highest R among the target groups
    var best = -1, bi = -1;
    ev.idx.X.forEach(function (i) { if (ax.X[i].value > best) { best = ax.X[i].value; bi = i; } });
    return bi < 0 ? null : ax.X[bi];
  };
  // one synthetic member per alternative: its highest-R target group that has not been taken yet (distinct groups)
  E.topTargetedGroups = function (evals, ax) {
    var taken = {}, out = [];
    evals.forEach(function (ev) {
      var cand = ev.idx.X.slice().sort(function (a, b) { return ax.X[b].value - ax.X[a].value || a - b; });
      for (var i = 0; i < cand.length; i++) if (!taken[cand[i]]) { taken[cand[i]] = true; out.push(ax.X[cand[i]]); return; }
    });
    return out;
  };

  // ---------------------------------------------------------------- AHP
  E.SAATY = [1 / 9, 1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  E.RI = { 1: 0, 2: 0, 3: 0.58, 4: 0.90, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.46, 10: 1.49 };
  E.PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]; // XY XZ XL YZ YL ZL
  E.PAIR_LABELS = ['Stakeholder support vs Beneficiaries participation', 'Stakeholder support vs Environmental impact', 'Stakeholder support vs Feasibility', 'Beneficiaries participation vs Environmental impact', 'Beneficiaries participation vs Feasibility', 'Environmental impact vs Feasibility'];
  E.clip19 = function (x) { return Math.min(9, Math.max(1 / 9, x)); };
  E.nearestSaaty = function (r) {
    if (!(r > 0)) return 1 / 9;
    r = E.clip19(r);
    var best = 1, bd = Infinity, lr = Math.log(r);
    E.SAATY.forEach(function (s) { var d = Math.abs(Math.log(s) - lr); if (d < bd - 1e-12) { bd = d; best = s; } });
    return best;
  };
  E.matrixFromJudgments = function (j6) {
    var M = [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]];
    E.PAIRS.forEach(function (p, k) { M[p[0]][p[1]] = j6[k]; M[p[1]][p[0]] = 1 / j6[k]; });
    return M;
  };
  E.ahpWeights = function (M) { // geometric-mean (row) method; lambda_max from A w
    var n = M.length, g = M.map(geomean), s = sum(g), w = g.map(function (x) { return x / s; });
    var lam = 0, i, j;
    for (i = 0; i < n; i++) { var aw = 0; for (j = 0; j < n; j++) aw += M[i][j] * w[j]; lam += aw / w[i]; }
    lam /= n;
    var ci = n > 1 ? (lam - n) / (n - 1) : 0, ri = E.RI[n] || 0;
    return { w: w, gm: g, lambda: lam, ci: ci, ri: ri, cr: ri > 0 ? ci / ri : 0 };
  };
  // members: array of 6-judgment arrays; returns group judgments by geometric mean
  E.groupJudgments = function (members) {
    return E.PAIRS.map(function (_, k) { return geomean(members.map(function (m) { return m[k]; })); });
  };
  E.judgmentSpread = function (members) { // spread = max - min of ln(judgment) per pair; widest pair first
    var sp = E.PAIRS.map(function (_, k) {
      var l = members.map(function (m) { return Math.log(m[k]); });
      return Math.max.apply(null, l) - Math.min.apply(null, l);
    });
    var widest = 0;
    sp.forEach(function (v, k) { if (v > sp[widest] + 1e-12) widest = k; });
    return { spread: sp, widest: widest, widestLabel: E.PAIR_LABELS[widest] };
  };
  // ratio judgment of alternatives under one criterion , optional override matrix {i,j:value}
  E.altJudgments = function (perf, overrides) {
    var n = perf.length, M = [], i, j;
    for (i = 0; i < n; i++) { M.push([]); for (j = 0; j < n; j++) {
      var v;
      if (i === j) v = 1;
      else if (perf[i] === 0 && perf[j] === 0) v = 1;
      else if (perf[j] === 0) v = 9;
      else if (perf[i] === 0) v = 1 / 9;
      else v = E.clip19(perf[i] / perf[j]);
      M[i].push(v);
    } }
    if (overrides) keys(overrides).forEach(function (k) {
      var p = k.split(','), a = +p[0], b = +p[1], o = overrides[k];
      if (o > 0 && a !== b) { var v2 = E.clip19(o); M[a][b] = v2; M[b][a] = 1 / v2; }
    });
    return M;
  };
  // full AHP: matrix = decision matrix [alt][X,Y,Z,L]; weights w (4); returns local priorities and global priorities
  E.ahpSynthesis = function (matrix, w, overrides) {
    var n = matrix.length, local = [], crs = [], c, i, details = [];
    for (c = 0; c < 4; c++) {
      var perf = matrix.map(function (r) { return r[c]; });
      var M = E.altJudgments(perf, overrides && overrides[c]);
      var r = E.ahpWeights(M);
      local.push(r.w); crs.push(r.cr); details.push({ matrix: M, gm: r.gm, w: r.w, cr: r.cr, lambda: r.lambda });
    }
    var glob = [];
    for (i = 0; i < n; i++) { var s = 0; for (c = 0; c < 4; c++) s += w[c] * local[c][i]; glob.push(s); }
    var order = orderDesc(n, function (k) { return glob[k]; });
    var margin = n > 1 ? (glob[order[0]] - glob[order[1]]) / glob[order[0]] : 1;
    return { local: local, localCR: crs, global: glob, rank: rankOf(glob), best: order[0], margin: margin,
             verdict: margin < 0.05 ? 'Near tie' : 'Clear winner', details: details };
  };
  // member profile of a stakeholder group: group-specific decision matrix and stakes (see SPEC Stage 5)
  E.groupSpecificMatrix = function (P, res, ax, alts, evals, groupIndex, opts) {
    var g = P.groups[groupIndex], gname = g.name, prof = g.profile || {};
    var c3 = res.c3, gi = groupIndex;
    var interestTot = sum(c3.attrs.map(function (a) { return c3.cell[a][gi]; }));
    var matrix = alts.map(function (alt, k) {
      var ev = evals[k], row = [0, 0, 0, 0];
      (alt.X || []).forEach(function (t) { if (t.target === gname) row[0] += N(t.rating); });
      (alt.Y || []).forEach(function (t) {
        var j = E.findItem(ax.Y, t.target);
        if (j < 0) return;
        var p = 0; ax.Y[j].members.forEach(function (bn) { p += N(prof[bn]) / 100; });
        row[1] += p * N(t.rating);
      });
      (alt.Z || []).forEach(function (t) {
        var l = E.findItem(ax.Z, t.target);
        if (l < 0) return;
        var s = 0; ax.Z[l].members.forEach(function (an) { s += (c3.cell[an] ? c3.cell[an][gi] : 0); });
        row[2] += (interestTot > 0 ? s / interestTot : 0) * N(t.rating);
      });
      var Ls = 0;
      ev.Lparts.forEach(function (pt) { if (N(prof[pt.beneficiary]) > 0) Ls += pt.hC; });
      row[3] = Ls / 100;
      return row;
    });
    return matrix;
  };
  E.stakesFromMatrix = function (groupMatrix, overallMatrix) {
    var stakes = [];
    for (var c = 0; c < 4; c++) {
      var gs = groupMatrix.map(function (r) { return r[c]; }), os = overallMatrix.map(function (r) { return r[c]; });
      var gr = Math.max.apply(null, gs) - Math.min.apply(null, gs), or = Math.max.apply(null, os) - Math.min.apply(null, os);
      stakes.push(or > 0 ? gr / or : 0);
    }
    return stakes;
  };
  E.judgmentsFromStakes = function (st) {
    return E.PAIRS.map(function (p) {
      var a = st[p[0]], b = st[p[1]];
      if (a < EPS && b < EPS) return 1;
      if (b < EPS) return 9;
      if (a < EPS) return 1 / 9;
      return E.nearestSaaty(a / b);
    });
  };
  E.syntheticMember = function (P, res, ax, alts, evals, groupIndex, overallMatrix, opts) {
    var gm = E.groupSpecificMatrix(P, res, ax, alts, evals, groupIndex, opts);
    var st = E.stakesFromMatrix(gm, overallMatrix || E.decisionMatrix(evals));
    var j = E.judgmentsFromStakes(st);
    var r = E.ahpWeights(E.matrixFromJudgments(j));
    return { group: P.groups[groupIndex].name, groupIndex: groupIndex, matrix: gm, stakes: st, judgments: j, weights: r.w, cr: r.cr };
  };
  // pick groups that no alternative targets, in a seeded random order
  E.outsideGroups = function (P, alts, k, rng) {
    var targeted = {};
    alts.forEach(function (a) { (a.X || []).forEach(function (t) { targeted[t.target] = true; }); });
    var cand = [];
    P.groups.forEach(function (g, i) { if (!targeted[g.name]) cand.push(i); });
    return E.shuffle(cand, rng).slice(0, k);
  };

  // ---------------------------------------------------------------- TOPSIS
  E.topsis = function (X, w) { // all criteria are benefits
    var m = X.length, n = w.length, i, j;
    var norms = [];
    for (j = 0; j < n; j++) { var s = 0; for (i = 0; i < m; i++) s += X[i][j] * X[i][j]; norms.push(Math.sqrt(s)); }
    var R = X.map(function (row) { return row.map(function (v, j2) { return norms[j2] > 0 ? v / norms[j2] : 0; }); });
    var V = R.map(function (row) { return row.map(function (v, j2) { return w[j2] * v; }); });
    var best = [], worst = [];
    for (j = 0; j < n; j++) { var col = V.map(function (r) { return r[j]; }); best.push(Math.max.apply(null, col)); worst.push(Math.min.apply(null, col)); }
    var sp = V.map(function (r) { return Math.sqrt(sum(r.map(function (v, j2) { return (v - best[j2]) * (v - best[j2]); }))); });
    var sm = V.map(function (r) { return Math.sqrt(sum(r.map(function (v, j2) { return (v - worst[j2]) * (v - worst[j2]); }))); });
    var C = sp.map(function (a, i2) { return (a + sm[i2]) > 0 ? sm[i2] / (a + sm[i2]) : 0; });
    return { norms: norms, R: R, V: V, ideal: best, anti: worst, sp: sp, sm: sm, C: C, rank: rankOf(C),
             checks: { weightsSum: sum(w), minNorm: Math.min.apply(null, norms), cInRange: C.every(function (c) { return c >= -1e-12 && c <= 1 + 1e-12; }) } };
  };
  E.topsisStability = function (X, w) { // remove each criterion in turn (weights re-normalized)
    var base = E.topsis(X, w), out = [];
    for (var d = 0; d < w.length; d++) {
      var keep = [], k;
      for (k = 0; k < w.length; k++) if (k !== d) keep.push(k);
      var sw = sum(keep.map(function (j) { return w[j]; }));
      var X2 = X.map(function (r) { return keep.map(function (j) { return r[j]; }); });
      var w2 = keep.map(function (j) { return sw > 0 ? w[j] / sw : 0; });
      var t = E.topsis(X2, w2);
      out.push({ removed: d, C: t.C, rank: t.rank, sameRanking: t.rank.join() === base.rank.join(), sameWinner: t.rank.indexOf(1) === base.rank.indexOf(1) });
    }
    return { base: base, removal: out, stable: out.every(function (o) { return o.sameRanking; }) };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
  root.ENGINE = E;
})(typeof window !== 'undefined' ? window : this);

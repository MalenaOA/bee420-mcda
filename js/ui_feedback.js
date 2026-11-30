/* Task 10 feedback boxes (data/task10_feedback.js): one box per step in the right column, titled "Feedback for final report", with bold subtitles
   "Section #: ..." of the final report. Every bullet is {Task 10 prompt} + {original Task # prompt} = {merged improved recommendation};
   a BEE 420 student never sees the BEE 520 (graduate) wording. */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, esc = APP.esc, E = window.ENGINE, DB = window.TASK10 || { boxes: {} };

  function tokens() {
    var t = { project: 'your project', crit1: 'the top criterion', crit1pct: 'its share', grp1: 'the top stakeholder group', grp1res: 'its result', ben1: 'the top beneficiary category', ben1pct: 'its share', attr1: 'the top environmental attribute category', attr1pct: 'its share',
      attrsub1: 'the top environmental attribute', attrsub1res: 'its result', nNoInd: 'some', nT: 'all', nJ: 'some', nInd: 'all', lost: 'some', alt1: 'the preferred alternative' };
    try {
      var P = APP.project, res = APP.res;
      if (P && res) {
        var w = res.t1.w, bi = 0; w.forEach(function (x, i) { if (x > w[bi]) bi = i; });
        t.project = P.projectName;
        t.crit1 = P.criteria[bi].short || P.criteria[bi].name; t.crit1pct = APP.pct(res.t1.wShare[bi]) + '%';
        var gi = res.t1.rank.indexOf(1);
        t.grp1 = APP.gdisp(res.t1.names[gi]); t.grp1res = APP.num(res.t1.R[gi]);
        var b1 = E.tableB1(P, res.t2, 'category')[0], a1 = E.tableB2(P, res.t3, 'category')[0];
        t.ben1 = b1.name; t.ben1pct = APP.pct(b1.share) + '%'; t.attr1 = a1.name; t.attr1pct = APP.pct(a1.share) + '%';
        t.lost = APP.num(res.t2.lostPct, 1) + '%';
        var s1 = E.tableB2(P, res.t3, 'sub')[0]; t.attrsub1 = s1.name; t.attrsub1res = APP.num(s1.value);
      }
      if (S.alts && S.alts.length && APP.ahp) {
        var r = APP.ahp.ctx();
        if (r && S.done['5.4']) t.alt1 = r.evals[APP.ahp.synthesis(r).syn.best].name;
        if (APP.syncRatings) APP.syncRatings();
        var nt = 0, ni = 0, nn = 0, nj = 0;
        S.alts.forEach(function (a) { ['X', 'Y', 'Z'].forEach(function (A) { a[A].forEach(function (x) { if (x.target) { nt++; if (!x.nInd) nn++; } }); }); (a.inds || []).forEach(function (q) { if ((q.targets || []).length) { ni++; if (q.grade === 'J') nj++; } }); });
        if (nt) { t.nT = String(nt); t.nNoInd = String(nn); t.nInd = String(ni); t.nJ = String(nj); }
      }
    } catch (e) { /* fixed fallback text */ }
    return t;
  }
  function fill(s, t) { return s.replace(/\{(\w+)\}/g, function (m, k) { return t[k] !== undefined ? t[k] : m; }); }
  function bullets(sec, t) {
    var g = APP.is520();
    return sec.items.map(function (it) {
      var rec = fill(it.a, t) + (g && it.ga ? ' ' + fill(it.ga, t) : '');
      var q = g && it.qg ? it.qg : it.q;
      return q ? '{' + it.c + '} + {' + q + '} = {' + rec + '}' : '{' + it.c + '} = {' + rec + '}';
    });
  }
  function boxHtml(step, t) {
    var secs = DB.boxes[step] || [];
    if (!secs.length) return '';
    return '<section class="part fbbox" id="fb_' + step.replace('.', '_') + '"><h3>Feedback for final report</h3>' + secs.map(function (sec) {
      return '<h4 class="fbsub">' + esc(sec.sub) + '</h4><ul>' + bullets(sec, t).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
    }).join('') + '</section>';
  }
  APP.feedbackHtml = function (step) { return step === '8' ? '' : boxHtml(step, tokens()); };
  APP.feedbackText = function () {
    var t = tokens(), L = ['FEEDBACK FOR FINAL REPORT (each bullet is {Task 10 prompt} + {original Task # prompt} = {merged improved recommendation}; AHP, TOPSIS and comparison bullets have no earlier task: {Task 10 prompt} = {recommendation})', ''];
    Object.keys(DB.boxes).forEach(function (step) {
      DB.boxes[step].forEach(function (sec) {
        L.push(sec.sub + ' (shown in step ' + step + ')');
        bullets(sec, t).forEach(function (b) { L.push('  - ' + b); });
        L.push('');
      });
    });
    return L.join('\r\n');
  };
})();

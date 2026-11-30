/* Task 10 feedback boxes (data/task10_feedback.js): one box per final-report section in the right column, titled "Feedback for final report".
   Every bullet is {Task 10 content bullet} + {advice}; the last bullet is the "Visualization(s):" line of the section. */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, esc = APP.esc, E = window.ENGINE, DB = window.TASK10 || { sections: [] };

  function tokens() {
    var t = { project: 'your project', crit1: 'the top criterion', crit1pct: 'its share', grp1: 'the top stakeholder group', grp1res: 'its result', ben1: 'the top beneficiary category', ben1pct: 'its share', attr1: 'the top environmental attribute category', attr1pct: 'its share',
      attrsub1: 'the top environmental attribute', attrsub1res: 'its result', nNoInd: 'some', nT: 'all', nJ: 'some', nInd: 'all', lost: 'some', alt1: 'the preferred alternative', unc1: 'the inputs (scores, profiles and effect ratings)' };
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
        S.alts.forEach(function (a) { ['X', 'Y', 'Z'].forEach(function (A) { a[A].forEach(function (x) { if (x.target) { nt++; if (!x.nInd) nn++; } }); }); (a.inds || []).forEach(function (r) { if (r.target) { ni++; if (r.grade === 'J') nj++; } }); });
        if (nt) { t.nT = String(nt); t.nNoInd = String(nn); t.nInd = String(ni); t.nJ = String(nj); }
      }
    } catch (e) { /* fixed fallback text */ }
    return t;
  }
  function fill(s, t) { return s.replace(/\{(\w+)\}/g, function (m, k) { return t[k] ? '{' + t[k] + '}' : m; }); }
  function bullets(sec, t) {
    var out = sec.items.map(function (it) { return '{' + it.c + '} + {' + fill(it.a, t) + '}'; });
    if (sec.vis) out.push('{' + sec.vis.c + '} + {' + fill(sec.vis.a, t) + '}');
    return out;
  }
  function subtitle(sec) { return 'Section ' + sec.num + ': ' + sec.title; }
  function boxHtml(sec, t) {
    return '<section class="part fbbox" id="fb_' + sec.id + '"><h3>Feedback for final report<span class="sub">' + esc(subtitle(sec)) + '</span></h3><ul>' +
      bullets(sec, t).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul></section>';
  }
  APP.feedbackHtml = function (step) {
    if (step === '8') return '';
    var t = tokens();
    return DB.sections.filter(function (s) { return s.steps.indexOf(step) >= 0; }).map(function (s) { return boxHtml(s, t); }).join('');
  };
  APP.feedbackAllHtml = function () {
    var t = tokens();
    return DB.sections.map(function (s) { return boxHtml(s, t); }).join('');
  };
  APP.feedbackText = function () {
    var t = tokens(), L = ['FEEDBACK FOR FINAL REPORT (one box per final-report section; each bullet is {content of the final report} + {advice})', ''];
    DB.sections.forEach(function (s) {
      L.push(subtitle(s) + ' (shown in step' + (s.steps.length > 1 ? 's ' : ' ') + s.steps.join(', ') + ')');
      bullets(s, t).forEach(function (b) { L.push('  - ' + b); });
      L.push('');
    });
    return L.join('\r\n');
  };
})();

/* Feedback boxes (data/task10_feedback.js): one box per step in the right column, titled "Feedback for final report", with bold subtitles
   "Section N: title" of the final report and one line per item, copied exactly from change_lists/Reading box messages by steps.txt.
   BEE 420 students see the lines tagged BEE 420, BEE 520 students the lines tagged BEE 520. Step 4.1 has no box. */
(function () {
  'use strict';
  var APP = window.APP, esc = APP.esc, DB = window.TASK10 || { boxes: {} };

  function lines(sec) {
    var g = APP.is520();
    return sec.items.map(function (it) { return g ? it.g : it.a; }).filter(function (x) { return !!x; });
  }
  var DEFAULT_NAME_LINE = 'The FST file must be correct (project name, stakeholder groups, beneficiaries and ecosystem attributes) and uploaded in the zip file of your final report.';
  function defaultName() { var f = APP.state && APP.state.file; return !!(f && f.parsed && f.parsed.project && /^\s*new project\s*$/i.test(f.parsed.project.projectName || '')); }
  function lines1(sec, step) { var l = lines(sec); if (step === '1.1' && defaultName() && DB.boxes[step].indexOf(sec) === DB.boxes[step].length - 1) l.push(DEFAULT_NAME_LINE); return l; }
  function boxHtml(step) {
    var secs = (DB.boxes[step] || []).filter(function (sec) { return lines1(sec, step).length; });
    if (!secs.length) return '';
    return '<section class="part fbbox" id="fb_' + step.replace('.', '_') + '"><h3>Feedback for final report</h3>' + secs.map(function (sec) {
      return '<h4 class="fbsub">' + esc(sec.sub) + '</h4><ul>' + lines1(sec, step).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
    }).join('') + '</section>';
  }
  APP.feedbackHtml = function (step) { return boxHtml(step); };
  APP.feedbackText = function () {
    var L = ['FEEDBACK FOR FINAL REPORT', ''];
    Object.keys(DB.boxes).forEach(function (step) {
      DB.boxes[step].forEach(function (sec) {
        var ls = lines1(sec, step); if (!ls.length) return;
        L.push(sec.sub + ' (shown in step ' + step + ')');
        ls.forEach(function (b) { L.push('  - ' + b); });
        L.push('');
      });
    });
    return L.join('\r\n');
  };
})();

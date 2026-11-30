/* Stage 1: step 1.1 = project information (Task 1) and the FST project file (.fegs) upload with its checks, in one step. */
(function () {
  'use strict';
  var APP = window.APP, S = APP.state, T = window.TEXTS, esc = APP.esc, $ = APP.$;
  var LIM = { project: 80, member: 60, question: 500, boundary: 500 };

  function collect() {
    var i = S.info;
    i.course = $('sel_course') ? $('sel_course').value : i.course;
    i.nMembers = $('num_members') ? parseInt($('num_members').value, 10) || 0 : i.nMembers;
    var n = i.course === 'BEE 520' ? 1 : i.nMembers, m = [];
    for (var k = 1; k <= n; k++) { var e = $('member_' + k); m.push(e ? e.value.trim() : (i.members[k - 1] || '')); }
    i.members = m;
    ['project_name:project', 'decision_question:question', 'bound_spatial:spatial', 'bound_temporal:temporal', 'bound_functional:functional'].forEach(function (p) {
      var a = p.split(':'), e = $(a[0]); if (e) i[a[1]] = e.value.trim();
    });
  }
  function membersBox() {
    var i = S.info, box = $('members_box'), h = '';
    if (i.course === 'BEE 420') {
      h += '<label for="num_members">Number of team members (2 to 8)</label><select id="num_members">';
      for (var n = 2; n <= 8; n++) h += '<option value="' + n + '"' + (n === i.nMembers ? ' selected' : '') + '>' + n + '</option>';
      h += '</select>';
      for (var k = 1; k <= i.nMembers; k++) h += '<label for="member_' + k + '">Team member ' + k + ' (name)</label><input type="text" id="member_' + k + '" maxlength="' + LIM.member + '" value="' + esc(i.members[k - 1] || '') + '">';
    } else if (i.course === 'BEE 520') {
      h += '<label for="member_1">Your name</label><input type="text" id="member_1" maxlength="' + LIM.member + '" value="' + esc(i.members[0] || '') + '">';
    }
    box.innerHTML = h;
    if ($('num_members')) $('num_members').onchange = function () { collect(); var c = S.info.nMembers; S.info.members = S.info.members.slice(0, c); membersBox(); changed(); };
    box.querySelectorAll('input').forEach(function (e) { e.oninput = changed; });
  }
  function card() {
    var i = S.info, b = $('info_card'); if (!b) return;
    b.innerHTML = '<h4>Your entries so far</h4>' + APP.table('tbl_info_card', ['Item', 'Entered'], [['Course section', i.course || '(not chosen)'], [i.course === 'BEE 520' ? 'Student' : 'Team members', (i.members || []).filter(Boolean).join(', ') || '(none)'],
      ['Project name', (i.project || '(empty)') + ' (' + i.project.length + ' of ' + LIM.project + ' characters)'], ['Decision question', i.question || '(empty)'], ['Spatial boundary', i.spatial || '(empty)'], ['Temporal boundary', i.temporal || '(empty)'], ['Functional boundary', i.functional || '(empty)']]);
  }
  function changed() {
    collect(); card();
    if (S.done['1.1']) APP.invalidateFrom('1.1');
    if (APP.current === '1.1') { renderSummary(); APP.refresh(); }
  }

  var STEP_INFO = {
    show: function (el) {
      var i = S.info;
      el.innerHTML = '<div class="to-left" id="form_info"><label for="sel_course">Course section</label><select id="sel_course"><option value="">(choose)</option><option value="BEE 420"' + (i.course === 'BEE 420' ? ' selected' : '') + '>BEE 420</option><option value="BEE 520"' + (i.course === 'BEE 520' ? ' selected' : '') + '>BEE 520</option></select>' +
        '<div id="members_box"></div>' +
        '<label for="project_name">Project name (must be the same as the FST project file)</label><input type="text" id="project_name" maxlength="' + LIM.project + '" value="' + esc(i.project) + '">' +
        '<label for="decision_question">Decision question</label><textarea id="decision_question" maxlength="' + LIM.question + '">' + esc(i.question) + '</textarea>' +
        '<label for="bound_spatial">Spatial boundary</label><textarea id="bound_spatial" maxlength="' + LIM.boundary + '">' + esc(i.spatial) + '</textarea>' +
        '<label for="bound_temporal">Temporal boundary</label><textarea id="bound_temporal" maxlength="' + LIM.boundary + '">' + esc(i.temporal) + '</textarea>' +
        '<label for="bound_functional">Functional boundary</label><textarea id="bound_functional" maxlength="' + LIM.boundary + '">' + esc(i.functional) + '</textarea></div>' +
        '<div id="info_card"></div>';
      membersBox(); card();
      $('sel_course').onchange = function () { collect(); if (S.info.course === 'BEE 520') S.info.members = S.info.members.slice(0, 1); membersBox(); changed(); };
      ['project_name', 'decision_question', 'bound_spatial', 'bound_temporal', 'bound_functional'].forEach(function (id) { $(id).oninput = changed; });
    },
    checks: function () {
      var i = S.info, c = [], bad = 0;
      function err(msg, fix) { bad++; c.push({ severity: 'error', msg: msg, fix: fix }); }
      if (!i.course) err('Choose the course section.', 'Select BEE 420 or BEE 520.');
      if (i.course) {
        var names = i.members.filter(function (x) { return x; });
        if (i.course === 'BEE 420' && (i.nMembers < 2 || i.nMembers > 8)) err('The number of team members must be between 2 and 8.', 'Choose a number from 2 to 8.');
        if (names.length < (i.course === 'BEE 520' ? 1 : i.nMembers)) err('Every team member needs a name (' + names.length + ' of ' + (i.course === 'BEE 520' ? 1 : i.nMembers) + ' entered).', 'Type the missing name(s).');
        var low = names.map(function (x) { return x.toLowerCase(); });
        if (low.some(function (x, k) { return low.indexOf(x) !== k; })) err('Two members have the same name.', 'Use different names (add a last initial).');
      }
      if (i.project.length < 3) err('Project name: missing or shorter than 3 characters (a name needs at least 3 characters so that it can be matched with the FST file).', 'Type the project name.');
      if (i.project.length > LIM.project) err('Project name: ' + i.project.length + ' characters, the limit is ' + LIM.project + '.', 'Shorten the project name to at most ' + LIM.project + ' characters.');
      if (i.question.length < 15) err('Decision question: missing or shorter than 15 characters (a question needs about 15 characters to be a real sentence).', 'Write one sentence, for example "How should ... decide ... ?".');
      if (i.question.length > LIM.question) err('Decision question: ' + i.question.length + ' characters, the limit is ' + LIM.question + '.', 'Shorten the question to at most ' + LIM.question + ' characters.');
      [['spatial', 'Spatial'], ['temporal', 'Temporal'], ['functional', 'Functional']].forEach(function (p) {
        if (i[p[0]].length < 10) err(p[1] + ' boundary: missing or shorter than 10 characters (at least 10 characters so that it says something specific).', 'Describe the ' + p[0] + ' boundary of the decision.');
        if (i[p[0]].length > LIM.boundary) err(p[1] + ' boundary: ' + i[p[0]].length + ' characters, the limit is ' + LIM.boundary + '.', 'Shorten it to at most ' + LIM.boundary + ' characters.');
      });
      (i.members || []).forEach(function (m, k) { if (m.length > LIM.member) err('Member ' + (k + 1) + ' name: ' + m.length + ' characters, the limit is ' + LIM.member + '.', 'Shorten the name to at most ' + LIM.member + ' characters.'); });
      if (!bad) c.push({ severity: 'ok', msg: 'All required fields are filled (trimmed; length limits respected).' });
      if (i.question.length >= 15 && !/^how should\b/i.test(i.question)) c.push({ severity: 'warn', msg: 'The decision question does not start with "How should ...". The case study uses this form.', fix: 'Consider rewriting it as "How should [who decides] [what is decided] ...?". You may keep it if your instructor agrees.' });
      return c;
    },
    say: function () {
      var i = S.info, who = i.course === 'BEE 520' ? 'Student: ' + (i.members[0] || '') + '.' : 'Team members: ' + APP.list(i.members) + '.';
      return [APP.fill(T.say['1.1a'], { project: i.project, course: i.course, who: who }), 'Decision question: {' + i.question + '}'];
    }
  };

  // ------------------------------------------------------------- FST file
  var MISSING = ['weights_complete', 'weights_sum', 'groups_exist', 'scores_complete', 'profile_missing'];
  function loadText(name, text) {
    var parsed = FEGS.parse(text);
    S.file = { name: name, text: text, parsed: parsed };
    APP.project = parsed.project;
    APP.res = parsed.project.analysis || null;
    S.seed = ENGINE.hashString(text);
    APP.dirty = true;
    S.history = S.history || [];
    S.history.push({ file: name, checks: parsed.checks.filter(function (c) { return c.severity !== 'ok'; }).map(function (c) { return { step: c.step, sev: c.severity, msg: c.msg, fix: c.fix || '' }; }) });
    APP.invalidateFrom('1.1');
    S.rerunLine = ''; S.ahp.outside = null; S.ahp.outsideCustom = false; S.ahp.nOutside = 2; S.top.outside = null; S.top.custom = false; S.ui.cell = null; APP.axes = null;
    if (APP.current === '1.1') { renderSummary(); APP.refresh(); }
  }
  function renderSummary() {
    var f = S.file, el = $('summary_1_1'), nm = $('file_name');
    if (!el) return;
    if (nm) nm.textContent = f ? 'Loaded: ' + f.name : 'No file loaded';
    el.innerHTML = '';
    if (f && f.parsed.project.valid) {
      var p = f.parsed.project, st = p.stats, m = window.NESCS_MAP;
      var rows = [['Project name', p.projectName], ['FST version', p.version || '(not stated)'], ['Stakeholder groups', st.nGroups],
        ['Beneficiary categories used', st.benCategoriesUsed.length + ' of the ' + m.beneficiary_categories.length + ' beneficiary categories of the NESCS Plus classification'], ['Beneficiary subcategories used', st.nBenUsed + ' of the ' + m.beneficiary_subcategories.length + ' beneficiary subcategories of the NESCS Plus classification'],
        ['Environmental attribute categories used', st.attrCategoriesUsed.length + ' of the ' + m.attribute_categories.length + ' environmental attribute categories of the NESCS Plus classification'], ['Environmental attribute subcategories used', st.attrUsed.length + ' of the ' + m.attribute_subcategories.length + ' environmental attribute subcategories of the NESCS Plus classification']];
      el.innerHTML = APP.table('tbl_file_summary', ['Item', 'Value'], rows);
    }
  }
  // "Use the Tillamook example": the practice file (embedded in data/tillamook_fegs.js) goes through the same parser and checks as an upload
  var TILL_INFO = { question: 'How should the Tillamook partners choose a strategy that keeps the Burton-Fraser Road open while restoring tidal wetland habitat at the Tillamook River Wetlands?',
    spatial: 'The Tillamook River Wetlands site, the Burton-Fraser Road corridor and the adjacent reach of the Tillamook River.', temporal: 'Design and permitting now, monitoring for 20 years.',
    functional: 'Flood protection, road access, tidal wetland habitat and fish passage, farming and public access.' };
  function useTillamook() {
    var text = window.TILLAMOOK_FEGS, i = S.info;
    if (!text) return;
    i.course = 'BEE 420'; i.nMembers = 2; i.members = ['Tillamook example 1', 'Tillamook example 2'];
    i.question = TILL_INFO.question; i.spatial = TILL_INFO.spatial; i.temporal = TILL_INFO.temporal; i.functional = TILL_INFO.functional;
    loadText('tillamook_example.fegs', text);
    i.project = (APP.project && APP.project.projectName) || '';
    APP.rerenderShow();
  }
  var STEP_FILE = {
    show: function (el) {
      var f = S.file;
      el.innerHTML = '<div class="to-left" id="form_file"><label for="file_fegs">FST project file (.fegs)</label><input type="file" id="file_fegs" accept=".fegs,.json"> <span class="note" id="file_name"></span>' +
        '<p class="note">The file is read in your browser only. To replace it, choose another file (all later results are recalculated).</p><p><button type="button" id="btn_use_tillamook">Use the Tillamook example</button></p><p class="note">Loads the practice project of the class activity and fills in this step; you still confirm it. Files that you download from the website start with the name of your FST project.</p></div><div id="summary_1_1"></div>';
      $('file_fegs').onchange = function (e) {
        var file = e.target.files[0];
        if (!file) return;
        var r = new FileReader();
        r.onload = function () { loadText(file.name, String(r.result)); };
        r.onerror = function () { S.file = { name: file.name, text: '', parsed: FEGS.parse('') }; APP.project = null; APP.res = null; renderSummary(); APP.refresh(); };
        r.readAsText(file);
      };
      $('btn_use_tillamook').onclick = useTillamook;
      renderSummary();
    },
    checks: function () {
      var f = S.file;
      if (!f) return [{ severity: 'error', msg: 'No FST project file has been uploaded yet.', fix: 'Choose your saved .fegs file above.' }];
      var out = [], pc = f.parsed.checks;
      pc.forEach(function (c) { if (c.id === 'project_name' && /new project/i.test(f.parsed.project.projectName)) return; if (c.step === '1.1' || MISSING.indexOf(c.id) >= 0) out.push({ severity: c.severity, msg: c.msg, fix: c.fix }); });
      if (f.parsed.project.valid) {
        if (/^\s*new project\s*$/i.test(f.parsed.project.projectName)) out.push({ severity: 'error', msg: 'The project in the file still has the default name "New Project".', fix: 'Give the project a real name: type it above and in the FEGS Scoping Tool (Project name field, then Save Name), save the project (File > Save) and upload the file again.' });
        else if (FEGS.sameName(f.parsed.project.projectName, S.info.project)) out.push({ severity: 'ok', msg: 'The project name in the file matches the project name typed above.' });
        else out.push({ severity: 'error', msg: 'The project name in the file ("' + f.parsed.project.projectName + '") is not the same as the project name typed above ("' + S.info.project + '").',
          fix: 'Either rename the project in the FEGS Scoping Tool to "' + S.info.project + '", save and upload again, or correct the project name above.' });
      }
      return out;
    },
    say: function () {
      var p = APP.project, st = p.stats;
      return [APP.fill(T.say['1.1b'], { project: p.projectName, groups: st.nGroups, bcats: st.benCategoriesUsed.length, bsubs: st.nBenUsed, acats: st.attrCategoriesUsed.length, nbcats: window.NESCS_MAP.beneficiary_categories.length, nacats: window.NESCS_MAP.attribute_categories.length, asubs: st.attrUsed.length })];
    }
  };

  APP.steps['1.1'] = {
    show: function (el) {
      STEP_INFO.show(el);
      var w = document.createElement('div'); el.appendChild(w);
      STEP_FILE.show(w);
    },
    checks: function () { return STEP_INFO.checks().concat(STEP_FILE.checks()); },
    say: function () { return STEP_INFO.say().concat(STEP_FILE.say()); }
  };
})();

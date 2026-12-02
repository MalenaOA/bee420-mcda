/* BEE 420/520 FEGS website: reader and checker of FEGS Scoping Tool (FST 1.8.0) project files (.fegs, JSON).
   Classic script. Defines window.FEGS with:
     FEGS.parse(text)         -> { project, checks, blocking, summary }
     FEGS.canon(kind, name)   -> canonical FST 1.8.0 name or null (kind: beneficiary_subcategory, beneficiary_category,
                                 attribute_subcategory, attribute_category), uses window.NESCS_MAP (data/nescs_map.js)
     FEGS.sameName(a, b)      -> true when two project names match (case and spaces ignored)
     FEGS.stepStatus(checks, step) -> { errors, warnings, ok }
   Never throws: any odd or missing key produces a check message instead.
   The check messages are fixed text templates filled with names and numbers (no randomness, no LLM).
   Every check is { id, step, severity: 'ok'|'info'|'warn'|'error', msg, fix, items }.
   Steps: '1.1' (upload), '2.1' weights, '2.2' scores, '2.3' beneficiary profiles, '2.4' environmental attribute profiles. */
(function (root) {
  'use strict';
  var F = {};
  var NAMEMAP = function () { return root.NESCS_MAP || null; };

  F.CRITERIA_DEFAULT = [
    { key: 'magnitude', name: 'Magnitude & Probability of Impact', short: 'Impact' },
    { key: 'influence', name: 'Level of Influence', short: 'Influence' },
    { key: 'interest', name: 'Level of Interest', short: 'Interest' },
    { key: 'urgency', name: 'Urgency & Temporal Immediacy', short: 'Urgency' },
    { key: 'proximity', name: 'Proximity', short: 'Proximity' },
    { key: 'economic-interest', name: 'Economic Interest', short: 'Economic' },
    { key: 'rights', name: 'Rights', short: 'Rights' },
    { key: 'fairness', name: 'Fairness', short: 'Fairness' },
    { key: 'representation', name: 'Underrepresented & Underserved Groups', short: 'Underrepresented' }
  ];

  function norm(s) {
    return String(s === undefined || s === null ? '' : s).toLowerCase().replace(/&/g, 'and')
      .replace(/\(e\.g\..*?\)/g, '').replace(/[^a-z0-9]/g, '');
  }
  F.norm = norm;
  F.canon = function (kind, name) {
    var m = NAMEMAP();
    if (!m || !m.aliases || !m.aliases[kind]) return null;
    var v = m.aliases[kind][norm(name)];
    return v === undefined ? null : v;
  };
  function noLabel(x) { return String(x).replace(/\s*\(BEE 420 example\)\s*$/i, ''); }   // the label of the practice file is not part of the project name
  F.sameName = function (a, b) { return norm(noLabel(a).trim()) === norm(noLabel(b).trim()) && norm(a) !== ''; };

  // numeric reader: returns {v: number|null, bad: bool}
  var oddCount = 0;
  function readNum(x) {
    if (x === undefined || x === null) return { v: null, bad: false };
    if (typeof x === 'string') { var mo = x.trim().match(/^@\{[^=}]*=\s*([^;}]*?)\s*;?\s*\}$/); if (mo) { oddCount++; return readNum(mo[1]); } }
    if (typeof x === 'number') return isFinite(x) ? { v: x, bad: false } : { v: null, bad: true };
    if (typeof x === 'boolean') return { v: null, bad: true };
    var s = String(x).trim().replace(/%$/, '').trim();
    if (s === '') return { v: null, bad: false };
    if (/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(s)) return { v: parseFloat(s), bad: false };
    if (/^[+-]?\d+,\d+$/.test(s)) return { v: parseFloat(s.replace(',', '.')), bad: false };
    return { v: null, bad: true };
  }
  function isObj(o) { return o !== null && typeof o === 'object' && !Array.isArray(o); }
  function fmt(n, d) { return (Math.round(n * Math.pow(10, d === undefined ? 1 : d)) / Math.pow(10, d === undefined ? 1 : d)).toString(); }
  function clipTxt(t, max) { t = String(t == null ? '' : t); t = t.replace(/\S{81,}/g, function (m) { return m.slice(0, 77) + '\u2026'; }); return t.length > max ? t.slice(0, max - 1) + '\u2026' : t; }
  function clipCheck(c) { c.msg = clipTxt(c.msg, 600); c.fix = clipTxt(c.fix, 600); if (Array.isArray(c.items)) c.items = c.items.map(function (x) { return typeof x === 'string' ? clipTxt(x, 160) : x; }); return c; }
  function list(a, max) {
    max = max || 6;
    a = a.map(function (x) { x = String(x); return x.length > 60 ? x.slice(0, 57) + '...' : x; });
    if (a.length <= max) return a.join(', ');
    return a.slice(0, max).join(', ') + ' and ' + (a.length - max) + ' more';
  }

  F.parse = function (text) {
    var checks = []; oddCount = 0;
    function add(step, id, sev, msg, fix, items) { checks.push(clipCheck({ id: id, step: step, severity: sev, msg: msg, fix: fix || '', items: items || [] })); }
    function ok(step, id, msg) { add(step, id, 'ok', msg); }
    var project = { valid: false, issues: [] };
    var d = null;
    if (typeof text === 'string' && text.trim() === '') {
      add('1.1', 'json_valid', 'error', 'The file is empty (it has no content).', 'Choose the .fegs file that the FEGS Scoping Tool saved with File > Save. If the file stays empty, save the project again.');
      return finish();
    }
    if (typeof text === 'string' && /^PK/.test(text)) {
      add('1.1', 'json_valid', 'error', 'This file is a spreadsheet or zip archive (for example .xlsx), not an FST project file.', 'Upload the .fegs file saved by the FEGS Scoping Tool (File > Save), not a workbook or a compressed folder.');
      return finish();
    }
    try {
      if (typeof text !== 'string') throw new Error('not text');
      d = JSON.parse(text.replace(/^\uFEFF/, ''));
    } catch (e) {
      add('1.1', 'json_valid', 'error', 'The file is text but not valid JSON (the content is damaged or was edited), so it is not a project file saved by the FEGS Scoping Tool.',
        'Open your project in the FEGS Scoping Tool (File > Open), choose File > Save, and upload the .fegs file that the tool saved. Do not open or edit the file in another program.');
      return finish();
    }
    if (!isObj(d)) {
      add('1.1', 'json_valid', 'error', 'The file is valid JSON but it is not an FST project file (an FST project is one JSON object with sections such as scores, stakeholders and environmental attributes).',
        'Upload the .fegs file saved with File > Save in the FEGS Scoping Tool.');
      return finish();
    }
    ok('1.1', 'json_valid', 'The file is valid JSON.');
    project.valid = true;

    // ---- structure
    var required = ['scores', 'stakeholders', 'attributes'];
    var missingKeys = required.filter(function (k) { return !(k in d); });
    var expected = ['criteria', 'fegsCriteria', 'scores', 'stakeholders', 'attributes', 'fegsBeneficiariesTier1', 'fegsAttributesTier1',
      'fegsBeneficiaries', 'fegsAttributes', 'projectName', 'projectDescription', 'notes', 'version'];
    var missingOptional = expected.filter(function (k) { return !(k in d) && required.indexOf(k) < 0; });
    if (missingKeys.length === required.length) {
      add('1.1', 'fst_structure', 'error', 'This is JSON but not an FST project file: it has none of the FST sections (scores, stakeholders, environmental attributes).', 'Upload the .fegs file saved by the FEGS Scoping Tool 1.8.0 (File > Save).', missingKeys);
      project.valid = false;
      return finish();
    } else if (missingKeys.length) {
      add('1.1', 'fst_structure', 'error', 'The file does not contain the FST sections: ' + missingKeys.join(', ') + '.',
        'In the FEGS Scoping Tool complete Step 1 (Weights), Step 2 (Stakeholders), Step 3 (Beneficiaries) and Step 4 (Environmental attributes), choose File > Save, and upload the new .fegs file.', missingKeys);
    } else if (missingOptional.length) {
      add('1.1', 'fst_structure', 'warn', 'The file has all the main sections but these keys are missing: ' + missingOptional.join(', ') + '. Default values are used for them.',
        'If results look wrong, open the project in the FEGS Scoping Tool 1.8.0, save it again and upload the new file.', missingOptional);
    } else {
      ok('1.1', 'fst_structure', 'The file has all the sections of an FST project file.');
    }
    if (!isObj(d.stakeholders) && 'stakeholders' in d) add('1.1', 'stakeholders_type', 'error', 'The section "stakeholders" is not a list of groups (found ' + (Array.isArray(d.stakeholders) ? 'an array' : typeof d.stakeholders) + ').', 'Save the project again from the FEGS Scoping Tool and upload the new file.');
    // ---- version
    var version = d.version !== undefined ? String(d.version) : '';
    if (!version && typeof d.appName === 'string') { var mv = d.appName.match(/(\d+\.\d+\.\d+)/); if (mv) version = mv[1]; }
    project.version = version; project.appName = typeof d.appName === 'string' ? d.appName : '';
    if (version === '1.8.0') ok('1.1', 'version', 'File saved by FEGS Scoping Tool version 1.8.0.');
    else add('1.1', 'version', 'warn', version ? 'The file was saved by FST version ' + version + '; this website is built for version 1.8.0. Names and categories may differ.' : 'The file does not state an FST version; this website is built for version 1.8.0. Names and categories may differ.',
      'Install FEGS Scoping Tool 1.8.0, open the project, save it, and upload the saved file.');

    project.projectName = typeof d.projectName === 'string' ? d.projectName : (d.projectName === undefined ? '' : String(d.projectName));
    project.projectDescription = typeof d.projectDescription === 'string' ? d.projectDescription : '';
    project.notes = isObj(d.notes) ? d.notes : {};
    project.filePath = '';   // local paths are never kept
    (function () { var bad = []; if (project.projectName.indexOf('\uFFFD') >= 0) bad.push('project name'); if (project.projectDescription.indexOf('\uFFFD') >= 0) bad.push('project description'); if (bad.length) add('1.1', 'project_encoding', 'warn', 'The file has damaged characters (the replacement character) in the ' + bad.join(' and ') + ', probably from copying or saving.', 'Retype the damaged characters in the FST field ' + bad.map(function (b) { return b === 'project name' ? 'Project name' : 'Description'; }).join(' and ') + ', save and upload again.'); })();
    if (!String(project.projectName).trim()) add('1.1', 'project_name', 'warn', 'The file has no project name.', 'In the FEGS Scoping Tool give the project the same name as the project name typed in step 0.1, save and upload again.');
    else if (/^new project$/i.test(String(project.projectName).trim())) add('1.1', 'project_name', 'warn', 'The project in the file still has the default name "New Project".', 'In the FEGS Scoping Tool rename the project (File menu, Project name > Save Name) to the project name typed in step 0.1, save and upload again.');

    // ---- criteria and weights
    var critKeys = Array.isArray(d.criteria) && d.criteria.length ? d.criteria.map(String) : F.CRITERIA_DEFAULT.map(function (c) { return c.key; });
    var critNames = Array.isArray(d.fegsCriteria) ? d.fegsCriteria.map(String) : [];
    project.criteria = critKeys.map(function (k, i) {
      var dflt = null;
      F.CRITERIA_DEFAULT.forEach(function (c) { if (c.key === k) dflt = c; });
      return { key: k, name: critNames[i] || (dflt ? dflt.name : k), short: dflt ? dflt.short : (critNames[i] || k) };
    });
    if (critKeys.length !== 9) add('1.1', 'criteria_count', 'warn', 'The file lists ' + critKeys.length + ' criteria (FST 1.8.0 has 9).', 'Save the project again from the FEGS Scoping Tool 1.8.0.');
    var wr = isObj(d.scores) ? d.scores : {};
    project.weightRaw = critKeys.map(function (k) { return wr[k]; });
    project.weights = [];
    var wBad = [], wMissing = [], wZero = [], wRange = [];
    critKeys.forEach(function (k, i) {
      var r = readNum(wr[k]);
      project.weights.push(r.v);
      var nm = project.criteria[i].name;
      if (r.bad) wBad.push(nm);
      else if (r.v === null) wMissing.push(nm);
      else if (r.v < 0 || r.v > 100) wRange.push(nm + ' (' + r.v + ')');
      else if (r.v === 0) wZero.push(nm);
    });
    var wMiss = wMissing.concat(wBad);
    if (wMiss.length) add('2.1', 'weights_complete', 'error', 'Weights are missing or not numbers for ' + wMiss.length + ' of ' + critKeys.length + ' criteria: ' + list(wMiss) + '.',
      'In the FEGS Scoping Tool go to Step 1: Weights, enter a number from 0 to 100 for every criterion (100 for the most important one), choose File > Save, and upload the saved .fegs file again.', wMiss);
    else ok('2.1', 'weights_complete', 'All ' + critKeys.length + ' criteria have a weight.');
    if (wRange.length) add('2.1', 'weights_range', 'error', 'Weights must be between 0 and 100. Out of range: ' + list(wRange) + '.', 'In Step 1: Weights of the FEGS Scoping Tool correct the values, save the project and upload it again.', wRange);
    var wsum = 0; project.weights.forEach(function (w) { wsum += (w || 0); });
    if (!wMiss.length && !(wsum > 0)) add('2.1', 'weights_sum', 'error', 'All weights are 0, so no criterion can prioritize the stakeholder groups.', 'In Step 1: Weights give the most important criterion a weight of 100 and the others a weight relative to it, then save and upload again.');
    if (wZero.length) add('1.1', 'weights_zero_info', 'info', 'Information: ' + wZero.length + ' criterion weight(s) are 0 (' + list(wZero) + '), so those criteria are ignored. This is checked again in Step 2.1.', '');
    if (wZero.length) add('2.1', 'weights_zero', 'warn', 'A weight of 0 means the criterion is ignored in the prioritization: ' + list(wZero) + '.',
      'If this is intentional, state the reason in your report. If not, enter a weight above 0 in Step 1: Weights of the FEGS Scoping Tool, save the project and upload it again.', wZero);

    // ---- name lists
    var map = NAMEMAP();
    var benUnknown = [], attUnknown = [];
    function canonBen(n) { var c = F.canon('beneficiary_subcategory', n); if (c === null) { if (benUnknown.indexOf(n) < 0) benUnknown.push(n); return n; } return c; }
    function canonAtt(n) { var c = F.canon('attribute_subcategory', n); if (c === null) { if (attUnknown.indexOf(n) < 0) attUnknown.push(n); return n; } return c; }
    project.benList = map ? map.beneficiary_subcategories.map(function (x) { return x.fst; }) : [];
    project.attrList = map ? map.attribute_subcategories.map(function (x) { return x.fst; }) : [];
    project.benCat = Object.create(null); project.attrCat = Object.create(null);
    if (map) {
      map.beneficiary_subcategories.forEach(function (x) { project.benCat[x.fst] = x.category_fst; });
      map.attribute_subcategories.forEach(function (x) { project.attrCat[x.fst] = x.category_fst; });
    }
    // categories declared by the file must agree with the NESCS Plus based map
    var catDiff = [];
    if (isObj(d.fegsBeneficiariesTier1)) Object.keys(d.fegsBeneficiariesTier1).forEach(function (n) {
      var c = F.canon('beneficiary_subcategory', n), cc = F.canon('beneficiary_category', d.fegsBeneficiariesTier1[n]);
      if (c === null) canonBen(n);
      else if (cc === null || cc !== project.benCat[c]) catDiff.push(n + ' is filed under "' + d.fegsBeneficiariesTier1[n] + '" but NESCS Plus puts it under "' + project.benCat[c] + '"');
    });
    if (isObj(d.fegsAttributesTier1)) Object.keys(d.fegsAttributesTier1).forEach(function (n) {
      var c = F.canon('attribute_subcategory', n), cc = F.canon('attribute_category', d.fegsAttributesTier1[n]);
      if (c === null) canonAtt(n);
      else if (cc === null || cc !== project.attrCat[c]) catDiff.push(n + ' is filed under "' + d.fegsAttributesTier1[n] + '" but the expected category is "' + project.attrCat[c] + '"');
    });
    if (Array.isArray(d.fegsBeneficiaries)) d.fegsBeneficiaries.forEach(function (n) { canonBen(String(n)); });
    if (Array.isArray(d.fegsAttributes)) d.fegsAttributes.forEach(function (n) { canonAtt(String(n)); });

    // ---- stakeholder groups
    var groups = [];
    var FIXES = { 'Commericial': 'Commercial', 'Comercial': 'Commercial', 'Stakeholer': 'Stakeholder', 'Goverment': 'Government', 'Enviromental': 'Environmental', 'Agricultral': 'Agricultural' }, fixed = [];
    function correct(nm) { var q = nm; Object.keys(FIXES).forEach(function (k) { q = q.replace(new RegExp(k, 'g'), FIXES[k]); }); return q; }
    var gsrc = d.stakeholders;
    var gEntries = [];
    if (isObj(gsrc)) Object.keys(gsrc).forEach(function (k) { gEntries.push([k, gsrc[k]]); });
    else if (Array.isArray(gsrc)) gsrc.forEach(function (g, i) { gEntries.push([isObj(g) && g.name ? String(g.name) : 'Group ' + (i + 1), g]); });
    var scoreMissing = [], scoreBad = [], scoreRange = [], noProfile = [], noBenefit = [], profSum = [], profBad = [], profNeg = [];
    var dupGroups = [];
    var seenG = Object.create(null);
    gEntries.forEach(function (e) {
      var typedName = String(e[0]).trim(), name = correct(typedName), s = isObj(e[1]) ? e[1] : {};
      if (name !== typedName) fixed.push('"' + typedName + '" is used as "' + name + '"');
      if (seenG[norm(name)]) dupGroups.push(name);
      seenG[norm(name)] = true;
      var sc = isObj(s.scores) ? s.scores : {};
      var scores = critKeys.map(function (k, i) {
        var raw = sc[k];
        if (raw === undefined && isObj(d.criteriaMapNewToOld) && project.criteria[i].name in d.criteriaMapNewToOld) raw = sc[d.criteriaMapNewToOld[project.criteria[i].name]];
        var r = readNum(raw);
        var cn = project.criteria[i].short;
        if (r.bad) scoreBad.push(name + ' / ' + cn);
        else if (r.v === null) scoreMissing.push(name + ' / ' + cn);
        else if (r.v < 0 || r.v > 100) scoreRange.push(name + ' / ' + cn + ' (' + r.v + ')');
        return r.v;
      });
      var prof = Object.create(null), bsrc = isObj(s.beneficiaries) ? s.beneficiaries : {}, tot = 0, entries = 0;
      Object.keys(bsrc).forEach(function (bn) {
        var raw = isObj(bsrc[bn]) ? bsrc[bn].percentageOfStakeholder : bsrc[bn];
        var r = readNum(raw);
        if (r.bad) { profBad.push(name + ' / ' + bn); return; }
        if (r.v === null) return;
        if (r.v < 0) { profNeg.push(name + ' / ' + bn); return; }
        entries++;
        tot += r.v;
        if (r.v > 0) { var cn2 = canonBen(bn); prof[cn2] = (prof[cn2] || 0) + r.v; }
      });
      var declaredNone = s.noBenefit === true;
      var g = { name: name, typedName: typedName, scores: scores, profile: prof, profileTotal: tot, noBenefit: declaredNone, nProfileEntries: entries };
      groups.push(g);
      if (tot <= 0) { if (declaredNone) noBenefit.push(name); else noProfile.push(name); }
      else if (Math.abs(tot - 100) > 1e-6) profSum.push(name + ' (' + fmt(tot, 2) + ')');
    });
    project.groups = groups;
    project.attrProfiles = Object.create(null);
    project.attrProfileTotals = Object.create(null);
    var apBad = [], apSum = [];
    var asrc = isObj(d.attributes) ? d.attributes : {};
    Object.keys(asrc).forEach(function (bn) {
      var row = isObj(asrc[bn]) ? asrc[bn] : {}, tot = 0, prof = Object.create(null), entries = 0;
      Object.keys(row).forEach(function (an) {
        var raw = isObj(row[an]) ? row[an].percentageOfBeneficiary : row[an];
        var r = readNum(raw);
        if (r.bad || (r.v !== null && r.v < 0)) { apBad.push(bn + ' / ' + an); return; }
        if (r.v === null) return;
        entries++;
        tot += r.v;
        if (r.v > 0) { var ca = canonAtt(an); prof[ca] = (prof[ca] || 0) + r.v; }
      });
      var cb = canonBen(bn);
      project.attrProfiles[cb] = prof;
      project.attrProfileTotals[cb] = tot;
    });

    // ---- check 0.2: names (NESCS Plus)
    var noData = !groups.length && !Object.keys(project.attrProfiles || {}).length;
    if (!map) add('1.1', 'nescs_names', 'warn', 'The NESCS Plus name map (data/nescs_map.js) is not loaded, so names cannot be checked.', 'Reload the page.');
    else {
      var bad = benUnknown.map(function (n) { return 'beneficiary "' + n + '"'; }).concat(attUnknown.map(function (n) { return 'environmental attribute "' + n + '"'; }));
      if (bad.length) add('1.1', 'nescs_names', 'error', 'These names are not in the FST 1.8.0 / NESCS Plus lists: ' + list(bad) + '.',
        'In the FEGS Scoping Tool use only the beneficiary and environmental attribute names offered by the tool (do not rename them), correct the project, save it, and upload it again.', bad);
      else if (catDiff.length) add('1.1', 'nescs_categories', 'error', 'Some categories do not follow NESCS Plus: ' + list(catDiff, 3) + '.',
        'Open the project in FEGS Scoping Tool 1.8.0 without editing the category lists, save it, and upload it again.', catDiff);
      else if (noData) add('1.1', 'nescs_names', 'info', 'Names and categories were not checked against NESCS Plus because the file has no stakeholder, beneficiary or environmental attribute data.', '');
      else ok('1.1', 'nescs_names', 'All beneficiary and environmental attribute names and categories follow NESCS Plus (FST 1.8.0).');
      if (!noData) add('1.1', 'profiles_later', 'info', 'Information: the beneficiary and environmental attribute profiles are checked in Steps 2.3 and 2.4.', '');
    }
    if (dupGroups.length) add('1.1', 'group_duplicates', 'error', 'Two stakeholder groups have the same name: ' + list(dupGroups) + '.', 'Rename one of them in Step 2: Stakeholders of the FEGS Scoping Tool, save and upload again.', dupGroups);
    if (!groups.length) add('2.2', 'groups_exist', 'error', 'The file has no stakeholder groups.', 'In Step 2: Stakeholders of the FEGS Scoping Tool add the stakeholder groups and score them, save the project and upload it again.');
    else ok('2.2', 'groups_exist', 'The file has ' + groups.length + ' stakeholder groups.');

    // ---- check 1.2: scores
    var sMiss = scoreMissing.concat(scoreBad);
    if (groups.length) {
      if (sMiss.length) add('2.2', 'scores_complete', 'error', sMiss.length + ' score(s) are missing or not numbers: ' + list(sMiss, 4) + '.',
        'In Step 2: Stakeholders of the FEGS Scoping Tool score every stakeholder group on all ' + critKeys.length + ' criteria (0 to 100), choose File > Save, and upload the file again.', sMiss);
      else ok('2.2', 'scores_complete', 'Every group has all ' + critKeys.length + ' scores.');
      if (scoreRange.length) add('2.2', 'scores_range', 'error', 'Scores must be between 0 and 100. Out of range: ' + list(scoreRange, 4) + '.', 'Correct the scores in Step 2: Stakeholders, save and upload again.', scoreRange);
      var allZero = groups.filter(function (g) { var t = 0; g.scores.forEach(function (v) { t += v || 0; }); return t === 0; }).map(function (g) { return g.name; });
      if (allZero.length) add('2.2', 'scores_allzero', 'warn', 'These stakeholder groups have a score of 0 on every criterion, so they get no priority: ' + list(allZero) + '.', 'If this is not intended, enter the scores in Step 2: Stakeholders, save and upload again.', allZero);
    }

    // ---- check 1.3: beneficiary profiles
    if (groups.length) {
      if (noProfile.length) add('2.3', 'profile_missing', 'error', noProfile.length + ' group(s) have no beneficiary profile: ' + list(noProfile) + '.',
        'In FST step 3 (Beneficiaries) of the FEGS Scoping Tool select the stakeholder group, choose its beneficiary subcategories and enter percentages that sum to 100. If the stakeholder group has no direct beneficiary role, tick the option for no beneficiaries. Save and upload again.', noProfile);
      if (noBenefit.length) add('2.3', 'profile_none_declared', 'warn', 'These stakeholder groups are declared as having no beneficiary role, so their priority is lost for the beneficiary and environmental attribute results: ' + list(noBenefit) + '.',
        'Explain in your report why the stakeholder group has no direct beneficiary role, or add a profile in FST step 3 (Beneficiaries).', noBenefit);
      if (profSum.length) add('2.3', 'profile_sum', 'error', 'Beneficiary profiles must sum to 100. Found: ' + list(profSum) + '.', 'In FST step 3 (Beneficiaries) of the FEGS Scoping Tool change the percentages of each listed stakeholder group so that they sum to 100, save and upload again.', profSum);
      if (profBad.length || profNeg.length) add('2.3', 'profile_values', 'error', 'Some beneficiary percentages are negative or not numbers: ' + list(profBad.concat(profNeg), 4) + '.', 'Correct them in FST step 3 (Beneficiaries), save and upload again.', profBad.concat(profNeg));
      if (!noProfile.length && !profSum.length && !profBad.length && !profNeg.length) ok('2.3', 'profile_ok', 'Every stakeholder group with a beneficiary profile sums to 100.');
      var nb = benUnknown.slice();
      if (nb.length) add('2.3', 'ben_names', 'error', 'Beneficiary names not in NESCS Plus / FST 1.8.0: ' + list(nb) + '.', 'Use only the beneficiary subcategories offered in Step 3 of the FEGS Scoping Tool.', nb);
    }

    // ---- derived values for check 1.4 (lost priority)
    var E = root.ENGINE, res = null;
    if (E && groups.length && !wMiss.length && wsum > 0) {
      try { res = E.analyze(project); } catch (e2) { res = null; }
    }
    project.analysis = res;
    if (res && groups.length > 1) {
      var tieMsgs = [], seen = Object.create(null);
      for (var a = 0; a < groups.length; a++) for (var b = a + 1; b < groups.length; b++) {
        if (Math.abs(res.t1.R[a] - res.t1.R[b]) < 1e-9 && !seen[b]) { tieMsgs.push(groups[a].name + ' = ' + groups[b].name + ' (result ' + fmt(res.t1.R[a], 2) + ')'); seen[b] = true; }
      }
    }
    var usedBen = [];
    groups.forEach(function (g) { Object.keys(g.profile).forEach(function (b) { if (usedBen.indexOf(b) < 0) usedBen.push(b); }); });
    var noAttr = [], attrSum = [], unused = [];
    usedBen.forEach(function (b) {
      var tot = project.attrProfileTotals[b];
      if (!(tot > 0)) noAttr.push(b);
      else if (Math.abs(tot - 100) > 1e-6) attrSum.push(b + ' (' + fmt(tot, 2) + ')');
    });
    Object.keys(project.attrProfiles).forEach(function (b) {
      if (usedBen.indexOf(b) < 0 && project.attrProfileTotals[b] > 0) unused.push(b);
    });
    project.usedBeneficiaries = usedBen;
    if (groups.length) {
      if (noAttr.length) {
        var lostTxt = res ? fmt(res.t3.lostPct, 1) + '% of the priority never reaches an environmental attribute because ' : 'priority is lost because ';
        var fixTxt = 'In the FEGS Scoping Tool 1.8.0 open the step named "Environmental attributes" (Step 4: Environmental attributes), select this beneficiary, tick the environmental attributes it values and type percentages. The environmental attribute percentages of each beneficiary must total 100. Then choose File > Save and upload the saved file again.';
        if (res) add('2.4', 'attr_profile_lost', 'error', lostTxt.replace(/ because $/, '') + ' (' + noAttr.length + ' beneficiar' + (noAttr.length === 1 ? 'y has' : 'ies have') + ' no environmental attribute profile).', fixTxt, noAttr);
        noAttr.forEach(function (b) {
          var g = groups.filter(function (x) { return x.profile[b] > 0; }).map(function (x) { return x.name; });
          add('2.4', 'attr_profile_missing', 'error', b + ' has no environmental attribute profile. It is used by: ' + list(g, 6) + '.', '', [b]);
        });
      }
      if (attrSum.length) add('2.4', 'attr_profile_sum', 'error', 'Environmental attribute profiles must sum to 100. Found: ' + list(attrSum) + '.', 'In Step 4: Environmental attributes of the FEGS Scoping Tool change the percentages of each listed beneficiary so that they sum to 100, save and upload again.', attrSum);
      if (apBad.length) add('2.4', 'attr_values', 'error', 'Some environmental attribute percentages are negative or not numbers: ' + list(apBad, 4) + '.', 'Correct them in Step 4: Environmental attributes, save and upload again.', apBad);
      if (!noAttr.length && !attrSum.length && !apBad.length) ok('2.4', 'attr_profile_ok', 'Every beneficiary used by a stakeholder group has an environmental attribute profile that sums to 100.');
      if (unused.length) add('2.4', 'attr_profile_unused', 'warn', 'These beneficiaries have an environmental attribute profile but no stakeholder group uses them, so they have no effect: ' + list(unused) + '.',
        'You can ignore this, or remove the profiles in FST step 4 (Attributes) (or add the beneficiary to a stakeholder group in Step 3).', unused);
      if (attUnknown.length) add('2.4', 'attr_names', 'error', 'Environmental attribute names not in the FST 1.8.0 list: ' + list(attUnknown) + '.', 'Use only the environmental attributes offered in Step 4 of the FEGS Scoping Tool.', attUnknown);
    }
    if (oddCount) add('2.3', 'values_odd_format', 'warn', oddCount + ' value(s) in the file are stored as text like "@{...=20}" and were read as numbers.', 'Open the project in the FEGS Scoping Tool, check the percentages, save the file again and upload it.');
    groups.forEach(function (g) { g.display = g.name; });
    if (fixed.length) add('1.1', 'display_names', 'info', 'Information: misspelled stakeholder group names are corrected everywhere on this site (steps, drop-downs, CSV files, report notes): ' + list(fixed, 4) + '. Correct the spelling in the FEGS Scoping Tool too if you want the same name in your FST figures.', '');
    project.stats = {
      nGroups: groups.length, nBenUsed: usedBen.length,
      benCategoriesUsed: (function () { var c = []; usedBen.forEach(function (b) { var k = project.benCat[b]; if (k && c.indexOf(k) < 0) c.push(k); }); return c; })(),
      attrUsed: (function () { var a = []; usedBen.forEach(function (b) { Object.keys(project.attrProfiles[b] || {}).forEach(function (x) { if (a.indexOf(x) < 0) a.push(x); }); }); return a; })()
    };
    project.stats.attrCategoriesUsed = (function () { var c = []; project.stats.attrUsed.forEach(function (a) { var k = project.attrCat[a]; if (k && c.indexOf(k) < 0) c.push(k); }); return c; })();
    return finish();

    function finish() {
      var blocking = checks.some(function (c) { return c.severity === 'error'; });
      var summary = { errors: 0, warnings: 0, ok: 0 };
      checks.forEach(function (c) { if (c.severity === 'error') summary.errors++; else if (c.severity === 'warn') summary.warnings++; else if (c.severity === 'ok') summary.ok++; });
      return { project: project, checks: checks, blocking: blocking, summary: summary };
    }
  };

  F.stepStatus = function (checks, step) {
    var st = { errors: [], warnings: [], ok: [] };
    checks.forEach(function (c) {
      if (c.step !== step) return;
      if (c.severity === 'error') st.errors.push(c); else if (c.severity === 'warn') st.warnings.push(c); else st.ok.push(c);
    });
    st.pass = st.errors.length === 0;
    return st;
  };

  root.FEGS = F;
})(typeof window !== 'undefined' ? window : this);

/* Version 5 texts (loaded last): "Provide the following information.", confirmation statements with the step of the results, and the short
   "How to read your results" text of every step. Sources: FEGS Scoping Tool User Manual, Tillamook River Wetlands report and the course method.
   The criteria of the decision matrix are called Stakeholder support, Beneficiaries participation, Environmental impact and Feasibility
   (the letters X, Y, Z and L are used only as axis names of the 3D system). */
(function () {
  'use strict';
  var T = window.TEXTS;
  T.lockLine = 'Provide the following information.';
  T.checkPending = 'Checks run when you confirm this step.';
  ['5.1', '5.2', '5.3', '5.4', '6.1', '6.2', '7'].forEach(function (k) { T.stepTasks[k] = 'Task 10'; });   // AHP, TOPSIS and the comparison belong to Task 10 only

  // ---- confirmation: "... is the same as what is shown in the results in step #.#"
  var cp = { '1.1': 'Task 1 Report and FST file', '2.1': 'Task 2 Report: Table 2 and Figure 2', '2.2': 'Tasks 3 and 4 Reports: Table A-1 and Figure 3', '2.3': 'Tasks 5 and 6 Reports: Table B-1, Figures 5 and 6',
    '2.4': 'Task 7 Report: Table B-2, Figures 7 and 8', '2.5': 'Task 8 Report: Table 6', '3': 'Task 9 Report: 3D socio-ecological system', '4.1': 'Task 9 Report: Table 1',
    '4.2': 'Task 9 Report: Table 2 and the decision matrix', '4.3': 'Task 9 Report: 3D system with the alternatives', '5.1': 'Task 10 Report: AHP judgments', '5.2': 'Task 10 Report: synthetic members',
    '5.3': 'Task 10 Report: group judgment', '5.4': 'Task 10 Report: AHP priorities', '6.1': 'Task 10 Report: TOPSIS weights', '6.2': 'Task 10 Report: TOPSIS results', '7': 'Task 10 Report: comparison of AHP and TOPSIS' };
  Object.keys(cp).forEach(function (k) { T.confirm[k] = 'The information of my case study project (' + cp[k] + ') is the same as what is shown in the results in step ' + k; });

  // ---- how to read your results
  var H = {}, HT = {};
  H['1.1'] = [
    'Your decision question and its boundaries frame every later result: who decides, what is decided, and where, when and for which functions.',
    'The table counts what your FST file contains: stakeholder groups, and the categories and subcategories of beneficiaries and of environmental attributes of the NESCS Plus classification that you used.'];
  H['2.1'] = [
    'Table 2 lists the weight (0 to 100) of each stakeholder prioritization criterion: the criterion you value most has 100, the others are relative to it and 0 means it is not used.',
    'Figure 2 shows each weight as a percentage of all weights, that is, how much each criterion drives the prioritization of your stakeholder groups.'];
  H['2.2'] = [
    'Each stakeholder group is scored from 0 to 100 on the nine criteria; its result is the sum of weight x score divided by the sum of the weights.',
    'In Figure 3 each bar is a stakeholder group and each colour segment is the contribution of one criterion: a longer bar is a higher priority, and the segments show why.',
    'Table A-1 lists the stakeholder groups by rank (equal results share a rank). The result only shows relative priority inside your project.'];
  H['2.3'] = [
    'Each stakeholder group is split into beneficiary subcategories (percentages sum to 100) and its priority flows to them in proportion, so beneficiaries of high-ranking stakeholder groups weigh more.',
    'Figure 5 shows the priority of each beneficiary with the contributing stakeholder groups in colour, Table 4 lists the top 15 and Figure 6 adds them up into broader NESCS Plus categories.',
    'A stakeholder group without a beneficiary profile loses its priority, so the total is below 100.'];
  H['2.4'] = [
    'Each beneficiary is linked to the environmental attributes it needs (percentages sum to 100) and its priority flows to them in proportion.',
    'Figure 7 shows the priority of each environmental attribute with the contributing beneficiary categories in colour, Table 5 lists the top 15 and Figure 8 adds them up into broader categories.',
    'A high environmental attribute is one that many high-priority beneficiaries depend on.'];
  H['2.5'] = [
    'Table 6 splits the result of each of the top 15 environmental attributes among your stakeholder groups; each row adds up to its total and darker cells are larger.',
    'Table 6b gives, for each environmental attribute, the number of stakeholder groups with an interest, the effective number of stakeholder groups (n_eff) and its class.',
    'n_eff tells how many stakeholder groups really share an environmental attribute: 1 means one stakeholder group holds all of it; 4 means it is spread as if four stakeholder groups held equal parts. It matters because shared interests are a basis for cooperation, while stakeholder-specific or concentrated interests may bring conflict or a single champion.',
    'Table 6c defines the four classes (stakeholder-specific, concentrated, shared and partly shared) and counts how many of your top 15 environmental attributes fall in each. Table 6d shows which of the top 15 beneficiaries contribute to each of the top 15 environmental attributes, so you can see who depends on what.'];
  H['3'] = [
    'The cube has stakeholder groups on one axis, beneficiary categories on the second and environmental attribute categories on the third. Each axis runs from 0 to 1 in rank order, and the width of a slice is its share of the result.',
    'A cell is one combination of a stakeholder group, a beneficiary category and an environmental attribute category. In the cell inspector: the cell volume is the product of the three shares, the part of the system that the cell fills on paper; the linked share is the priority that really flows through this combination in your beneficiary and environmental attribute profiles; linked share / volume tells how much of the paper volume your profiles support (0 means the profiles do not connect the three categories).',
    'For your case study: cells with a large volume and a small linked share are combinations that your FST profiles hardly connect, so an alternative built on them needs other evidence. Cells with a high linked share are the best supported combinations.'];
  H['4.1'] = [
    'Table 1 has one row per target of each alternative: the stakeholder groups that champion it, the beneficiaries and the environmental attributes it affects most (2 to 5 of each, 3 recommended).',
    'The overview counts the target combinations of each alternative (the product of its numbers of targets): more combinations cover more of the system.',
    'Targets are chosen for stakeholder groups, beneficiaries and environmental attributes; indicators (step 4.2) are not tied to one of them.'];
  H['4.2'] = [
    'Every alternative has 1 to 3 indicators. Task 9 asks for targets for stakeholder groups, beneficiaries and environmental attributes, but an indicator is not tied to one of them: it measures one or several of the targets of its alternative.',
    'Every target gets the effect rating of the indicator that measures it (the highest rating when several indicators measure it). A target that no indicator measures counts with rating 0.33 and grade J (team judgment, no indicator). The evidence grade tells how you know the rating and does not change the numbers.',
    'Stakeholder support is the sum, over the targeted stakeholder groups, of their share of the system times their effect rating: it shows how much backing the alternative can count on. Beneficiaries participation is the same for the targeted beneficiary subcategories, and Environmental impact is the same for the targeted environmental attribute subcategories.',
    'Feasibility shows how well the targets are connected in your FEGS profiles. For each targeted beneficiary, h is the share of that beneficiary held by the targeted stakeholder groups and C is the priority that the beneficiary gives to the targeted environmental attributes; Feasibility is the sum of h x C divided by 100. A higher value means the targeted stakeholder groups really hold the targeted beneficiaries and those beneficiaries value the targeted environmental attributes. Higher is better on all four criteria.'];
  HT['4.2'] = '<h4>Effect rating</h4>' + '<table id="tbl_rating_scale"><thead><tr><th>Rating</th><th>Meaning</th></tr></thead><tbody><tr><td>1</td><td>The target is directly changed by the alternative.</td></tr><tr><td>0.67</td><td>Strong indirect benefit.</td></tr><tr><td>0.33</td><td>Moderate indirect benefit (also used for a target without an indicator).</td></tr><tr><td>0.11</td><td>Small indirect benefit.</td></tr></tbody></table>' +
    '<h4>Evidence grade</h4><table id="tbl_grade_scale"><thead><tr><th>Grade</th><th>Meaning</th></tr></thead><tbody><tr><td>A</td><td>Calculated from your own site data.</td></tr><tr><td>E</td><td>Supported by a published study, report or database about a similar intervention.</td></tr><tr><td>J</td><td>Your team\'s reasoned judgment, when no data or study is available (also used for a target without an indicator).</td></tr></tbody></table>';
  H['4.3'] = [
    'Each coloured box is the part of the 3D system that the targets of one alternative span, from its lowest to its highest target on each axis. Select an alternative to see its targets on the axes.',
    'Inside the selected box, solid cells are connected target combinations: the targeted stakeholder group holds the targeted beneficiary and that beneficiary values the targeted environmental attribute. Faint cells are not connected, and targets without a connection lower the Feasibility of the alternative.',
    'The box volume is the share of the system inside the box; the target-combination volume is the share filled only by the combinations you targeted. Boxes that overlap mean that two alternatives act on the same stakeholder groups, beneficiaries or environmental attributes, so they may cooperate or compete: use the overlap table in your report.'];
  H['5.1'] = [
    'Each weight is the share of the decision for one criterion (Stakeholder support, Beneficiaries participation, Environmental impact, Feasibility), calculated from your pairwise judgments on the Saaty scale (1 equal to 9 extreme).',
    'The consistency ratio CR checks that the judgments do not contradict each other; below 0.10 is acceptable.'];
  H['5.2'] = [
    'Synthetic members stand for stakeholder groups that are not at your table: the top stakeholder group targeted by each alternative plus outside stakeholder groups that no alternative targets.',
    'Their judgments come from what their stakeholder group gains from the alternatives: the larger the difference between alternatives on a criterion, the more weight it gets.',
    'A high CR in a synthetic member comes from rounding to the Saaty scale and is a note, not an error.'];
  H['5.3'] = [
    "The group judgment is the geometric mean of the members' judgments, pair by pair; two versions are shown, members only and with the synthetic members.",
    'The spread of a pair is the gap between the highest and the lowest judgment, and the widest spread is where members disagree most.',
    'A CR below 0.10 means the group judgment is consistent.'];
  H['5.4'] = [
    'Under each criterion the alternatives are compared with the ratio of their scores in the decision matrix (limited to 1/9 to 9) and the local priorities show how they rank on it.',
    'The global priority is the sum over the criteria of weight x local priority and the highest wins; the margin is (best - second) / best and below 5% is a near tie.'];
  H['6.1'] = [
    'TOPSIS ranks the alternatives by how close they are to an ideal alternative that is best on every criterion, using the decision matrix and the criterion weights.',
    'The weights say how much each criterion counts in the ranking; by default they are the AHP weights.'];
  H['6.2'] = [
    'Normalization removes the units, the weighted matrix shows how much each criterion contributes, and A+ and A- are the best and the worst weighted value of each column.',
    'The closeness C = S- / (S+ + S-) lies between 0 and 1: close to 1 is close to the ideal; a value near 0 is a result, not an error.',
    'Rank stability repeats TOPSIS without one criterion at a time: if the ranking never changes, no single criterion decides the result.'];
  H['7'] = [
    'AHP and TOPSIS answer the same question in different ways: compare ranks and winners, not scores (AHP priorities sum to 1, TOPSIS closeness lies between 0 and 1).',
    'Robustness: a winner that rests on grade J ratings is less certain than one on grade A; the break-even weight is the weight at which another alternative overtakes the winner ("never" means no weight does).'];

  function build() {
    var out = {};
    Object.keys(H).forEach(function (k) { out[k] = { text: H[k].slice() }; if (HT[k]) out[k].html = HT[k]; });
    return out;
  }
  T.howto = build();
  T.individual = T.individual || {};
  T.individual.howto = build();
  T.methodTable = { head: ['Question about your decision', 'AHP', 'TOPSIS'], rows: [
    ['Do you have measured performance data?', 'Not required: judgments can replace data', 'TOPSIS uses the scores of the decision matrix (no field measurements needed)'],
    ['Do stakeholders need to express judgments?', 'Yes: pairwise, intuitive', 'Only the weights'],
    ['How many judgments?', 'Many: n(n-1)/2 per level', 'Few: one per criterion'],
    ['Check of judgment quality?', 'Yes: consistency ratio', 'No'],
    ['Can a new alternative change the ranking of the others?', 'Yes (distributive mode)', 'Yes (ideals change)'],
    ['Best for', 'Group judgments, qualitative criteria', 'Ranking with data, balanced options']] };

  // ---- statements (calculated sentences in the How to read box and the report notes)
  var s = T.say;
  s['2.1b'] = '{top} is defined as: {def}';
  s['2.1d'] = 'The criterion with the least weight is {low}, assigned a weight of {w} ({p} of the total decision). It is defined as: {def}';
  s['2.4d'] = 'These are the environmental attributes to use when you design your alternative solutions.';
  s['4.2a'] = 'Alternative {a}: Stakeholder support = {x}, Beneficiaries participation = {y}, Environmental impact = {z}, Feasibility = {l}.';
  s['5.1'] = 'Weights of {member} (Stakeholder support / Beneficiaries participation / Environmental impact / Feasibility): {w}; CR {cr}.';
  s['6.1'] = 'TOPSIS uses the weights (Stakeholder support / Beneficiaries participation / Environmental impact / Feasibility) = {w} ({source}).';
  s['G1_dom'] = '{a} dominates (best on all four criteria), so no break-even weight exists.';
  s['4.3_unconn_note'] = 'Targets that lie outside the profiles of the targeted stakeholder groups are allowed as a design choice, but they add nothing to the Feasibility, so alternatives that stay inside the profiles score higher on it.';
  s['G1a'] = 'The preferred alternative is {a} and the runner-up is {b}: {nd} of the {nTot} targets of {a} are backed by data or published evidence (grades A and E), the others rest on team judgment (grade J).';
  s['2.2c_none'] = 'No criterion has a score above 0 for every stakeholder group.';
  s['2.2d_none'] = 'No criterion has the same score for every stakeholder group.';
  s['2.3a'] = 'The beneficiary categories {classes} together make up {p} of the beneficiary prioritization; the leading beneficiary subcategories are {subs}.';
  s['4.3_comp'] = 'they compete for the same combinations of stakeholder group, beneficiary and environmental attribute (a conflict)';
  s['counts'] = '{n} synthetic {nw} of targeted stakeholder groups + {m} outside {mw} = {t} synthetic {tw}';
  s['2.5c'] = '';
  T.ratingExamples = [];
  T.required520 = ''; T.optional420 = '';
})();

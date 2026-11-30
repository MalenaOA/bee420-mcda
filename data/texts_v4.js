/* Version 4 texts (loaded last): banner, one-line lock instruction, confirmation statements (same wording for BEE 420 and BEE 520),
   and one merged "How to read your results" text per step (what the figures and tables show and what the numbers mean; sources: FEGS Scoping Tool
   User Manual, the Tillamook River Wetlands report and the course method). Values that change with your file appear in braces { } in the result sentences. */
(function () {
  'use strict';
  var T = window.TEXTS;
  T.banner = 'Your work lives only in this page. If you refresh or leave the page you restart from Stage 1.';
  T.lockLine = 'Confirming locks this step; use Edit to change it (later steps reset).';
  T.checkPending = 'Checks run when you confirm this step.';
  T.confirmWarnings = 'I read the warnings and will explain them in my report.';
  delete T.stepTasks['1.1'];

  // ---- confirmation statements: one sentence per step, the parenthesis names the report items of the step
  function conf(paren) { return 'The information of my case study project (' + paren + ') is the same as what is shown'; }
  var cp = { '1.1': 'Task 1 Report and FST file', '2.1': 'Task 2 Report: Table 2 and Figure 2', '2.2': 'Tasks 3 and 4 Reports: Table A-1 and Figure 3', '2.3': 'Tasks 5 and 6 Reports: Table B-1, Figures 5 and 6',
    '2.4': 'Task 7 Report: Table B-2, Figures 7 and 8', '2.5': 'Task 8 Report: Table 6', '3': 'Task 9 Report: 3D socio-ecological system', '4.1': 'Task 9 Report: Table 1',
    '4.2': 'Task 9 Report: Table 2 and the decision matrix', '4.3': 'Task 9 Report: 3D system with the alternatives', '5.1': 'Task 9 Report: AHP judgments', '5.2': 'Task 9 Report: synthetic members',
    '5.3': 'Task 9 Report: group judgment', '5.4': 'Task 9 Report: AHP priorities', '6.1': 'Task 9 Report: TOPSIS weights', '6.2': 'Task 9 Report: TOPSIS results', '7': 'Task 9 Report: comparison of AHP and TOPSIS' };
  Object.keys(cp).forEach(function (k) { T.confirm[k] = conf(cp[k]); });
  T.confirm['8'] = 'I downloaded the files that I need for the report.';
  T.individual = T.individual || {};
  T.individual.confirm = {};

  // ---- how to read your results (merged box); differences between BEE 420 and BEE 520 only where the work itself differs
  var H = {};
  H['1.1'] = [
    'Your decision question and its boundaries frame every later result: who decides, what is decided, and where, when and for which functions.',
    'The table counts what your FST file contains: stakeholder groups, and the beneficiary and environmental attribute categories and subcategories of the NESCS Plus classification that you used.'];
  H['2.1'] = [
    'Table 2 lists the weight (0 to 100) of each stakeholder prioritization criterion: the criterion you value most has 100, the others are relative to it and 0 means it is not used.',
    'Figure 2 shows each weight as a percentage of all weights, that is, how much each criterion drives the prioritization of your stakeholder groups.'];
  H['2.2'] = [
    'Each stakeholder group is scored from 0 to 100 on the nine criteria; its result is the sum of weight x score divided by the sum of the weights.',
    'In Figure 3 each bar is a group and each colour segment is the contribution of one criterion: a longer bar is a higher priority, and the segments show why.',
    'Table A-1 lists the groups by rank (equal results share a rank). The result only shows relative priority inside your project.'];
  H['2.3'] = [
    'Each stakeholder group is split into beneficiary types (percentages sum to 100) and its priority flows to them in proportion, so beneficiaries of high-ranking groups weigh more.',
    'Figure 5 shows the priority of each beneficiary with the contributing stakeholder groups in colour, Table B-1 lists the top 15 and Figure 6 adds them up into broader NESCS Plus classes.',
    'A group without a beneficiary profile loses its priority, so the total is below 100.'];
  H['2.4'] = [
    'Each beneficiary is linked to the environmental attributes it needs (percentages sum to 100) and its priority flows to them in proportion.',
    'Figure 7 shows the priority of each attribute with the contributing beneficiary categories in colour, Table B-2 lists the top 15 and Figure 8 adds them up into broader categories.',
    'A high attribute is one that many high-priority beneficiaries depend on; two beneficiaries may mean different things by the same attribute.'];
  H['2.5'] = [
    'Table 6 splits the result of each of the top 15 environmental attributes among your stakeholder groups; each row adds up to its total and darker cells are larger.',
    'Table 6b gives the number of groups with an interest and the effective number of groups n_eff (n_eff equals n when n groups hold equal shares).',
    'Many effective groups means a shared interest and a basis for cooperation; one or two groups means a specific or concentrated attribute, which may bring conflict or a single champion.'];
  H['3'] = [
    'The cube has stakeholder groups on X, beneficiary categories on Y and environmental attribute categories on Z; items are in rank order and the width of a slice is its share of the result.',
    'A cell is one combination of group, beneficiary and attribute: its volume is the product of the three shares and its linked share is the priority that really flows through it in your profiles.',
    'A large volume with a small linked share is big on paper but not supported by your profiles.'];
  H['4.1'] = [
    'Table 1 has one row per alternative with its targets: the stakeholder groups that champion it (X), the beneficiaries (Y) and the environmental attributes (Z) it affects most.',
    'The overview counts the target combinations of each alternative (the product of its targets on X, Y and Z): more combinations cover more of the system.'];
  H['4.2'] = [
    'The effect rating (1, 0.67, 0.33 or 0.11) says how strongly an alternative changes a target; the evidence grade (A, E or J) says how you know it and does not change the numbers.',
    'In the decision matrix X, Y and Z add up the share of each target times its rating, and L is how well the targets are linked in your FEGS profiles; higher is better on all four.',
    'The volume is the part of the system that the target combinations fill, and the overlap shows how much two alternatives share.'];
  H['4.3'] = [
    'Each coloured box is the part of the cube that the targets of one alternative span; solid cells are connected in your FEGS profiles and faint cells are not.',
    'Overlapping boxes mean that two alternatives act on the same groups, beneficiaries or attributes, so they may cooperate or compete.',
    'The link tables show which targeted group holds which targeted beneficiary and which attribute it needs; targets with no link lower L.'];
  H['5.1'] = [
    'Each weight is the share of the decision for one criterion (X stakeholder support, Y beneficiary benefit, Z environmental benefit, L SES linkage), from your pairwise judgments on the Saaty scale (1 equal to 9 extreme).',
    'The consistency ratio CR checks that the judgments do not contradict each other; below 0.10 is acceptable.'];
  H['5.2'] = [
    'Synthetic members stand for groups that are not at your table: the top group targeted by each alternative plus two outside groups no alternative targets.',
    'Their judgments come from what their group gains from the alternatives: the larger the difference between alternatives on a criterion, the more weight it gets.',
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
    'If the winner changes between methods, the result is a condition: which method and which weights give which winner.',
    'Robustness: a winner that rests on grade J ratings is less certain than one on grade A; the break-even weight is the weight at which another alternative overtakes the winner ("none in 0..1" means no weight does).'];
  H['8'] = [
    'The six files are the shared-interest matrix, the two 3D screenshots, the decision matrix, the comparison of AHP and TOPSIS and the report notes.',
    'The CSV files are UTF-8 with a header row; README_CSV.txt lists every column.'];

  function build() {
    var out = {};
    Object.keys(H).forEach(function (k) { out[k] = { text: H[k].slice() }; });
    return out;
  }
  var tbl7 = T.howto['7'] && T.howto['7'].table;
  T.howto = build();
  T.individual.howto = build();
  T.methodTable = tbl7;   // shown in the Results box of step 7 (a wide table does not fit the right column)
  // the cooperation box of step 4.3 (BEE 520) no longer names a task
  T.coopIntro = 'As a graduate student, discuss in your report what the overlaps mean for cooperation or conflict among the targeted stakeholder groups. In your run:';
  var s = T.say;
  s['2.3a'] = '{classes} together make up {p} of the beneficiary prioritization; the leading beneficiary subcategories are {subs}.';
  s['2.4d'] = 'These are the environmental attributes to use when you evaluate your alternatives.';
  s['G1a'] = 'The preferred alternative is {a} and the runner-up is {b}: {nd} of the {nTot} targets of {a} are backed by data or published evidence (grades A and E), the others rest on judgment or have no indicator.';
  s['G1b'] = 'One-level rating test: {nA} of {nTotal} single rating changes change the AHP winner and {nT} change the TOPSIS winner. Most sensitive: {desc}.';
  s['G1b_none'] = 'One-level rating test: no single rating change alters the winner of AHP or TOPSIS. Most sensitive: {desc}.';
})();

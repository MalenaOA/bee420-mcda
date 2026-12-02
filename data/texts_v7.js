/* Version 7 texts (loaded after texts_v5.js): DEFINITIONS text of steps 1.1 to 4.3, NESCS Plus terms, Step 3 and Step 4.x statements (EVALUATION box),
   confirmation of Step 3. Terms follow NESCS Plus: FST beneficiary category = Beneficiary Class (BB), beneficiary = Beneficiary Subclass I (BBB),
   environmental attribute category = Ecological End-Product, environmental attribute = Ecosystem Attribute. Steps 5 to 8 are in the texts of Dev B. */
(function () {
  'use strict';
  var T = window.TEXTS;
  T.nescsNote = 'Terms follow NESCS Plus: FST beneficiary category = Beneficiary Class (BB), beneficiary = Beneficiary Subclass I (BBB), environmental attribute category = Ecological End-Product, environmental attribute = Ecosystem Attribute.';
  T.nescsSteps = { '1.1': 1, '2.3': 1, '2.4': 1, '2.5': 1, '3': 1, '4.1': 1, '4.2': 1, '4.3': 1, '7': 1 };
  T.step3Inputs = 'Pick cells of the 3D socio-ecological system by choosing stakeholder groups, Beneficiary Classes and Ecological End-Products. Beneficiary Subclass I and Ecosystem Attributes narrow the selection (optional).';
  T.confirm['3'] = 'I understand how the profile shares of my stakeholder groups place them in the cells of the 3D socio-ecological system.';
  T.individual = T.individual || {}; T.individual.confirm = T.individual.confirm || {};
  T.individual.confirm['3'] = T.confirm['3'];

  var H = {}, old = T.howto, oldI = (T.individual && T.individual.howto) || {};
  H['1.1'] = { text: [
    'Your decision question and its boundaries frame every later result.',
    'The table counts what your FST file contains: stakeholder groups, and the Beneficiary Classes, Beneficiary Subclasses I, Ecological End-Products and Ecosystem Attributes of the NESCS Plus classification that you used.',
    'New terms: Beneficiary Class (a broad group of beneficiaries, code BB), Beneficiary Subclass I (a specific beneficiary, code BBB), Ecological End-Product (a broad class of environmental features people benefit from) and Ecosystem Attribute (one specific feature inside an Ecological End-Product).'] };
  H['2.1'] = { text: [
    'Table 2 lists the weight (0 to 100) of each stakeholder prioritization criterion: the criterion you value most has 100, the others are relative to it and 0 means it is not used.',
    'Figure 2 shows each weight as a percentage of all weights, that is, how much each criterion drives the prioritization of your stakeholder groups.',
    'New terms: criterion (a reason to give a stakeholder group priority), weight (how much a criterion counts).'] };
  H['2.2'] = { text: [
    'Each stakeholder group is scored from 0 to 100 on the nine criteria; its result is the sum of weight x score divided by the sum of the weights.',
    'Table A-1 lists the stakeholder groups by rank (equal results share a rank); the last row adds up all results. The result only shows relative priority inside your project.',
    'In Figure 3 each bar is a stakeholder group and each colour segment is the contribution of one criterion: a longer bar is a higher priority, and the segments show why.',
    'New terms: Result (priority of a stakeholder group), Rank, Total (sum of the results of all stakeholder groups; it is the denominator of the Stakeholder Share in step 3).'] };
  H['2.3'] = { text: [
    'Each stakeholder group is split into Beneficiary Subclasses I (percentages sum to 100) and its priority flows to them in proportion, so beneficiaries of high-ranking stakeholder groups weigh more.',
    'Table 4 lists the top 15 prioritized beneficiary groups with their Result and % of total; the last row is the total of all beneficiaries (Table B-1). Figure 5 shows the priority of each beneficiary with the contributing stakeholder groups in colour, and Figure 6 adds them up into Beneficiary Classes.',
    'A stakeholder group without a beneficiary profile loses its priority, so the total can be below 100.',
    'New terms: Beneficiary Class, Beneficiary Subclass I, Result, % of total.'] };
  H['2.4'] = { text: [
    'Each beneficiary is linked to the Ecosystem Attributes it needs (percentages sum to 100) and its priority flows to them in proportion.',
    'Table 5 lists the top 15 individual Ecosystem Attributes with their Result and % of total (Table B-2 has all of them). Figure 7 shows the priority of each Ecosystem Attribute with the contributing Beneficiary Classes in colour, and Figure 8 adds them up into Ecological End-Products.',
    'A high Ecosystem Attribute is one that many high-priority beneficiaries depend on.',
    'New terms: Ecological End-Product, Ecosystem Attribute, Result, % of total.'] };
  H['2.5'] = { text: [
    'Table 6a splits the result of each of the top 15 Ecosystem Attributes among your stakeholder groups; each row adds up to its total and darker cells are larger.',
    'Table 6b gives, for each Ecosystem Attribute, the number of stakeholder groups with interest, the effective number of stakeholder groups (n_eff), its class, the top stakeholder group and its share of the interest.',
    'n_eff tells how many stakeholder groups really share an Ecosystem Attribute: 1 means one stakeholder group holds all of it; 4 means it is spread as if four stakeholder groups held equal parts. It matters because shared interests are a basis for cooperation and stakeholder-specific interests need their own engagement.',
    'Table 6c shows which of the top 15 Beneficiary Subclasses I contribute to each of the top 15 Ecosystem Attributes (shading as in Table 6a).',
    'New terms: n_eff (effective number of stakeholder groups), class of shared interest (defined below), top share (the part of the interest that the top stakeholder group holds).'],
    htmlFn: function () {
      if (!window.APP || !APP.sharedRows || !APP.res) return '';
      var cnt = {}; APP.CLASS_EXAMPLES.forEach(function (c) { cnt[c[0]] = 0; });
      APP.sharedRows().forEach(function (r) { cnt[r.cls] = (cnt[r.cls] || 0) + 1; });
      var n = APP.sharedRows().length;
      return '<p><b>Definition of classes of shared interest and how many of your top ' + n + ' Ecosystem Attributes fall in each</b></p>' + APP.table('tbl_class_rules', ['Class', 'Definition', 'Ecosystem Attributes of your top ' + n], APP.CLASS_EXAMPLES.map(function (c) { return [c[0], c[1], cnt[c[0]]]; }), [2]);
    } };
  H['3'] = { text: [
    'The 3D socio-ecological system has stakeholder groups on the x axis, Beneficiary Classes on the y axis and Ecological End-Products on the z axis. Each axis runs from 0% to 100% in rank order and the width of an item is its system share. The labels x1, y1 and z1 are the items of rank 1.',
    'Shares of the system (the lengths of the cube axes): Stakeholder Share = Stakeholder Group Priority (Result of Table A-1) divided by the sum of all Stakeholder Group Priorities (only groups with a beneficiary profile in your FST file). Beneficiary Class Share and Ecological End-Product Share = the sum of all profile shares of the system in that class or end-product.',
    'Profile columns (what the stakeholder profiles hold): Stakeholder Share (profile) = the sum over the rows of Stakeholder Share x Beneficiary Share x Ecosystem Attribute Share, a part of the whole system. Beneficiary Class Share (profile) = the % of the priority of the stakeholder group that its profile gives to the beneficiaries of the row (step 2.3). Ecological End-Product Share (profile) = the % of the priority of those beneficiaries that their profiles give to the attributes of the row (step 2.4).',
    'The Stakeholder Share (profile) of all profile rows of the system adds up to 100%.',
    'A cell is one stakeholder group (x) with one Beneficiary Class (y) and one Ecological End-Product (z). Cell size = the space the cell takes in the cube = Stakeholder Share x Beneficiary Class Share x Ecological End-Product Share (all three of the system). The cell profile share is the sum of the profile shares of the profile rows inside the cell.',
    'Table 7 lists the profile rows of your selection in five levels (stakeholder group, Beneficiary Class, Beneficiary Subclass I, Ecological End-Product, Ecosystem Attribute), with blue for the stakeholder group, two purples for Beneficiary Class and Subclass I and two greens for Ecological End-Product and Ecosystem Attribute. Its columns give first the system (Stakeholder position on the x axis, class and end-product shares, Cell size) and then the profile shares. Numbers show on the stakeholder group row and on the lowest level opened. A dash means the row is above that level; rows below a cell repeat the values of the cell. Scroll sideways to see all columns.',
    'Figure 9 draws the profile shares as bands from stakeholder groups to Beneficiary Classes to Ecological End-Products (the selection in blue). Figure 10 is the cube: the selected cells are orange and the selected axis bars are red.',
    'The cell inspector has one row per orange cell: Cell size, Profile share and, in "n of N" form, how many of the N Beneficiary Subclasses I and Ecosystem Attributes of the cell the stakeholder group profile reaches.',
    'New terms: system share, profile share of a row, Stakeholder Share, Beneficiary Share, Beneficiary Class Share, Ecosystem Attribute Share, Ecological End-Product Share, Stakeholder Share (profile), Cell, Cell size, x#, y#, z#.'] };
  H['4.1'] = { text: [
    'Table 1 has one row per target of each alternative: the stakeholder groups that champion it, the Beneficiary Subclasses I and the Ecosystem Attributes it affects most (2 to 5 of each, 3 recommended).',
    'The overview lists the targets of each alternative; step 4.2 gives them indicators and ratings.',
    'New terms: alternative, code, target.'] };
  H['4.2'] = { text: [
    'Table 8 has one row per target of each alternative and merges Table 1 and Table 2 of Task 9: Alternative (full name), Code and Description (from step 4.1), Axis (Stakeholder group, Beneficiary Subclass I or Ecosystem Attribute), Target, Indicator, Open data source, Effect rating and Evidence grade. Step 4.3 shows the same table (read-only).',
    'Every alternative has 1 to 3 indicators. Every target gets the effect rating of the indicator that measures it (the highest rating when several indicators measure it). A target without an indicator has 0.33 effect rating and J evidence grade.',
    'The effect rating (1, 0.67, 0.33 or 0.11) says how strongly the alternative changes the target. The evidence grade says what supports the rating: A (calculated from your own site data), E (published evidence of the effect) or J (your team judgment).',
    'New terms: indicator, data source, effect rating, evidence grade.'] };
  if (old['4.2'] && old['4.2'].html) H['4.2'].html = old['4.2'].html;
  H['4.3'] = { text: [
    'Box (x / y / z): the range of x#, y# and z# that holds the targets of the alternative, from the lowest to the highest item on each axis. The box includes the items between them. A targeted Beneficiary Subclass I or Ecosystem Attribute is placed in its Beneficiary Class or Ecological End-Product.',
    'Box volume: the space the box takes in the cube = x width x y width x z width.',
    'Box profile share: the part of the profiles of the proposing stakeholder groups (the groups the alternative targets) that falls inside the box. The whole box is all profile rows of the proposing stakeholder groups.',
    'Target profile share: for each target, the profile share of every row in the system with that target, times its effect rating from step 4.2 (0.33 if no indicator measures it); added by axis (subtotals) and in total. The total is a score from 0 to 300. The three subtotals are the values of Stakeholder support, Beneficiaries participation and Environmental impact of the alternative.',
    'Profile share before rating is the target share of the system; Effect rating is the value used from step 4.2. Box overlap is the space two boxes share in the cube.',
    'Figure 11: bands follow the profiles of the proposing stakeholder groups from the alternative to the stakeholder groups (Stakeholder Share), their Beneficiary Classes (Beneficiary Share) and Ecological End-Products (Ecosystem Attribute Share). The dark part goes to your targets; the light part is the rest of the whole box.',
    'Figure 12: the light box of each alternative is its Box volume; the solid cells are where its targets meet.',
    'Subclass and attribute tables (one alternative): Times = how many proposing stakeholder groups (Beneficiary Subclasses I) or group x beneficiary pairs (Ecosystem Attributes) include it; Share of the whole box = its part of the profiles of the proposing groups; Target = a target of the alternative. Times is for information only.',
    'New terms: Box, Box volume, Box profile share, Target profile share, Box overlap, proposing stakeholder groups.'] };
  // ---- Stages 5 to 7 (Dev B): DEFINITIONS text
  H['5.1'] = { text: [
    'AHP turns the judgments of your team into the weight of each criterion. You compare the four criteria two at a time (6 pairs) on Saaty\'s 1-9 importance scale: 1 = equally important, 3 = moderately, 5 = strongly, 7 = very strongly and 9 = extremely more important; 2, 4, 6 and 8 lie in between.',
    'Criteria: Stakeholder support, Beneficiaries participation and Environmental impact are the Target profile share subtotals of an alternative (step 4.3); Feasibility is the Proposer capacity of its proposing stakeholder groups (Level of Influence + Rights + Economic Interest, divided by 300).',
    'The table shows the weights of each member from his or her own judgments (the weights of a member add up to 1). The consistency ratio CR checks that the judgments do not contradict each other; below 0.10 is acceptable. You compare the four criteria, not your alternatives: the alternatives are compared in step 5.3.',
    'New terms: pairwise judgment, Saaty scale, criterion weight, lambda max, CI (consistency index) and CR (consistency ratio).'] };
  H['5.2'] = { text: [
    'Synthetic members stand for stakeholder groups that are not at your table: the top stakeholder group targeted by each alternative plus two outside stakeholder groups that no alternative targets. Their judgments come from what their stakeholder group gains from the alternatives (the larger the difference between alternatives on a criterion, the more weight it gets); their Feasibility stake is their own capacity (Level of Influence, Rights and Economic Interest).',
    'Table 9 lists the pairwise judgment of every member on Saaty\'s 1-9 scale: 1 to 9, or 1/2 to 1/9 when the second criterion of the pair is more important. The last row is the geometric mean of all members, pair by pair.',
    'Table 10 lists the criterion weights of every member and its CR. The last row (All members, used) is the AHP of the geometric mean of all judgments: these weights are used in the rest of Stage 5 and in Stage 6, and its CR must be below 0.10. A high CR in a synthetic member comes from rounding to the Saaty scale and is a note, not an error.',
    'New terms: synthetic member, outside member, geometric mean, Feasibility stake.'] };
  H['5.3'] = { text: [
    'The decision matrix has one row per alternative and one column per criterion: the scores of Stage 4 (the Target profile share subtotals for Stakeholder support, Beneficiaries participation and Environmental impact, and the Proposer capacity for Feasibility).',
    'Table 11 compares the alternatives two at a time under each criterion. The value is the judgment used: the ratio of the two scores, limited to 1/9 to 9 (a score of 0 or a ratio beyond 9 is capped). Table 12 gives the local priorities: how the alternatives rank under each criterion (every column adds up to 1).',
    'Table 13: the global priority of an alternative is the sum over the criteria of weight (Table 10, All members) x local priority; the highest wins and rank 1 is the best. The margin is (best - second) / best; below 5% is a near tie.',
    'New terms: decision matrix, judgment used, capped judgment, local priority, global priority, margin.'] };
  H['6.1'] = { text: [
    'TOPSIS ranks the alternatives by how close they are to an ideal alternative that is best on every criterion and how far they are from an anti-ideal alternative that is worst on every criterion, using the decision matrix and the criterion weights of Table 10 (All members).',
    'Normalization removes the units: r = score / column norm, where the column norm is the square root of the sum of squares of the column. The weighted matrix is weight x r. The ideal A+ is the best weighted value of each column and the anti-ideal A- the worst; the darker rows show the column norm, A+ and A-.',
    'Table 14: S+ is the distance to the ideal, S- the distance to the anti-ideal and the closeness C = S- / (S+ + S-) lies between 0 and 1: close to 1 is close to the ideal, a value near 0 is a result, not an error. Rank 1 has the highest C.',
    'Rank stability repeats TOPSIS without one criterion at a time: if the ranking never changes, no single criterion decides the result. TOPSIS uses the scores directly instead of pairwise judgments, and a high score on one criterion can compensate a low score on another.',
    'New terms: normalization, ideal (A+), anti-ideal (A-), distance (S+ and S-), closeness coefficient (C), rank stability.'] };
  H['7'] = { text: [
    'Table 15 puts the AHP global priority and rank next to the TOPSIS closeness and rank of each alternative. Compare ranks and winners, not the numbers: AHP priorities add up to 1, TOPSIS closeness lies between 0 and 1.',
    'AHP and TOPSIS answer different questions (table in the Results). Agreement means that the recommendation does not depend on the method.',
    'Robustness: a winner that rests on grade J ratings is less certain than one on grade A; the break-even weight is the weight at which another alternative overtakes the winner ("never" means no weight does); the rating test moves one effect rating one level at a time. The robustness tables are optional for the report.',
    'New terms: robustness, break-even weight, dominates.'] };
  var out = {};
  Object.keys(old).forEach(function (k) { out[k] = old[k]; });
  Object.keys(H).forEach(function (k) { out[k] = H[k]; });
  T.howto = out;
  var outI = {};
  Object.keys(oldI).forEach(function (k) { outI[k] = oldI[k]; });
  Object.keys(H).forEach(function (k) { outI[k] = H[k]; });
  T.individual.howto = outI;

  // ---- statements (EVALUATION box)
  var s = T.say;
  s['2.3a'] = 'The Beneficiary Classes {classes} together make up {p} of the beneficiary prioritization; the leading Beneficiary Subclasses I are {subs}.';
  s['2.4a'] = 'The top Ecosystem Attribute, {a1}, was valued by {n1} Beneficiary Classes ({m1} Beneficiary Subclasses I) and received the greatest score from {b1}.';
  s['2.4c'] = '{cats} make up {p} of the total result for the Ecosystem Attributes (Figure 8).';
  s['2.4d'] = 'These are the Ecosystem Attributes to use when you design your alternative solutions.';
  s['2.5a'] = '{a}, the Ecosystem Attribute with the largest result, is held by {neff} effective stakeholder groups (cooperation potential).';
  s['2.5a_none'] = '{a}, the Ecosystem Attribute with the largest result, is held by {neff} effective stakeholder groups (cooperation potential). None of the top 15 Ecosystem Attributes is stakeholder-specific or concentrated.';
  s['2.5b'] = 'Prioritize the top shared Ecosystem Attributes ({shared}) in the design of alternatives, because many stakeholder groups gain from them. Plan monitoring and assessment of the stakeholder-specific or concentrated Ecosystem Attributes ({specific}) together with the stakeholder group or groups that hold them.';
  s['3.share'] = 'Stakeholder Share of {g} = Stakeholder Group Priority / Sum of all Stakeholder Groups Priority (step 2.2, Table A-1) = {r} / {s} = {p}.';
  s['3.selection'] = 'Your selection: {n} profile rows in {cells} cell(s), profile share {x}.';
  s['3.high'] = 'Cells with a high profile share are the combinations of stakeholder group, Beneficiary Class and Ecological End-Product that your FEGS profiles connect most strongly.';
  s['3.low'] = 'Cells with a large cell size and a small profile share are combinations that your FEGS profiles hardly connect. A solution alternative that targets them needs an indicator with an A or E evidence grade (step 4.2) to show its effect.';
  s['3.out'] = '{names} {has} no beneficiary profile in your FST file and is not part of the 3D system.';
  s['4.2a'] = '{a}: {k} indicator(s) measure {n} of its {m} targets; {u} target(s) have no indicator (0.33 effect rating, J evidence grade). Evidence grades: A {ga}, E {ge}, J {gj}.';
  s['4.3a'] = '{c} has a Box volume of {bv} of the cube and a Box profile share of {bps} of the profiles of its proposing stakeholder groups. A large box with a small Box profile share spreads over many items that its proposing groups care little about; a small box with a large Box profile share is focused on what they care about.';
  s['4.3b'] = 'Its Target profile share is {tps} of 300: Stakeholder support {x}, Beneficiaries participation {y}, Environmental impact {z}. A low subtotal points to targets with a small share of the system, to targets that no indicator measures (0.33 effect rating) or to a weak effect rating.';
  s['4.3c'] = 'A large Box overlap means two alternatives work in the same part of the system: they may compete for it or cooperate in it.';
  s['4.3d'] = 'In Figure 11 and the subclass and attribute tables, an item with high Times and a large Share of the whole box that is not a target is a priority of the proposing groups that the alternative leaves out.';

  // ---- Stages 5 to 7: names, tasks, confirmations (R11), statements and the expanded method table
  T.stepNames['4.2'] = 'Indicators, effect ratings and evidence grades (Table 8)';
  T.stepNames['5.2'] = 'AHP: synthetic members and criterion weights';
  T.stepNames['5.3'] = 'AHP: comparing the alternatives and synthesis';
  T.stepNames['6.1'] = 'TOPSIS: closeness to the ideal';
  ['5.1', '5.2', '5.3', '6.1', '7'].forEach(function (k) { T.stepTasks[k] = 'Task 10'; });
  var conf = {
    '5.1': 'I understand that my pairwise judgments set how important each criterion is.',
    '5.2': 'I understand how the judgments of the synthetic members combine with mine into the criterion weights.',
    '5.3': 'I understand how the criterion weights and the pairwise comparison of the alternatives give each alternative its global priority.',
    '6.1': 'I understand how TOPSIS ranks the alternatives by their distance to the ideal and anti-ideal solutions.',
    '7': 'I understand why AHP and TOPSIS agree or disagree on my alternatives.' };
  Object.keys(conf).forEach(function (k) { T.confirm[k] = conf[k]; T.individual.confirm[k] = conf[k]; });
  ['5.4', '6.2'].forEach(function (k) { delete T.stepNames[k]; delete T.stepTasks[k]; delete T.confirm[k]; delete T.howto[k]; delete T.individual.howto[k]; delete T.individual.confirm[k]; });
  s['5.2w'] = 'The weights used in the rest of the analysis come from the judgments of all {n} members (CR {cr}): Stakeholder support / Beneficiaries participation / Environmental impact / Feasibility = {w}.';
  s['5.3a'] = '{a} has the highest global priority and wins with a {m}% margin over {b} (margin = (best - second) / best).';
  s['5.3b'] = 'Order of the criterion weights: {order} (CR {cr}).';
  s['5.3c'] = 'Global priorities: {list}.';
  s['5.3d'] = 'The margin is below 5%, so this is a near tie: report both alternatives.';
  s['6.1'] = 'TOPSIS uses the weights (Stakeholder support / Beneficiaries participation / Environmental impact / Feasibility) = {w} ({source}).';
  s['6.1a'] = '{a} is closest to the ideal (closeness C = {c}); {b} has C = {c2}; {w} is farthest from the ideal (C = {d}).';
  s['6.1b_same'] = 'The ranking does not change when any single criterion is removed, so the result does not depend on one criterion.';
  s['6.1b_diff'] = 'The ranking changes when {list} is removed: the result depends on that criterion.';
  if (T.methodTable) T.methodTable.rows = [
    ['Which question does the method answer?', 'How much do we prefer each alternative, given our judged importance of the criteria and the pairwise comparison of the alternatives under each criterion?', 'Which alternative is closest to the best possible scores and farthest from the worst, given the same criterion weights?'],
    ['How is the answer built?', 'Each alternative gets a local priority under each criterion (from the ratio of the scores); the global priority is the weighted sum of its local priorities.', 'The scores are normalized and weighted; each alternative is measured by its distance to the ideal and to the anti-ideal alternative and ranked by the closeness coefficient.'],
    ['What does it mean when the methods agree or disagree?', 'If both methods rank the same alternative first, the recommendation does not depend on the method.', 'If they disagree, one alternative wins by relative advantage (AHP) and another by distance to the ideal (TOPSIS): state the result as a condition and check which criterion or score separates them (rank stability and robustness).']
  ].concat(T.methodTable.rows);
})();

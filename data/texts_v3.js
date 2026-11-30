/* Version 3 texts (loaded after texts.js and texts_v2.js): stage numbering from 1 (stage 1 = project and FST file, stage 2 = FEGS results
   steps 2.1 to 2.5, stage 3 = 3D system, stage 4 = alternatives, stage 5 = AHP, stage 6 = TOPSIS, stage 7 = comparison, stage 8 = downloads),
   wording for teams and individuals ("you / your team"), report figure and table names for stages 1 and 2.
   In the right-hand column, values that change with the uploaded file are shown in braces {like this}. */
(function () {
  'use strict';
  var T = window.TEXTS, s = T.say;
  T.stages = [
    { id: 1, name: 'Project and FST file' }, { id: 2, name: 'FEGS results' }, { id: 3, name: '3D system' }, { id: 4, name: 'Alternatives' },
    { id: 5, name: 'AHP' }, { id: 6, name: 'TOPSIS' }, { id: 7, name: 'MCDA comparison' }, { id: 8, name: 'Downloads' }
  ];
  T.banner = 'Your work lives only in this page. If you refresh or leave the page you restart from Stage 1. Nothing is saved on a server. Keep your .fegs file and download your results in Stage 8. Teams work on this one computer: every member enters judgments here, one after another.';

  var names = { '1.1': 'Project information and FST file', '2.1': 'Stakeholder prioritization criteria', '2.2': 'Stakeholder groups', '2.3': 'Beneficiary profiles',
    '2.4': 'Environmental attribute profiles', '2.5': 'Stakeholder interests by environmental attribute', '3': '3D socio-ecological system' };
  var tasks = { '1.1': 'Task 1 and your FEGS Scoping Tool file', '2.1': 'Task 2 (Table 2, Figure 2)', '2.2': 'Tasks 3 and 4 (Table A-1, Figure 3)', '2.3': 'Tasks 5 and 6 (Table B-1, Figures 5 and 6)',
    '2.4': 'Task 7 (Table B-2, Figures 7 and 8)', '2.5': 'Task 8 (Table 6)', '3': 'Task 9 preparation' };
  Object.keys(names).forEach(function (k) { T.stepNames[k] = names[k]; T.stepTasks[k] = tasks[k]; });
  ['0.1', '0.2'].forEach(function (k) { delete T.stepNames[k]; delete T.stepTasks[k]; delete T.confirm[k]; delete T.howto[k]; });

  T.confirm['1.1'] = 'The project information is the same as in our report (Task 1), this is the final FST project file of our team and the summary of the file is what we expect.';
  T.confirm['3'] = 'These axes, cut points and the 3D system are the system we will use to design alternatives.';
  T.confirm['2.1'] = 'This matches Table 2 and Figure 2 in our report.';
  T.confirm['2.2'] = 'This matches Table A-1 and Figure 3 in our report.';
  T.confirm['2.3'] = 'This matches Table B-1 and Figures 5 and 6 in our report.';
  T.confirm['2.4'] = 'This matches Table B-2 and Figures 7 and 8 in our report.';
  T.confirm['2.5'] = 'This matches Table 6 in our report.';
  T.individual.confirm = T.individual.confirm || {};
  ['0.1', '0.2'].forEach(function (k) { delete T.individual.confirm[k]; delete T.individual.howto[k]; });
  T.individual.confirm['1.1'] = 'The project information is the same as in my report (Task 1), this is my final FST project file and the summary of the file is what I expect.';
  T.individual.confirm['3'] = 'These axes, cut points and the 3D system are the system I will use to design alternatives.';
  T.individual.confirm['2.1'] = 'This matches Table 2 and Figure 2 in my report.';
  T.individual.confirm['2.2'] = 'This matches Table A-1 and Figure 3 in my report.';
  T.individual.confirm['2.3'] = 'This matches Table B-1 and Figures 5 and 6 in my report.';
  T.individual.confirm['2.4'] = 'This matches Table B-2 and Figures 7 and 8 in my report.';
  T.individual.confirm['2.5'] = 'This matches Table 6 in my report.';

  var how11 = [
    'Write down the decision you are supporting and its boundaries. Everything later in this website (stakeholder groups, beneficiaries, environmental attributes, alternatives) refers to this decision.',
    'Decision question: one sentence that starts with "How should ..." and names who decides and what is decided. Boundaries: spatial (where), temporal (for how long and by when) and functional (which functions or services are in or out).',
    null,
    'Use the FEGS Scoping Tool (FST) 1.8.0 to enter the weights, score the stakeholder groups, build the beneficiary profiles and the environmental attribute profiles. Save with File > Save and upload the .fegs file below the boundaries.',
    'The page reads the file only in your browser; it is not sent anywhere. If a check fails, fix the problem in the FST, save, and upload the file again. All later results are recalculated from the new file.',
    'Names and categories must follow NESCS Plus (the classification the FST uses). A name that is in neither list fails the check. A known misspelling in a stakeholder group name is corrected everywhere after this step; the original spelling is shown only in the information message of this step.'
  ];
  T.howto['1.1'] = { text: how11.map(function (t) { return t === null ? 'You work as a team on one computer: enter the number of members and every name now, because each member enters AHP judgments later.' : t; }) };
  T.individual.howto['1.1'] = { text: how11.map(function (t) { return t === null ? 'You work individually: enter your name. You enter your own AHP judgments later on this page.' : t; }) };

  T.howto['2.1'] = { text: [
    'The weights say how much each criterion matters when your stakeholder groups are prioritized. In the FST the most important criterion is given 100 and the others are weighted relative to it, but only the proportions matter. A weight of 0 means the criterion is ignored.',
    'Figure 2 (pie chart) shows each weight as a percentage of the sum of all weights. This percentage is the share of the decision that the criterion drives. Table 2 lists the weights.'] };
  T.howto['2.2'] = { text: [
    'Each stakeholder group is scored 0 to 100 on every criterion. The result of a group is the weighted average of its scores: result = sum of (weight x score) / sum of weights.',
    'In Figure 3 each bar is one stakeholder group. The segments are the contributions of the criteria (weight x score) and the x-axis is the measure of relative priority. A longer bar means a higher priority. Compare the segments to see why a group ranks where it does. Table A-1 lists the groups by rank; groups with exactly the same result share a rank (ties are allowed).'] };
  T.howto['2.3'] = { text: [
    'Each stakeholder group is divided into beneficiary types (percentages sum to 100). The priority of a group is passed to its beneficiaries in proportion to these percentages: beneficiary result = sum over groups of (group result x percentage) / sum of all group results.',
    'Groups with no beneficiary profile lose their priority: it never reaches a beneficiary. Table B-1 lists the top 15 beneficiary subcategories by result. In Figure 5 each bar is one beneficiary and its sections show which stakeholder groups contribute to it. Figure 6 shows the beneficiary categories (the classes of the NESCS Plus classification) as a pie chart.'] };
  T.howto['2.4'] = { text: [
    'Each beneficiary is linked to the environmental attributes it values (percentages sum to 100). The priority of the beneficiary is passed to the environmental attributes: environmental attribute result = sum over beneficiaries of (beneficiary result x percentage) / sum of all beneficiary results.',
    'A beneficiary without an environmental attribute profile loses its priority. The results show which environmental attributes are relevant for evaluating alternatives, why they are relevant and which biological and environmental features to focus on for model development.',
    'Table B-2 lists the top 15 environmental attribute subcategories. In Figure 7 each bar is one environmental attribute and its sections show the beneficiary categories that contribute to it. Figure 8 shows the environmental attribute categories as a pie chart.'] };
  T.howto['2.5'] = { text: [
    'Table 6 splits the result of each of the top 15 environmental attributes among your stakeholder groups: a group holds a share of a beneficiary, and the beneficiary contributes to the environmental attribute. Darker cells are larger values; the shading is the one of the Tillamook report.',
    'Table 6b gives for each environmental attribute the number of stakeholder groups with an interest (a result above 0), the number of groups that hold at least 5% of the row, and the effective number of groups n_eff = 1 / sum of squared shares (n_eff equals n when n groups hold equal shares).',
    'Table 6c lists the four classes. Shared environmental attributes have cooperation potential; stakeholder-specific or concentrated ones may bring conflict or a single champion. Because your file may not contain every class, the table shows one made-up example for each class.'] };

  // statements (what your results say): variable values are put in braces by the page
  s['1.1a'] = 'Project {project} for {course}. {who}';
  s['1.1b'] = 'The FST file {project} has {groups} stakeholder groups, {bcats} of the {nbcats} beneficiary categories of the NESCS Plus classification ({bsubs} beneficiary subcategories) and {acats} of the {nacats} environmental attribute categories of the NESCS Plus classification ({asubs} environmental attribute subcategories).';
  s['2.1a'] = '{top}, assigned a weight of {w}, drives {p} of the total decision.';
  s['2.1a_tie'] = '{top}, each assigned a weight of {w}, together drive {p} of the total decision ({each} each).';
  s['2.1b'] = '{top} is defined as: {def} Groups that score high on it gain the most priority.';
  s['2.1c'] = 'Criteria with a weight of 0 are ignored in the prioritization: {zero}.';
  s['2.2a'] = '{g} ranks first mainly because of {crit} (contribution {c} of its result {r}).';
  s['2.2a_tie'] = '{g} rank first together (result {r}); the largest contribution of {g1} comes from {crit}.';
  s['2.2b'] = '{g1} and {g2} have the most similar scores across the criteria and mainly differ in {diff}.';
  s['2.2b_same'] = '{g1} and {g2} have identical scores on every criterion, so they share the same rank.';
  s['2.2c'] = 'All stakeholder groups scored above 0 for {pos}.';
  s['2.2d'] = 'All stakeholder groups have the same score for {same}.';
  s['2.3a'] = '{classes} together make up {p} of the beneficiary prioritization. The leading beneficiary subcategories are {subs}. Consult or engage the people in these beneficiary categories first when you plan design, monitoring and engagement.';
  s['2.3b'] = 'The beneficiary result adds up to {r} of 100 because stakeholder groups without a beneficiary profile lose their priority ({lost} lost).';
  s['2.4a'] = 'The top environmental attribute, {a1}, was valued by {n1} beneficiary categories ({m1} beneficiary subcategories) and received the greatest score from {b1}.';
  s['2.4b'] = '{a2} ranked second, valued by {list2}.';
  s['2.4c'] = '{cats} make up {p} of the total result for the environmental attributes (Figure 8).';
  s['2.4d'] = 'These results show which environmental attributes are relevant for evaluating your alternatives, why they are relevant and which biological and environmental features to focus on for model development. Different beneficiaries may value the same environmental attribute but disagree on how it shows up at your site.';
  s['2.5a'] = '{a}, the environmental attribute with the largest result, is held by {neff} effective stakeholder groups (cooperation potential); {b} is concentrated in {g1} and {g2}.';
  s['2.5a_none'] = '{a}, the environmental attribute with the largest result, is held by {neff} effective stakeholder groups (cooperation potential). None of the top 15 environmental attributes is concentrated in one or two groups.';
  s['2.5b'] = 'Prioritize the shared environmental attributes ({shared}) in the design of alternatives, because many stakeholder groups gain from them. Plan monitoring and assessment of the stakeholder-specific or concentrated environmental attributes ({specific}) together with the stakeholder group or groups that hold them.';
  s['2.5c'] = 'Among your top {n} environmental attributes: {ns} stakeholder-specific, {nc} concentrated (2 groups), {nh} shared and {np} partly shared.';
  s['3a'] = 'The largest slices of the system are {x} ({px}) on X, {y} ({py}) on Y and {z} ({pz}) on Z.';
  s['3b'] = 'Number of slices: {nx} stakeholder groups, {ny} beneficiary items and {nz} environmental attribute items.';
  delete s['0.1']; delete s['0.2'];

  // ---- Stage 4: the two Task 9 tables
  T.stepNames['4.1'] = 'Strategy table (Table 1)'; T.stepNames['4.2'] = 'Indicators, effect ratings and decision matrix (Table 2)'; T.stepTasks['4.1'] = 'Task 9'; T.stepTasks['4.2'] = 'Task 9';
  T.confirm['4.2'] = 'The indicators, effect ratings, effects and the decision matrix are as agreed in our team.';
  T.individual.confirm['4.2'] = 'The indicators, effect ratings, effects and the decision matrix are as I decided.';
  T.howto['4.1'] = { text: [
    'An alternative is a strategy that changes the system (for example restore a wetland, raise a road, build a trail). Table 1 has one row per alternative: full name, code (2 to 5 letters), description (what is built or changed, where, how big, compared with the baseline), the stakeholder groups that champion it, the beneficiaries most affected and the environmental attributes most affected.',
    'Choose 2 to 5 targets on each axis (3 is recommended). The target beneficiaries and environmental attributes do not have to belong to the profiles of the target stakeholder groups: this is a design choice that lets a solution serve people and ecosystem features beyond the targeted groups (the price is a lower linkage L). Alternatives must differ by at least 2 targets on each axis (1 when one of them has only 2 targets).',
    'You can type Table 1 or upload it as a CSV file: download the empty template, fill it in (separate several targets in one cell with |) and upload it. The codes must be unique.'] };
  T.howto['4.2'] = { text: [
    'Table 2 engineers each alternative with 1 to 3 indicators based on open data. Each row has: the target from Table 1 that the indicator measures; the indicator (the quantity you would measure to show the change in that target, with its unit); the open data source (name of the public dataset and the agency that publishes it); the effect rating (how strongly the alternative changes this target) and the evidence grade (how you know the size of the effect). You can type Table 2 or upload it as a CSV file (empty template provided).',
    'Effect rating: 1 = the target is directly changed by the alternative; 0.67 = strong indirect benefit; 0.33 = moderate indirect benefit; 0.11 = small indirect benefit. Evidence grade: A = calculated from your own site data; E = supported by a published study, report or database about a similar intervention; J = your reasoned judgment, when no data or study is available.',
    'Rating rule: every target counts with rating 1 unless an indicator rates it; when several indicators measure the same target the highest rating is used. X, Y and Z of an alternative = sum over its targets of (share of the target on that axis x rating). L (SES linkage) = sum over the target beneficiaries of h x C / 100, where h is the share of the beneficiary held by the target groups and C is the contribution of the beneficiary to the target environmental attributes. Evidence grades do not change the numbers; they are reported with the results.',
    'For every alternative also write its environmental, economic and societal effects. The decision matrix and the volumes appear in the centre as soon as all fields are complete.'] };
  s['4.1'] = 'Alternatives: {list}.';

  T.howto['3'] = { text: [
    'The 3D system is a cube with edges 0 to 1. X = stakeholder groups, Y = beneficiary categories, Z = environmental attribute categories. On every axis the items are ordered by rank: rank 1 starts at 0 and the width of a slice is its share of the total result. The grey lines on the cube faces are the cut points of the slices.',
    'Drag to rotate, use the wheel to zoom and press Reset view (under the cube) to come back. Hover a bar on an axis to read the item name; click it, or use the menus on the left, to pick that slice and see the cell inspector. At first no cell is selected.',
    'Cell volume = x share times y share times z share (the three axes are treated as independent). The linked share is how much priority really flows through the combination, following the shared-interest logic of step 2.5; volume and linked share differ because stakeholder groups do not hold all beneficiaries equally. The share h and the contribution C behind the linked share are used again in Stage 4 for the linkage L.',
    'At most the top 15 stakeholder groups are drawn. If your file has more, the rest are merged into one last slice "Other n groups", so the X axis still ends at 1 and the shares stay true.'] };

  // ---- Stages 5 to 8 (AHP, TOPSIS, comparison, downloads)
  delete T.individual.howto['5.1']; delete T.individual.howto['5.3'];
  T.howto['5.1'] = { text: [
    'The Analytic Hierarchy Process (AHP) turns judgments into weights. You compare the four criteria two at a time (X stakeholder support, Y beneficiary benefit, Z environmental benefit, L SES linkage) with the Saaty scale: 1 = equally important, 3 = moderately more, 5 = strongly more, 7 = very strongly more, 9 = extremely more (2, 4, 6, 8 in between).',
    'The judgments fill a reciprocal matrix (if A is 3 times B then B is 1/3 of A). The weights are the normalized geometric means of the matrix rows. The consistency ratio CR = CI / RI (RI = 0.90 for four criteria) should be below 0.10. A group judgment is the geometric mean of the judgments of all members; the alternatives are then compared under each criterion and the local priorities are combined with the weights into global priorities.',
    'Every member of your team enters his or her own six judgments on this computer, one after another, without looking at the others (in BEE 520 you enter your own six judgments). For each pair choose the more important criterion and by how much (for example "Z 3" means Z is moderately more important than the other).'] };
  T.howto['5.2'] = { text: [
    'Synthetic members are model stakeholders added to your team so that people who do not sit at the table are also heard. There is one synthetic member for the highest-priority stakeholder group targeted by each alternative (if that group is already taken by an earlier alternative, the next highest targeted group is used), plus two outside groups that no alternative targets. The outside groups come from a seeded random draw from your project file (the same file always gives the same groups) and you may change them.',
    'A synthetic member judges from what its group cares about. X for the group is the effect rating if the group is a target of the alternative and 0 otherwise. Y is the sum over the target beneficiaries of the share of the group in that beneficiary times the effect rating. Z is the sum over the target environmental attributes of the interest of the group in the environmental attribute (its column of Table 6, rescaled to sum to 1) times the effect rating. L is the linkage restricted to the beneficiaries the group holds. The stake of the group in a criterion is the range of its values across the alternatives divided by the range of the overall decision matrix; the judgment between two criteria is the Saaty value nearest to the ratio of the two stakes, limited to 1/9 to 9.',
    'Synthetic members are optional extra voices: you can carry forward your own judgments only or your judgments plus the synthetic members, and you should report both. Synthetic judgments can be inconsistent (a high CR) because they are rounded to the Saaty scale; a note is shown but it does not block.'] };
  T.howto['5.3'] = { text: [
    'The group judgment is the geometric mean of the judgments of all members, pair by pair. Two versions are shown side by side: your own judgments only, and your judgments plus the synthetic members. You choose which version to carry forward (default: with the synthetic members) and you should report both. The consistency ratio CR must be below 0.10 for the version you carry forward.',
    'The spread of a pair is the largest minus the smallest of ln(judgment) among the human members (the synthetic members are shown separately because they are built from rules). The pair with the widest spread is where the members disagree most: discuss it and write down why they disagree and how you resolve it. If you work alone (BEE 520) there is no disagreement to discuss: explain your strongest judgment, the pair where you chose the highest value, and why.'] };
  T.howto['5.4'] = { text: [
    'For each criterion the alternatives are compared two at a time. The ratio judgment of A over B is the ratio of their scores in the decision matrix, limited to 1/9 to 9 (0.5 means B is twice as good as A). You may override a ratio judgment if the ratio does not reflect what you know; an override must be between 1/9 and 9 and needs a reason. A ratio that comes from a score of 0 is capped at 9 (or 1/9) automatically; this is not an override and needs no reason. Local priorities are the normalized geometric means of the rows.',
    'The global priority of an alternative is the sum over the criteria of (criterion weight x local priority). The margin is (best - second) / best. A margin below 5% is a near tie.'] };
  T.howto['6.1'] = { text: [
    'TOPSIS (Technique for Order of Preference by Similarity to Ideal Solution) ranks the alternatives by their distance to an ideal alternative. It needs the same decision matrix (X, Y, Z, L) and a set of criterion weights. All four criteria are benefits: higher is better.',
    'Steps: (1) vector normalization r = x / square root of the sum of squares of the column; (2) weighted values v = weight x r; (3) ideal alternative A+ (the best value of every criterion) and anti-ideal A- (the worst value); (4) distances S+ to the ideal and S- to the anti-ideal; (5) closeness C = S- / (S+ + S-), between 0 and 1. A higher C is better.',
    'By default TOPSIS uses the AHP weights you carried forward. You may test another set: the weights of a group judgment that uses other synthetic outside groups. This shows how much the ranking depends on who is heard.'] };
  T.howto['6.2'] = { text: [
    'Normalization removes the units of the criteria so that they can be combined. The weighted matrix shows how much each criterion contributes. The ideal row takes the best weighted value of each column; the anti-ideal row the worst.',
    'C close to 1 means the alternative is close to the ideal and far from the anti-ideal. A closeness near 0 means the alternative is close to the anti-ideal; it is a result, not an error. Rank stability: the table repeats TOPSIS after removing each criterion in turn (weights renormalized). If the ranking never changes, no single criterion decides the result.'] };
  T.howto['7'] = { text: [
    'AHP and TOPSIS answer the same question in different ways. AHP builds the scores from pairwise comparisons: each member judges, the geometric mean is the group result and a consistency check tells you whether the judgments contradict each other. TOPSIS needs a complete decision matrix and only needs weights.',
    'Both methods are compensatory: a weak result on one criterion can be offset by a strong result on another. TOPSIS rewards balanced alternatives, those close to the ideal on all criteria together. Its ideal and anti-ideal come from the alternatives you compare, so adding or removing an alternative can change the ranking of the others; the same can happen with AHP in the distributive mode used here.',
    'The final table lists the rank and the score of each alternative under each method. Scores are not comparable between methods (AHP priorities sum to 1, TOPSIS closeness is between 0 and 1): compare ranks and winners. If the winner changes between methods, state the result as a condition. You can also test more members: this returns to the synthetic members with more outside groups and recalculates the later steps.',
    'Robustness panel (required for BEE 520, optional for BEE 420). (a) The targets, effect ratings and evidence grades of the winner and the runner-up: a winner that depends on J ratings is less certain than one that depends on A ratings. (b) One-level rating test: one effect rating at a time is moved one level up or down on the scale 1, 0.67, 0.33, 0.11 and both methods are recalculated with the same weights. (c) Break-even weights, one row per alternative: the weight of one criterion at which that alternative overtakes the winner when the other weights are rescaled proportionally; "none in 0..1" means that no weight between 0 and 1 makes it overtake. AHP and TOPSIS are calculated separately.'],
    table: { head: ['Question about your decision', 'AHP', 'TOPSIS'], rows: [
      ['Do you have measured performance data?', 'Not required: judgments can replace data', 'Yes, a full decision matrix'],
      ['Do stakeholders need to express judgments?', 'Yes: pairwise, intuitive', 'Only the weights'],
      ['How many judgments?', 'Many: n(n-1)/2 per level', 'Few: one per criterion'],
      ['Check of judgment quality?', 'Yes: consistency ratio', 'No'],
      ['Can a new alternative change the ranking of the others?', 'Yes (distributive mode)', 'Yes (ideals change)'],
      ['Best for', 'Group judgments, qualitative criteria', 'Ranking with data, balanced options']] } };
  T.howto['8'] = { text: [
    'Download the six files for your final report: the shared-interest matrix (task8_shared_interest_matrix.csv), the screenshot of the 3D system (3d_ses.png), the decision matrix (decision_matrix.csv), the screenshot of the 3D system with your alternatives (3d_ses_alternatives.png), the comparison of the two methods (mcda_comparison.csv) and the report notes (report_notes.txt). Each file is also offered in the step that produces it. The CSV files are UTF-8 with a header row and open in Excel with accents intact; README_CSV.txt lists every column.',
    'The report notes hold the checks log (every check that failed or warned, the corrections you confirmed and the priority lost in steps 2.3 and 2.4), every confirmation, every statement and the feedback boxes for your final report. The other CSV files (inputs, tables, calculations and break-even weights) are optional and are offered only in their own step.',
    'Nothing is stored by this website. If you close or refresh the page you must start again from Stage 1, so download now.'] };

  // ---- what your results say: Stages 4 to 7 (values appear in braces)
  s['4.2a'] = 'Alternative {a}: X = {x}, Y = {y}, Z = {z}, L = {l}; its target combinations fill {v}% of the system.';
  s['4.2b'] = 'On {crit} the best alternative is {best} ({val}).';
  s['4.3a'] = '{pair}: {head} The boxes overlap by {bb}% of the system; the shared target combinations fill {v}%.';
  s['4.3b'] = 'The box overlap is usually larger than the overlap of shared target combinations, because empty space between the targets counts inside a box but not in the set of target combinations.';
  s['5.1'] = 'Weights of {member} (X, Y, Z, L): {w}; CR {cr}.';
  s['5.2'] = 'The synthetic members are {list} ({counts}). {note}';
  s['5.3a'] = 'Your own judgments give the weights {wh} with CR {crh}; with the synthetic members the weights are {wa} with CR {cra}. You carry forward {carry}.';
  s['5.3b'] = 'The members disagree most on {pair} (spread {sp}); you recorded the reason.';
  s['5.3b_one'] = 'Your strongest judgment is {pair}, and you explained it.';
  s['5.4a'] = '{a} wins with a margin of {m}% over {b} (margin = (best - second) / best).';
  s['5.4b'] = 'Order of the criterion weights: {order} (CR {cr}).';
  s['5.4c'] = 'Global priorities: {list}.';
  s['5.4d'] = 'The margin is below 5%, so this is a near tie: report both alternatives.';
  s['6.1'] = 'TOPSIS uses the weights X / Y / Z / L = {w} ({source}).';
  s['7a_agree'] = 'Both methods rank {a} first (AHP priority {pa}, TOPSIS closeness C = {ct}): the same alternative wins with both methods.';
  s['7a_diff'] = '{a} ranks first with AHP (priority {pa}) but {b} ranks first with TOPSIS (C = {ct}). {a} is preferred if you accept that a strong result on some criteria compensates a weak result on others; otherwise {b}, which is closest to the ideal on all criteria together.';
  s['G1a'] = 'The preferred alternative {a} has these targets and ratings: {list}. The runner-up {b} has: {list2}.';
  s['G1b'] = 'One-level rating test: {nA} of {nTotal} single changes of an effect rating (one level up or down) change the AHP winner and {nT} change the TOPSIS winner. The most sensitive rating is {desc}.';
  s['G1b_none'] = 'One-level rating test: no single change of an effect rating (one level up or down) changes the winner of AHP or TOPSIS. The most sensitive rating is {desc}.';
  s['G1c_ahp'] = 'AHP: {who} is the nearest alternative to overtake {a}, when the {crit} weight reaches {wstar} (now {w}); {a} stays ahead {dir} that weight.';
  s['G1c_ahp_none'] = 'AHP: no alternative overtakes {a} for any weight of any criterion.';
  s['G1c_top'] = 'TOPSIS: {who} is the nearest alternative to overtake {a}, when the {crit} weight reaches {wstar} (now {w}); {a} stays ahead {dir} that weight.';
  s['G1c_top_none'] = 'TOPSIS: no alternative overtakes {a} for any weight of any criterion.';
  s['G1d2'] = '{a} is preferred by AHP if the {crit} weight stays {dir} {wstar} (now {w}); otherwise {b}.';
  s['G1d_none'] = '{a} stays preferred by AHP for every weight of every criterion.';
  s['G1d_t'] = 'TOPSIS prefers {b} once the {crit} weight is {dir} {wstar} (now {w}).';
  s['G1d_tnone'] = 'TOPSIS keeps {a} first for every weight of every criterion.';
  s['G1_dom'] = '{a} dominates (best on X, Y, Z and L), so no break-even weight exists.';
  s['G1_disagree'] = 'At the current weights AHP prefers {a} and TOPSIS prefers {b}.';

  // ---- review round 6
  T.required520 = 'Required for BEE 520.';
  s['2.5a'] = '{a}, the environmental attribute with the largest result, is held by {neff} effective stakeholder groups (cooperation potential).';
  s['2.5a_spec'] = '{b} is stakeholder-specific: {g1} holds {share} of its result.';
  s['2.5a_conc'] = '{b} is concentrated: {g1} and {g2} together hold {share} of its result.';
  s['2.5a_none'] = '{a}, the environmental attribute with the largest result, is held by {neff} effective stakeholder groups (cooperation potential). None of the top 15 environmental attributes is stakeholder-specific or concentrated.';
  s['2.5b'] = 'Prioritize the top shared environmental attributes ({shared}) in the design of alternatives, because many stakeholder groups gain from them. Plan monitoring and assessment of the stakeholder-specific or concentrated environmental attributes ({specific}) together with the stakeholder group or groups that hold them.';
  s['2.1b'] = '{top} is defined as: {def} Groups that score high on it gain the most priority.';
  T.howto['5.1'].text.splice(2, 0, 'You compare the four criteria X, Y, Z and L, not your alternatives. The alternatives are compared later, in step 5.4.');
  T.howto['5.3'].text.push('Spread shows how much your members disagree on a pair; the largest spread is the pair to discuss.');
  T.howto['5.4'].text.push('Capping in plain words: a ratio judgment cannot be larger than 9 or smaller than 1/9. For example, if alternative A scores 0.40 and B scores 0.02 on a criterion, the ratio is 20, so the judgment is capped at 9; this is not an override.');
  T.howto['4.2'].text.push('Alternative names and targets that are very long are shortened with ... in messages.');
})();

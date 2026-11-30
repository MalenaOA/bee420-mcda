/* All fixed texts of the website in ONE place so that the teacher can review them.
   Rules: every sentence is fixed text or a fixed template. {name} placeholders are filled with numbers and names
   from the student's project (APP.fill). No LLM, no randomness.
   Each text carries its source. Sources: FST = FEGS Scoping Tool User Manual (US EPA); TR = Tillamook report
   "FEGS Analysis of Beneficiaries and Environmental Attributes for the Tillamook River Wetlands"; NESCS = National
   Ecosystem Services Classification System Plus report; WB = course instructions. */
window.TEXTS = {
  banner: 'Your work lives only in this page. If you refresh or leave the page you restart from Stage 1. Nothing is saved on the server. Keep your .fegs file and download your results in Stage 8. Team members work on this one computer.',

  stages: [
    { id: 0, name: 'Project and FST file' }, { id: 1, name: 'FEGS (Tasks 2 to 8)' }, { id: 2, name: '3D system' },
    { id: 3, name: 'Alternatives' }, { id: 4, name: 'AHP' }, { id: 5, name: 'TOPSIS' }, { id: 6, name: 'MCDA comparison' }, { id: 7, name: 'Downloads' }
  ],

  // criteria definitions (source: FST Table 2)
  criteria: {
    'magnitude': 'The likelihood and degree of potential impact to the stakeholder group as a result of the decision.',
    'influence': 'The level of influence that the stakeholder group has over the decision-making process.',
    'interest': 'The level of interest that the stakeholder group has in the decision-making process or outcome.',
    'urgency': 'The degree to which the stakeholder group would like to see a decision made or action taken quickly.',
    'proximity': 'How frequently the stakeholder group comes into contact with the area for which a decision is being made.',
    'economic-interest': 'Whether the stakeholder group has an economic interest in the outcome of the decision-making process (would their livelihoods or assets be impacted by the decision outcome).',
    'rights': 'Whether the stakeholder group has legal, property, consumer, or user rights associated with the decision-making process, the decision outcome, or the area the decision affects.',
    'fairness': 'Whether the exclusion of the stakeholder group from the decision-making process would lead to the process being viewed as unfair by the community.',
    'representation': 'Whether the stakeholder group represents any underrepresented or underserved populations.'
  },
  criteriaSource: 'Source: FST User Manual, Table 2 (definitions of the stakeholder prioritization criteria).',

  stepNames: {
    '0.1': 'Initial information', '0.2': 'Upload the FST project file', '2.1': 'Stakeholder prioritization criteria',
    '2.2': 'Stakeholder groups', '2.3': 'Beneficiary profiles', '2.4': 'Environmental attribute profiles',
    '2.5': 'Stakeholder interests by environmental attribute', '3': '3D socio-ecological system'
  },
  stepTasks: { '0.1': 'Case study Task 1', '0.2': 'FEGS Scoping Tool file', '2.1': 'Task 2 (Table 1, Figure 2)', '2.2': 'Tasks 3 and 4 (Table A-1, Figure 3)',
    '2.3': 'Tasks 5 and 6 (Table B-1, Figures 5 and 6)', '2.4': 'Task 7 (Table B-2, Figures 7 and 8)', '2.5': 'Task 8 (Table C-3)', '3': 'Task 9 preparation' },

  confirm: {
    '0.1': 'The information above is correct and is the same as in our report (Task 1).',
    '0.2': 'This is the final FST project file of our team and the summary above is what we expect.',
    '2.1': 'This matches Table 1 and Figure 2 in our report.',
    '2.2': 'This matches Table A-1 (first column) and Figure 3 in our report.',
    '2.3': 'This matches Table B-1 and Figures 5 and 6 in our report.',
    '2.4': 'This matches Table B-2 and Figures 7 and 8 in our report.',
    '2.5': 'This matches the stakeholder interests table and the two plots in our report.',
    '2': 'These axes, cut points and the 3D system are the system we will use to design alternatives.'
  },
  confirmWarnings: 'I have read the warnings above and I will explain them in my report.',

  howto: {
    '0.1': {
      text: [
        'Write down the decision you are supporting and its boundaries. Everything later in this website (stakeholders, beneficiaries, environmental attributes, alternatives) refers to this decision.',
        'Decision question: one sentence that starts with "How should ..." and names who decides and what is decided. Boundaries: spatial (where), temporal (for how long and by when) and functional (which functions or services are in or out).',
        'BEE 420 teams work on one computer: enter the number of members and every name now, because each member enters AHP judgments later. BEE 520 students work individually.']
    },
    '0.2': {
      text: [
        'Use the FEGS Scoping Tool (FST) 1.8.0 to enter the weights (Step 1), score the stakeholder groups (Step 2), build beneficiary profiles (Step 3) and environmental attribute profiles (Step 4). Save with File > Save and upload the .fegs file here.',
        'The page reads the file only in your browser; it is not sent anywhere. If a check fails, fix the problem in the FST, save, and upload the file again. All later results are recalculated from the new file.',
        'Names and categories must follow NESCS Plus (the classification the FST uses). A name that is in neither list fails the check.']
    },
    '2.1': {
      text: [
        'The weights say how much each criterion matters when the stakeholder groups are prioritized. In the FST the most important criterion is given 100 and the others are weighted relative to it, but only the proportions matter: Figure 2 shows each weight divided by the sum of all weights. A weight of 0 means the criterion is ignored.',
        'Figure 2 shows each weight as a percentage of the sum of all weights. This percentage is the share of the decision that the criterion drives.']
    },
    '2.2': {
      text: [
        'Each stakeholder group is scored 0 to 100 on every criterion. The result of a group is the weighted average of its scores: result = sum of (weight x score) / sum of weights.',
        'In Figure 3 each bar is one group. The segments are the contributions of the criteria (weight x score). A longer bar means a higher priority. Compare segments to see why a group ranks where it does. Example: with weights 100, 50 and 50 the sum of weights is 200; a group scoring 80, 60 and 40 has the result (100 x 80 + 50 x 60 + 50 x 40) / 200 = 65.']
    },
    '2.3': {
      text: [
        'Each stakeholder group is divided into beneficiary types (percentages sum to 100). The priority of a group is passed to its beneficiaries in proportion to these percentages: beneficiary result = sum over groups of (group result x percentage) / sum of all group results.',
        'Groups with no beneficiary profile lose their priority: it never reaches a beneficiary. Table B-1 lists the beneficiaries by result; the toggle switches between classes (categories) and the top 10 subclasses.']
    },
    '2.4': {
      text: [
        'Each beneficiary is linked to the environmental attributes it values (percentages sum to 100). The priority of the beneficiary is passed to the environmental attributes: environmental attribute result = sum over beneficiaries of (beneficiary result x percentage) / sum of all beneficiary results.',
        'A beneficiary without an environmental attribute profile loses its priority. The environmental attribute results show what is relevant for evaluating alternatives, why it is relevant and which biological and environmental features to focus on for model development.']
    },
    '2.5': {
      text: [
        'Table C-3 splits each environmental attribute result among the stakeholder groups: a group holds a share of a beneficiary, and the beneficiary contributes to the environmental attribute. The effective number of groups n_eff = 1 / sum of squared shares tells how many groups share an environmental attribute (n_eff equals n when n groups hold equal shares).',
        'Classes: stakeholder-specific = one group holds at least 50%; concentrated = the two largest groups hold at least 70%; shared = n_eff of at least 3; otherwise partly shared. Shared environmental attributes have cooperation potential; stakeholder-specific environmental attributes may bring conflict or a single champion.']
    },
    '2': {
      text: [
        'The 3D system is a cube with edges 0 to 1. X = stakeholder groups (slice width = share of the Figure 3 result), Y = beneficiaries, Z = environmental attributes. Slices are grouped by category (largest category first) and then ordered by size inside the category; at category level the categories are ordered by size. Task 9 asks for subcategories on Y and Z, so choose subcategories before you design alternatives (at category level there are too few items for three different targets on every axis).',
        'Cell volume = x share times y share times z share. It treats the three axes as independent. The linked share is how much priority really flows through the combination (stakeholder group, beneficiary, environmental attribute) according to Table C-3 logic. Volume and linked share differ because groups do not hold all beneficiaries equally. The share h of a beneficiary held by a group and the contribution C of a beneficiary to an environmental attribute that make the linked share are the same h and C that you use in step 4.2 to calculate the linkage L of an alternative.']
    }
  },

  // learning-statement templates; {x} are filled with numbers and names
  say: {
    '0.1': 'Project "{project}" for {course}. {who}',
    '0.2': 'The FST file "{project}" has {groups} stakeholder groups, {bcats} beneficiary categories ({bsubs} subcategories) and {acats} environmental attribute categories ({asubs} subcategories).',
    '2.1a': '{top}, assigned a weight of {w}, drives {p}% of the total decision.',
    '2.1a_tie': '{top}, each assigned a weight of {w}, together drive {p}% of the total decision ({each}% each).',
    '2.1b': '{top} is defined as: {def} Groups that score high on it gain the most priority.',
    '2.1c': 'Criteria with a weight of 0 are ignored in the prioritization: {zero}.',
    '2.2a': '{g} ranks first mainly because of {crit} (contribution {c} of its result {r}).',
    '2.2a_tie': '{g} rank first together (result {r}); the largest contribution of {g1} comes from {crit}.',
    '2.2b': '{g1} and {g2} have the most similar scores across the criteria and mainly differ in {diff}.',
    '2.2b_same': '{g1} and {g2} have identical scores on every criterion, so they share the same rank.',
    '2.2c': 'All groups scored above 0 for {pos}.',
    '2.2c_none': 'No criterion has a score above 0 for every group.',
    '2.2d': 'All groups have the same score for {same}.',
    '2.2d_none': 'No criterion has the same score for every group.',
    '2.3a': '{classes} together make up {p}% of the beneficiary prioritization. The leading subclasses are {subs}. This suggests consulting or engaging the people in these classes first when the design, monitoring and engagement are planned.',
    '2.3b': 'The beneficiary result is {r} of 100 because groups without a beneficiary profile lose priority ({lost}% lost).',
    '2.4a': 'The top environmental attribute, {a1}, was valued by {n1} beneficiary classes ({m1} beneficiary subclasses) and received the greatest score from {b1}.',
    '2.4b': '{a2} ranked second, valued by {list2}.',
    '2.4c': '{cats} make up {p}% of the total result for the environmental attributes (Figure 8).',
    '2.4d': 'Outputs of this step allow people to see which environmental attributes are relevant for evaluating decision alternatives, give a clear explanation of why they are relevant, and point to the biological and environmental features to focus on for model development. Although different beneficiary groups may value the same environmental attribute, they may disagree on specific manifestations of it.',
    '2.5a': '{a} is shared by {neff} effective groups (cooperation potential); {b} is concentrated in {g1} and {g2}.',
    '2.5a_none': '{a} is shared by {neff} effective groups (cooperation potential). No environmental attribute among the top results is concentrated in one or two groups.',
    '2.5b': 'Prioritize the shared environmental attributes ({shared}) in the design of alternatives, because many stakeholder groups gain from them. Plan monitoring and assessment of the stakeholder-specific or concentrated environmental attributes ({specific}) together with the stakeholder group or groups that hold them.',
    '3a': 'The largest slices of the system are {x} ({px}%) on X, {y} ({py}%) on Y and {z} ({pz}%) on Z.',
    '3b': 'Number of slices: {nx} stakeholder groups, {ny} beneficiary items and {nz} environmental attribute items.'
  }
};

/* ---- Stage 4 (alternatives) and Stage 5 (AHP) ---- */
(function () {
  var T = window.TEXTS;
  var n = { '4.1': 'Strategy table', '4.2': 'Evidence, effect ratings and decision matrix', '4.3': '3D view of the alternatives',
    '5.1': 'AHP: criteria comparisons of your team', '5.2': 'AHP: synthetic members', '5.3': 'AHP: group judgment and consistency', '5.4': 'AHP: comparing the alternatives and synthesis' };
  var tk = { '4.1': 'Task 9 (Lecture 18)', '4.2': 'Task 9 (Lecture 18)', '4.3': 'Task 9 (Lecture 18)', '5.1': 'Task 9 (AHP)', '5.2': 'Task 9 (AHP)', '5.3': 'Task 9 (AHP)', '5.4': 'Task 9 (AHP)' };
  Object.keys(n).forEach(function (k) { T.stepNames[k] = n[k]; T.stepTasks[k] = tk[k]; });

  T.confirm['4.1'] = 'These are the alternatives we want to analyze and their targets are as we intend.';
  T.confirm['4.2'] = 'The effect ratings, evidence and the decision matrix are as agreed in our team.';
  T.confirm['4.3'] = 'These are the alternatives we will analyze.';
  T.confirm['5.1'] = 'Every member entered his or her own judgments and the weights shown are the ones we expect.';
  T.confirm['5.2'] = 'We understand how the synthetic members are built and we accept the outside groups chosen.';
  T.confirm['5.3'] = 'We carry forward the group judgment selected above and we recorded our discussion of the widest disagreement.';
  T.confirm['5.4'] = 'These local priorities, overrides (with reasons) and the global priorities are the AHP result we report.';

  T.howto['4.1'] = { text: [
    'An engineered alternative is a strategy that changes the system (for example restore a wetland, raise a road, build a trail). You describe what is built or changed, where and how big, and you choose 3 target stakeholder groups, 3 target beneficiary items and 3 target environmental attribute items from the 3D system of Stage 3.',
    'An alternative is a collection of cuboids in the 3D cube: all 27 combinations (3 x 3 x 3) of its targets. The course material (Lecture 19) draws one box around all targets of an alternative and reports the box overlap; this website shows that box overlap and, side by side, the cell overlap (only the cells that two alternatives really share). The cell overlap is stricter and is usually smaller, because empty space between the targets counts inside a box but not in a cell collection.',
    'Rules: the code has 2 to 5 characters (letters, and the & sign is allowed); codes are unique; each axis needs 3 different targets; two alternatives must differ by at least 2 targets on every axis (only 1 on an axis with 4 items and 0 on an axis with 3 items). Example: if Alternative 1 targets Flooding, Water Quality and Fauna Community on Z and Alternative 2 targets Flooding, Edible Fauna and Open Space, they share Flooding and differ in 2 targets (Edible Fauna and Open Space versus Water Quality and Fauna Community), which is enough.'] };
  T.howto['4.2'] = { text: [
    'For every target give an indicator (what you measure), the data source, an effect rating and an evidence grade with a short evidence text. Effect rating: 1 = direct target, 0.67 = strong co-benefit, 0.33 = moderate co-benefit, 0.11 = minimal effect, 0 = no effect. Evidence grade: A = area accounting (simple arithmetic with site data, for example acres, miles or people), E = published evidence of the effect (a paper, report or database), J = team judgment (no direct evidence).',
    'Volume: the cell-collection volume is the sum of the volumes of the 27 cells (the product of the three sums of shares). The overlap of two alternatives is the volume of the cells they share. The course material (Lecture 19) reports the box overlap: the intersection of the boxes drawn around all targets of each alternative. This website shows it as "Box overlap (L19)" next to the "Cell overlap (shared cells, stricter)". The cell overlap is usually smaller because empty space between targets counts inside a box but not in a cell collection. Both are valid measures of different things: the box shows where the alternatives reach, the cells show where they really coincide.'] };
  T.howto['4.3'] = { text: [
    'The grey cube is the whole system. Each alternative is drawn as its set of translucent cells in its own colour. Use the check boxes to show or hide alternatives, drag to rotate, and click a cell or use the menus to read its inspector.',
    'Overlap and shared targets measure real competition or cooperation: alternatives that target the same stakeholder groups have cooperation potential; alternatives that use the same cells compete for the same group, beneficiary and environmental attribute combination (a conflict); the same environmental attribute with a different effect rating means a different strength of effect (all ratings are zero or positive), so the alternatives compete for credit rather than oppose each other. The statements below use both the shared targets and the shared cells. Box overlap (Lecture 19) is the intersection of the boxes around the targets; cell overlap counts only shared cells and is usually smaller.'] };
  T.howto['5.1'] = { text: [
    'The Analytic Hierarchy Process (AHP) turns judgments into weights. Step 1: compare the four criteria two at a time (X stakeholder support, Y beneficiary benefit, Z environmental benefit, L SES linkage) with the Saaty scale: 1 = equally important, 3 = moderately more, 5 = strongly more, 7 = very strongly more, 9 = extremely more (2, 4, 6, 8 in between). Step 2: the judgments fill a reciprocal matrix (if A is 3 times B then B is 1/3 of A). Step 3: weights are the normalized geometric means of the matrix rows. Step 4: consistency: lambda max is the average of (A w)/w, CI = (lambda max - n)/(n - 1) and CR = CI/RI with RI = 0.90 for four criteria; CR below 0.10 is acceptable. Step 5: a group judgment is the geometric mean of the judgments of all members. Step 6: alternatives are compared under each criterion and the local priorities are combined with the weights into global priorities.',
    'Every member of your team enters his or her own six judgments on this computer, one after another, without looking at the others. For each pair choose the more important criterion and by how much (for example "Z 3" means Z is moderately more important than the other).'] };
  T.howto['5.2'] = { text: [
    'Synthetic members are model stakeholders added to the human team so that people who do not sit at the table are also heard. There is one synthetic member for the highest-priority stakeholder group targeted by each alternative (if that group is already taken by an earlier alternative, the next highest targeted group is used, so the members are different), plus two outside groups that no alternative targets. The outside groups are chosen by a seeded random draw from your project file (the same file always gives the same groups) and you may change them.',
    'How a synthetic member judges, in plain words: for the group, rebuild the decision matrix using only what the group cares about. X for the group is the effect rating if the group is a target of the alternative and 0 otherwise. Y for the group is the sum over the targeted beneficiaries of the share of the group in that beneficiary (from its beneficiary profile) times the effect rating. Z for the group is the sum over the targeted environmental attributes of the interest of the group in the environmental attribute (its column of Table C-3, rescaled to sum to 1) times the effect rating. L for the group is the linkage restricted to the beneficiaries the group holds. The stake of the group in a criterion is the range of its values across the alternatives divided by the range of the overall decision matrix. A criterion where the alternatives differ a lot for the group has a high stake. The judgment between two criteria is the Saaty value nearest to the ratio of the two stakes, limited to 1/9 to 9; if both stakes are 0 the judgment is 1.',
    'Synthetic members are optional extra voices. The report prompt asks for the judgments of your own team (or of you, in BEE 520): you can carry forward the humans only or the humans plus the synthetic members, and you should report both. Synthetic judgments can be inconsistent (a high CR) because they are rounded to the Saaty scale and limited to 1/9..9; a note is shown but it does not block.'] };
  T.howto['5.3'] = { text: [
    'The group judgment is the geometric mean of the judgments of all members, pair by pair. Two versions are shown side by side: the human members only, and the humans plus the synthetic members. You choose which version to carry forward (default: humans plus synthetic members). The report prompt asks for the judgments of your own team, so report both versions. The weights come from the geometric mean of the rows and the consistency ratio CR must be below 0.10 for the version you carry forward.',
    'The spread of a pair is the largest minus the smallest of ln(judgment) among the human members (the synthetic members are shown separately, because they are built from rules and cannot be asked to discuss). The pair with the widest spread is where the humans disagree most. Discuss it and write down why the members disagree and how you resolve it.'] };
  T.howto['5.4'] = { text: [
    'For each criterion the alternatives are compared two at a time. The ratio judgment of A over B is the ratio of their scores in the decision matrix, limited to 1/9 to 9 (0.5 means B is twice as good as A). You may override a ratio judgment if the ratio does not reflect what you know; every override needs a reason. Local priorities are the normalized geometric means of the rows. Overrides must be between 1/9 and 9 and need a reason. A ratio that comes from a score of 0 is capped at 9 (or 1/9) automatically; this capping is not an override and needs no reason.',
    'The global priority of an alternative is the sum over the criteria of (criterion weight x local priority). The margin is (best - second) / best. A margin below 5% is a near tie.'] };

  var s = T.say;
  s['4.1'] = 'Alternatives: {list}. Each targets 3 groups, 3 beneficiary items and 3 environmental attribute items ({levels}).';
  s['4.2a'] = '{a}: X = {x}, Y = {y}, Z = {z}, L = {l}; cell-collection volume {v}% of the system.';
  s['4.2b'] = 'On {crit} the best alternative is {best} ({val}).';
  s['4.3a'] = '{pair}: {head} Box overlap (L19) {bb}%; cell overlap (shared cells, stricter) {v}%.';
  s['4.3_head_cells'] = 'they share {nc} cell(s) and {n} target(s) ({shared}); {interp}.';
  s['4.3_head_targets'] = 'no shared cells, but {n} shared target(s) ({shared}): {interp}.';
  s['4.3_head_none'] = 'no shared cells and no shared targets: {interp}.';
  s['4.3_coop'] = 'they target the same stakeholder group(s), which is cooperation potential';
  s['4.3_share_other'] = 'they share targets without sharing cells, so they compete for credit on the same targets, not for the same combinations';
  s['4.3_comp'] = 'they compete for the same group, beneficiary and environmental attribute combinations (a conflict)';
  s['4.3_none'] = 'they do not share cells or targets, so they are complementary rather than competing';
  s['4.3_conf'] = 'both alternatives target the environmental attribute {attr}, one strongly ({r1}) and one weakly ({r2}); they add to each other, they do not cancel';
  s['4.3b'] = 'The box overlap (Lecture 19) is usually larger than the cell overlap because empty space between the targets counts inside a box but not in a cell collection.';
  s['5.1'] = 'Weights of {member} (X, Y, Z, L): {w}; CR {cr}.';
  s['5.2'] = 'The synthetic members are {list} ({counts}). {note}';
  s['5.3a'] = 'The group judgment of the humans only gives weights {wh} with CR {crh}; with the synthetic members the weights are {wa} with CR {cra}. Carried forward: {carry}.';
  s['5.3b'] = 'Members disagree most on {pair} (spread {sp}); your team recorded the reason.';
  s['5.3b_one'] = 'You explained your strongest judgment.';
  s['5.4a'] = '{a} wins with a {m}% margin over {b} (margin = (best - second) / best).';
  s['5.4b'] = 'Weight order of the criteria: {order} (CR {cr}).';
  s['5.4c'] = 'Global priorities: {list}.';
  s['5.4d'] = 'The margin is below 5%, so this is a near tie: report both alternatives.';
})();

/* ---- Stage 6 (TOPSIS), Stage 7 (MCDA comparison), Stage 8 (downloads) ---- */
(function () {
  var T = window.TEXTS;
  var n = { '6.1': 'TOPSIS: weights', '6.2': 'TOPSIS: closeness to the ideal', '7': 'MCDA comparison: AHP and TOPSIS', '8': 'Downloads' };
  var tk = { '6.1': 'Task 9 (TOPSIS)', '6.2': 'Task 9 (TOPSIS)', '7': 'Task 9 (MCDA)', '8': 'Files for the report' };
  Object.keys(n).forEach(function (k) { T.stepNames[k] = n[k]; T.stepTasks[k] = tk[k]; });
  T.confirm['6.1'] = 'We use the weights shown above for TOPSIS.';
  T.confirm['6.2'] = 'These TOPSIS results and the rank-stability result are what we report.';
  T.confirm['7'] = 'This is the comparison of the methods that we report.';
  T.confirm['8'] = 'I downloaded the files that I need for the report.';

  T.howto['6.1'] = { text: [
    'TOPSIS (Technique for Order of Preference by Similarity to Ideal Solution) ranks the alternatives by their distance to an ideal alternative. It needs the same decision matrix (X, Y, Z, L) and a set of criterion weights. All four criteria are benefits: higher is better.',
    'Steps: (1) vector normalization r = x / square root of the sum of squares of the column; (2) weighted values v = weight x r; (3) ideal alternative A+ (the best value of every criterion) and anti-ideal A- (the worst value); (4) distances S+ to the ideal and S- to the anti-ideal; (5) closeness C = S- / (S+ + S-), between 0 and 1; (6) rank by C, the largest first.',
    'Weights: by default the weights of the AHP you carried forward. You may test another set: the weights of a group judgment that uses other synthetic outside groups. This shows how much the ranking depends on who is heard.'] };
  T.howto['6.2'] = { text: [
    'Normalization removes the units of the criteria so that they can be combined. The weighted matrix shows how much each criterion contributes. The ideal row takes the best weighted value of each column; the anti-ideal row the worst.',
    'C close to 1 means the alternative is close to the ideal and far from the anti-ideal. Rank stability: the table repeats TOPSIS after removing each criterion in turn (weights renormalized). If the ranking never changes, no single criterion decides the result.'] };
  T.howto['7'] = { text: [
    'AHP and TOPSIS answer the same question in different ways. AHP builds the scores from pairwise comparisons; participation is part of the method (each member judges, the geometric mean is the group result, and a consistency check tells you whether the judgments contradict each other). TOPSIS needs a complete decision matrix with measured or rated performance and only needs weights from the stakeholders.',
    'Both methods are compensatory: a weak result on one criterion can be offset by a strong result on another. TOPSIS rewards balanced alternatives, those close to the ideal on all criteria together. Its ideal and anti-ideal come from the set of alternatives that you compare, so adding or removing an alternative can change the ranking of the others (rank reversal is possible); the same can happen with AHP in the distributive mode used here.',
    'The final table lists the rank and the score of each alternative under each method. Scores are not comparable between methods (AHP priorities sum to 1, TOPSIS closeness is between 0 and 1): compare ranks and winners. If the winner changes between methods, state the result as a condition. You can also test more members: this returns to the synthetic members of the AHP with more outside groups and recalculates all later steps. The robustness panel (required for BEE 520, optional for BEE 420) tests how much the result depends on the ratings and on the criterion weights.',
    'One-level rating test: one effect rating at a time (never several together) is moved one level up or down on the scale 1, 0.67, 0.33, 0.11, 0 and AHP and TOPSIS are recalculated with the same weights; the test reports whether the winner changes and which single rating brings the preferred alternative closest to the runner-up. Break-even weight: the weight of one criterion at which the runner-up overtakes the preferred alternative when the other weights are rescaled proportionally; "none in 0..1" means that no weight between 0 and 1 changes the winner. It is calculated for AHP (global priority) and for TOPSIS (closeness C) separately. Evidence grades: A = area accounting, E = published evidence of the effect, J = team judgment. The report prompt asks you to report the ratings that drive the result and their evidence grade: a winner that depends on J ratings is less certain than one that depends on A ratings.'],
    table: { head: ['Question about your decision', 'AHP', 'TOPSIS'], rows: [
      ['Do you have measured performance data?', 'Not required: judgments can replace data', 'Yes, a full decision matrix'],
      ['Do stakeholders need to express judgments?', 'Yes: pairwise, intuitive', 'Only the weights'],
      ['How many judgments?', 'Many: n(n-1)/2 per level', 'Few: one per criterion'],
      ['Check of judgment quality?', 'Yes: consistency ratio', 'No'],
      ['Can a new alternative change the ranking of the others?', 'Yes (distributive mode)', 'Yes (ideals change)'],
      ['Best for', 'Group judgments, qualitative criteria', 'Ranking with data, balanced options']] } };
  T.howto['8'] = { text: [
    'Nothing is stored by this website. If you close or refresh the page you must start again from Stage 1, so download now.'] };

  var s = T.say;
  s['6.1'] = 'TOPSIS uses the weights X / Y / Z / L = {w} ({source}).';
  s['6.2a'] = '{a} is closest to the ideal (closeness C = {c}); {b} has C = {c2}; {w} is farthest from the ideal (C = {d}).';
  s['6.2b_same'] = 'The ranking does not change when any single criterion is removed, so the result does not depend on one criterion.';
  s['6.2b_diff'] = 'The ranking changes when {list} is removed: the result depends on that criterion.';
  s['7a_agree'] = 'Both methods rank {a} first (AHP priority {pa}, TOPSIS closeness C = {ct}): the best strategy wins with both methods.';
  s['7a_diff'] = '{a} ranks first with AHP (priority {pa}) but {b} ranks first with TOPSIS (C = {ct}). {a} is preferred if your team accepts that a strong result on some criteria compensates a weak result on others; otherwise {b}, which is closest to the ideal profile on all criteria together.';
  s['7b'] = 'Rank by method: {list}.';
  s['8'] = 'Downloads prepared for {project}.';
})();

/* ---- Round 1 additions: BEE 520 wording, effect-rating examples, robustness panel, counts ---- */
(function () {
  var T = window.TEXTS, s = T.say;
  T.individual = {
    confirm: {
      '0.1': 'The information above is correct and is the same as in my report (Task 1).',
      '5.1': 'I entered my own judgments and the weights shown are the ones I expect.',
      '5.2': 'I understand how the synthetic members are built and I accept the outside groups chosen.',
      '5.3': 'I carry forward the group judgment selected above and I explained my strongest judgment.',
      '5.4': 'These local priorities, overrides (with reasons) and the global priorities are the AHP result I report.'
    },
    howto: {
      '0.1': { text: [
        'Write down the decision you are supporting and its boundaries. Everything later in this website (stakeholders, beneficiaries, environmental attributes, alternatives) refers to this decision.',
        'Decision question: one sentence that starts with "How should ..." and names who decides and what is decided. Boundaries: spatial (where), temporal (for how long and by when) and functional (which functions or services are in or out).',
        'BEE 520 students work individually: enter your name. Your own AHP judgments are entered later on this page.'] },
      '5.1': { text: [
        'The Analytic Hierarchy Process (AHP) turns judgments into weights. Step 1: compare the four criteria two at a time (X stakeholder support, Y beneficiary benefit, Z environmental benefit, L SES linkage) with the Saaty scale: 1 = equally important, 3 = moderately more, 5 = strongly more, 7 = very strongly more, 9 = extremely more (2, 4, 6, 8 in between). Step 2: your judgments fill a reciprocal matrix (if A is 3 times B then B is 1/3 of A). Step 3: weights are the normalized geometric means of the matrix rows. Step 4: consistency: lambda max is the average of (A w)/w, CI = (lambda max - n)/(n - 1) and CR = CI/RI with RI = 0.90 for four criteria; CR below 0.10 is acceptable. Step 5: with several members the group judgment is the geometric mean of their judgments (with one human member it is your own judgment, optionally together with the synthetic members). Step 6: alternatives are compared under each criterion and the local priorities are combined with the weights into global priorities.',
        'You enter your six judgments yourself. For each pair choose the more important criterion and by how much (for example "Z 3" means Z is moderately more important than the other).'] },
      '5.3': { text: [
        'The group judgment is the geometric mean of the judgments of all members, pair by pair. Two versions are shown side by side: your own judgments only, and your judgments plus the synthetic members. You choose which version to carry forward (default: your judgments plus the synthetic members). The weights come from the geometric mean of the rows and the consistency ratio CR must be below 0.10 for the version you carry forward. The report prompt asks for your own judgments, so report both versions.',
        'Because you are the only human member there is no disagreement among people to discuss. Instead, explain your strongest judgment: the pair where you chose the highest value, and why.'] }
    },
    review: 'Review your pairs (for example if X > Y and Y > Z then X should be clearly > Z).',
    spreadLabel: 'Explain your strongest judgment: which pair did you rate highest and why? (required)'
  };
  T.ratingExamples = [
    ['1', 'Direct target', 'The alternative is designed for this target. Example: a group, a beneficiary and an environmental attribute that the alternative is meant to serve or improve.'],
    ['0.67', 'Strong co-benefit', 'A large side effect that you can support with evidence. Example: a group that gains a lot although the alternative was not built for it.'],
    ['0.33', 'Moderate co-benefit', 'A noticeable but partial effect. Example: an environmental attribute that changes a little because of the main action.'],
    ['0.11', 'Minimal effect', 'A small effect that you can only argue for. Example: a beneficiary that is touched only indirectly.'],
    ['0', 'No effect', 'The alternative does nothing for this target (use it to record that the target is not served).']
  ];
  T.note31 = 'Category level is allowed for practice, but Task 9 asked for 3 beneficiary subcategories and 3 environmental attributes (subcategories), so use subcategory level for your report. At category level there are few items, so alternatives often cannot differ by 2 targets on every axis; if the checks below fail, go back to Stage 3 and choose subcategories.';
  T.required520 = 'Required for BEE 520 (graduate bullet 4).';
  T.optional420 = 'Optional for BEE 420.';
  s['counts'] = '{n} targeted-group {nw} + {m} outside {mw} = {t} synthetic {tw}';
  s['G1a'] = 'Preferred alternative {a}: targets and ratings: {list}. Runner-up {b}: {list2}.';
  s['G1b'] = 'One-level rating test: {nA} of {nTotal} single changes of an effect rating (one level up or down) change the AHP winner and {nT} change the TOPSIS winner. The most sensitive rating is {desc}.';
  s['G1b_none'] = 'One-level rating test: no single change of an effect rating (one level up or down) changes the winner of AHP or TOPSIS. The most sensitive rating is {desc}.';
  s['G1c'] = 'Break-even weights (others rescaled proportionally): {list}.';
  s['G1d'] = '{a} is preferred if the {crit} weight stays {dir} {wstar} (now {w}); otherwise {b}.';
  s['G1d_none'] = '{a} stays preferred for every weight of every criterion (no break-even weight in 0 to 1).';
})();


/* ---- Round 2: archetypes, code of ethics ---- */
(function () {
  var T = window.TEXTS;
  T.say['G1_dom'] = '{a} dominates (best on X, Y, Z and L); TOPSIS C = 1 and no break-even weight exists by construction.';
  T.say['G1_disagree'] = 'At the current weights AHP prefers {a} and TOPSIS prefers {b}.';
  T.say['G1d2'] = '{a} is preferred by AHP if the {crit} weight stays {dir} {wstar} (now {w}); otherwise {b}. {tpart}';
  T.say['G1d_tnone'] = 'TOPSIS keeps {a} first for every weight of every criterion (no break-even weight in 0 to 1).';
  T.say['G1d_t'] = 'TOPSIS prefers {b} once the {crit} weight is {dir} {wstar} (now {w}).';
})();

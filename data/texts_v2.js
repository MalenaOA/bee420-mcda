/* Version 2 texts for Stages 3 and 4 (categories-only cube, 2 to 5 targets, whole-box alternatives, profile connections).
   Loaded after texts.js: replaces the earlier static texts and templates of these steps. */
(function () {
  'use strict';
  var T = window.TEXTS;
  T.howto['3'] = { text: [
    'The 3D system is a cube with edges 0 to 1. X = stakeholder groups, Y = beneficiary categories, Z = environmental attribute categories. On every axis the items are ordered by rank: the item with the largest result (rank 1) starts at 0, and the width of its slice is its share of the total result. The three axes therefore share one rule and one scale, and the largest slices sit next to the origin. Stage 3 uses categories only; the subcategories (the individual beneficiaries and environmental attributes) come back in Stage 4, where you choose them as targets.',
    'Cell volume = x share times y share times z share. It treats the three axes as independent. The linked share is how much priority really flows through the combination (stakeholder group, beneficiary category, environmental attribute category) according to Table C-3 logic. Volume and linked share differ because groups do not hold all beneficiaries equally. The share h of a beneficiary held by a group and the contribution C of a beneficiary to an environmental attribute that make the linked share are the same h and C that you use in step 4.2 to calculate the linkage L of an alternative. The inspector also lists the top 3 beneficiary subcategories and the top 3 environmental attribute subcategories inside the cell, so you can see what the categories contain.'] };

  T.howto['4.1'] = { text: [
    'An engineered alternative is a strategy that changes the system (for example restore a wetland, raise a road, build a trail). Give it a name, a code and a description that says what is built or changed, where, how big, and compared with the baseline. Then choose its targets: 2 to 5 stakeholder groups, 2 to 5 beneficiary subcategories and 2 to 5 environmental attribute subcategories (3 of each is the recommended size). Every menu lists all items of the axis ordered by rank (rank 1 = largest result).',
    'The beneficiaries and environmental attributes do not have to belong to the groups you target. Choosing them freely is a design choice: it lets the solution represent people and ecosystem features beyond the targeted groups, not only solutions by and for them. The price is a lower linkage L, because L counts only what flows from the targeted groups through the targeted beneficiaries to the targeted environmental attributes. Step 4.3 shows which of your targets are connected and which are not.',
    'Rules: the code has 2 to 5 characters (letters, and the & sign is allowed); codes are unique; no target is picked twice on an axis; two alternatives must differ by at least 2 targets on each axis (only 1 when one of them has just 2 targets on that axis, and fewer when the axis has too few items). Example: if Alternative 1 targets Flooding, Water Quality and Fauna Community on Z and Alternative 2 targets Flooding, Edible Fauna and Open Space, they share Flooding and differ in 2 targets, which is enough.'] };

  T.howto['4.2'] = { text: [
    'Fill in the left column from the top. For every alternative describe its environmental, economic and societal effects and the open data used. For every target give an indicator (what you measure), the open data source, an effect rating and an evidence grade with a short evidence text. Everything is required: the Next button stays disabled and the checks name each missing field.',
    'Effect rating: 1 = direct target, 0.67 = strong co-benefit, 0.33 = moderate co-benefit, 0.11 = minimal effect, 0 = no effect. Evidence grade: A = area accounting (simple arithmetic with site data, for example acres, miles or people), E = published evidence of the effect (a paper, report or database), J = team judgment (no direct evidence).',
    'The decision matrix has four criteria. X, Y and Z = sum over the targets of (share of the target on that axis x effect rating). L (SES linkage) = sum over the targeted beneficiaries of h x C / 100, where h is the share of the beneficiary held by the targeted groups and C is the contribution of the beneficiary to the targeted environmental attributes (Table C-3 logic). The number of targets can differ between alternatives and axes; the formulas simply add up the targets that you chose.',
    'Volume: the box volume is the volume of the box that runs from the lowest to the highest target of the alternative on each axis (Lecture 19). The cell-collection volume adds up only the cells that are combinations of your targets and is therefore smaller. The overlap of two alternatives is reported both ways, together with the number of shared targets per axis.'] };

  T.howto['4.3'] = { text: [
    'The faint grey cube is the whole system, drawn with the same axes as Stage 3 (0 to 1, rank order, slice width = share). Each alternative is ONE translucent box in its own colour: it runs from the lowest to the highest target of the alternative on each axis. The thin bars on the axes are the targets (subcategories) inside their category slice.',
    'Click a box (or press its code on the left) to select it. Its unique targets, those that no other alternative targets, light up as coloured bands on the three axes and are listed in the centre panel. Inside the selected box the cells where the connection exists in the FEGS profiles are drawn solid: the targeted group holds the targeted beneficiary (p greater than 0) AND that beneficiary values the targeted environmental attribute (q greater than 0). All other target combinations stay faint. The two link tables show the percentages behind the connections, and the L value they produce. Targets that no connection reaches are listed explicitly; they are allowed, but they lower L.',
    'Overlap and shared targets measure real competition or cooperation: alternatives that target the same stakeholder groups have cooperation potential; alternatives that share beneficiaries or environmental attributes compete for the same benefits. The box overlap (Lecture 19) is the intersection of the boxes; the cell overlap counts only the target combinations the two alternatives really share and is usually smaller.'] };

  T.howto['8'] = { text: [
    'Download the files for your Task 9 report. Every file is also offered as an optional button in the step that produces it. The data files are CSV (UTF-8, comma separated, one header row) and open in Excel with accents intact; README_CSV.txt lists every column. The two PNG screenshots show the 3D cube without and with the alternatives. The report notes (.txt) hold every confirmation, every learning statement and the Task 10 feedback boxes.',
    'The feedback boxes below the downloads (and in the right column of the steps that feed each section) tell you, for each section of the final report, which inputs to check, which figures and tables to show and what to synthesize, with the question and the task prompt to answer.',
    'Nothing is stored by this website. If you close or refresh the page you must start again from Stage 1, so download now.'] };


  // BEE 520: individual wording ("my", not "our team")
  T.individual.confirm['0.2'] = 'This is my final FST project file and the summary above is what I expect.';
  T.individual.confirm['2.1'] = 'This matches Table 1 and Figure 2 in my report.';
  T.individual.confirm['2.2'] = 'This matches Table A-1 (first column) and Figure 3 in my report.';
  T.individual.confirm['2.3'] = 'This matches Table B-1 and Figures 5 and 6 in my report.';
  T.individual.confirm['2.4'] = 'This matches Table B-2 and Figures 7 and 8 in my report.';
  T.individual.confirm['2.5'] = 'This matches the stakeholder interests table and the two plots in my report.';
  T.individual.confirm['3'] = 'These axes, cut points and the 3D system are the system I will use to design alternatives.';
  T.individual.confirm['4.1'] = 'These are the alternatives I want to analyze and their targets are as I intend.';
  T.individual.confirm['4.2'] = 'The effect ratings, evidence and the decision matrix are as I decided.';
  T.individual.confirm['4.3'] = 'These are the alternatives I will analyze.';
  T.individual.confirm['6.1'] = 'I use the weights shown above for TOPSIS.';
  T.individual.confirm['6.2'] = 'These TOPSIS results and the rank-stability result are what I report.';
  T.individual.confirm['7'] = 'This is the comparison of the methods that I report.';

  // additional teaching sentences
  T.howto['4.3'].text.push('Reading the numbers. Cell volume = the sum of the volumes of the cells that are combinations of the alternative\'s targets (each cell = x share times y share times z share). p = the percentage of the targeted group\'s beneficiary profile that is this beneficiary (Link 1). h = the share of this beneficiary that the group holds among all groups (p divided by the sum of p over all groups). In Link 1 the total row = the sum of h over the targeted groups = the share of this beneficiary held by them; this is the h of the L table. q = the percentage of the beneficiary\'s environmental attribute profile that is this environmental attribute (Link 2). C = the contribution of the beneficiary to the environmental attribute, in points of the total priority (q times the beneficiary result divided by the sum of results). L = sum over the targeted beneficiaries of (total h x sum of C over the targeted environmental attributes) / 100.');
  T.howto['2.4'].text.push('A warning about a profile of a beneficiary that no stakeholder group uses can be ignored (it does not change any result); a missing profile of a beneficiary that a group does use cannot be ignored: its priority never reaches an environmental attribute and the step is blocked.');
  T.howto['6.2'].text.push('A closeness C near 0 means that the alternative is close to the anti-ideal (the worst weighted value on every criterion); it is a result, not an error.');

  var s = T.say;
  s['2.5a'] = '{a}, the environmental attribute with the largest result, is held by {neff} effective groups (cooperation potential); {b} is concentrated in {g1} and {g2}.';
  s['2.5a_none'] = '{a}, the environmental attribute with the largest result, is held by {neff} effective groups (cooperation potential). No environmental attribute among the top results is concentrated in one or two groups.';
  s['4.1'] = 'Alternatives: {list}.';
  s['4.3_unconn'] = '{name} ({axis}) is targeted but {reason}.';
  s['4.3_unconn_note'] = 'Targets that lie outside the profiles of the targeted groups are allowed as a design choice (a solution can serve beneficiaries and environmental attributes beyond the groups it targets), but they add nothing to the linkage L, so alternatives that stay inside the profiles score higher on L.';
  s['4.3b'] = 'The box overlap (Lecture 19) is usually larger than the cell overlap because empty space between the targets counts inside a box but not in the set of target combinations.';
  T.note31 = '';
})();

/* Feedback for final report (version 5). One box per step; every box has one or more bold subtitles "Section #: title" of the final report (Task 10).
   Every bullet has the form   {Task 10 prompt} + {original Task # prompt} = {merged improved recommendation}
   - c   = the "Content should include" bullet (or the "Visualization" line) copied exactly from case_study_report_10.md
   - q   = the exact text of the earlier task prompt it draws from (Tasks 1 to 9), with its task number; qg = the graduate (BEE 520) wording when it differs
   - a   = how to turn the earlier report into this part of the final report; ga = extra advice for BEE 520 only (a BEE 420 student never sees it)
   Values that depend on the loaded project are written {tokens} and replaced by the page (fixed fallback text when not yet available).
   Tokens: project crit1 crit1pct grp1 grp1res ben1 ben1pct attr1 attr1pct attrsub1 attrsub1res lost alt1 nT nNoInd nInd nJ. */
(function () {
  var S1 = 'Section 1: Introduction', S2 = 'Section 2: Decision Criteria', S3 = 'Section 3: Stakeholders', S4 = 'Section 4: Beneficiary Profiles', S5 = 'Section 5: Shared Interests in Environmental Attributes',
    S6 = 'Section 6: Solution Alternatives & Comparison', S7 = 'Section 7: Conclusion: Key Takeaways and Limitations';
  var V6 = 'Visualization: Table 6 from Tillamook FEGS example and APH and TOPSIS Results from MCDA website (link?)';
  var AHPQ = 'Task 9: Per alternative, state the environmental, economic, and societal effects, and cite one code-of-ethics provision that guides each alternative.';
  window.TASK10 = { boxes: {
    '1.1': [{ sub: S1, items: [
      { c: 'Clear statement of the decision or management question', q: 'Task 1: State the decision question, who decides, which groups it affects, and the goal your team sets for the analysis.', qg: 'Task 1: State the decision or management question, who is deciding, and why the decision matters.',
        a: 'Merge the question, the decider and the goal into one "How should ..." sentence and use it unchanged in the introduction; the project name {project} must be the name saved in your FST file so that every later table can be traced to it.' },
      { c: 'Who is making the decision and why it matters', q: 'Task 1: State the decision question, who decides, which groups it affects, and the goal your team sets for the analysis.', qg: 'Task 1: State the decision or management question, who is deciding, and why the decision matters.',
        a: 'Name the decider and the stakeholder groups that could gain or lose, then say why the decision matters now for the system, the stakeholder groups and the place; the stakeholder groups you list here must reappear in Section 3.' },
      { c: 'System boundaries (spatial, temporal, functional)', q: 'Task 1: Define and justify spatial, temporal, and functional boundaries (what is included/excluded).',
        a: 'State each boundary once, with what is in, what is out and why, and keep the same wording in the tables and figures that follow.',
        ga: 'Task 1 (graduate): "Provide two plausible alternative boundary definitions and justify your final choice." and "Identify 2-3 critical assumptions/uncertainties introduced by your boundary choices and how they could affect later FEGS outputs." Keep the two definitions and the choice in the introduction and carry the assumptions into the uncertainty discussion of Section 7.' },
      { c: 'System-specific definitions of sustainability and resilience', q: 'Task 1: Use HW1 to define sustainability and resilience for your system, naming the stressors, resources, and groups exposed to each.',
        a: 'Define both terms for your system in your own words and name the stressors, the resources and the exposed stakeholder groups; these stressors return in the system archetypes of Section 6.' },
      { c: 'Visualizations: photos or maps (optional)', q: 'Task 1: Add a simple boundary diagram (conceptual figure) showing major system components and connections.',
        a: 'Use the boundary diagram of Task 1 (a photo or a map is optional) and label each component with the name used in the text.' }] }],
    '2.1': [{ sub: S2, items: [
      { c: 'Explanation of the prioritization criteria used', q: 'Task 2: Interpret the nine stakeholder prioritization criteria for your case study and agree as a team on how to apply each one.', qg: 'Task 2: Interpret the nine stakeholder prioritization criteria in your case context (what each criterion means for your system/decision).',
        a: 'Explain each of the nine criteria for your system in one sentence and check against Table 2 that all nine weights are present and none is 0 by accident.' },
      { c: 'Justification for weighting choices', q: 'Task 2: Propose a first-pass weighting scheme (weights sum to 100% or 1.0) and justify your choices in 3-5 sentences.',
        a: 'Justify the weights in 3 to 5 sentences and link each justification to the table of weights: the criterion with weight 100 is the one you value most.',
        ga: 'Task 2 (graduate): "Provide two contrasting weighting schemes (e.g., equity-forward vs. influence-forward) and justify each." and "Briefly describe what information or stakeholder input would most likely change your weighting scheme." Present the two schemes side by side and name the information that would change them.' },
      { c: 'Brief discussion of how criteria reflect system goals and scale', q: 'Task 2: Use HW2 to explain whether your weighting emphasizes resilience, adaptability, or transformability, and who benefits from that emphasis.',
        a: 'Say which of resilience, adaptability or transformability your weights emphasize and who benefits; in your file {crit1} drives the largest share of the decision ({crit1pct}), so explain what that means for your system goals and scale.' },
      { c: 'Visualization: Table 2 and Figure 2 from Tillamook FEGS example', q: 'Task 2: Propose a first-pass weighting scheme (weights sum to 100% or 1.0) and justify your choices in 3-5 sentences.',
        a: 'Show your own Table 2 (the weights) and Figure 2 (the relative weight of each criterion) as in the Tillamook report and refer to both when you justify the weights.' }] },
      { sub: S3, items: [
      { c: 'Description of the stakeholder groups', q: 'Task 3: For each stakeholder group, include: (1) who they are, (2) their role in the system/decision, (3) why they are included.',
        a: 'Give a description of every stakeholder group as in Table 3 of the Tillamook report: who they are, their role and why they are included; the names must match the stakeholder groups of your FST file.' }] }],
    '2.2': [{ sub: S3, items: [
      { c: 'Description of the stakeholder groups', q: 'Task 3: Create a broad stakeholder list and flag groups that are often excluded from similar decisions.',
        a: 'List a broad set of stakeholder groups, flag the stakeholder groups that are often excluded and give every stakeholder group a score from 0 to 100 on all nine criteria so that Table A-1 can be checked against your list.' },
      { c: 'Identification of prioritized stakeholders', q: 'Task 4: Provide the finalized prioritized stakeholder set (e.g., Tier 1, Tier 2, etc.) and use HW4 to justify stakeholder scores by referencing social dynamics such as conflict, cooperation, or influence.', qg: 'Task 4: Provide the finalized prioritized stakeholder set (e.g., Tier 1, Tier 2, etc.) and briefly explain why the top stakeholders ranked highest.',
        a: 'Name the prioritized set and explain why the top stakeholder groups rank highest: {grp1} ranks first (result {grp1res}). Name two scoring uncertainties, the risk each creates if the scores are wrong and how your team resolved disagreements.',
        ga: 'Task 4 (graduate): "Conduct a basic sensitivity check by re-running the prioritization with one alternative weighting scheme and summarizing what changes." Add the result of that check.' },
      { c: 'Brief discussion of representation challenges, power, and influence', q: 'Task 3: Use HW3 to explain how differences in values or mental models change, who is included and whose interests could be overlooked.',
        a: 'Explain how different values or mental models change who is included and whose interests could be overlooked, use conflict, cooperation or influence to justify the scores, and propose one step to build collaboration among your Tier 1 stakeholder groups (Task 4).',
        ga: 'Task 3 (graduate): "Identify any stakeholder groups that are hard to represent/engage and explain how you will handle that limitation." and "Identify any rights-holders (if applicable) and explain how they differ from other stakeholders."' },
      { c: 'Visualization: Table 3/Table A-1 and Figure 3 from Tillamook FEGS example', q: 'Task 4: Score each group against the nine criteria, apply your weights to rank them, and propose one step to build collaboration among Tier 1 groups.',
        a: 'Show your table of stakeholder groups with their scores and ranks (Table A-1, with the descriptions of Table 3) and Figure 3, the relative priority of the stakeholder groups.' }] }],
    '2.3': [{ sub: S4, items: [
      { c: 'Description of key beneficiaries', q: 'Task 6: Write concise beneficiary profiles for the top beneficiaries: What they do/need, Where/when benefits occur (spatial + seasonal/time), What conditions enable the benefit (access, quality, quantity)',
        a: 'Describe the key beneficiaries (what they do and need) and why they are central to the decision; in your file {ben1} holds the largest share of the beneficiary priority ({ben1pct}). Check that every profile sums to 100 and uses the NESCS Plus names.' },
      { c: 'Where, when, and how benefits occur', q: 'Task 5: For each prioritized stakeholder group, identify its beneficiary roles and how a management change would affect its benefits.',
        a: 'Say where and when each key beneficiary receives the benefit and how a management change would affect it, with evidence such as plans, reports or observations.' },
      { c: 'Conditions enabling benefits', q: 'Task 6: Use HW6 to link each profile\'s needs to the system interactions and governance rules that require groups to cooperate.',
        a: 'Name the conditions that enable each benefit (access, quality, quantity) and the stakeholder groups the beneficiary relies on, link them to the governance rules that require cooperation and add the network graph from the class activity.' },
      { c: 'Distributional or equity considerations', q: 'Task 5: Produce a beneficiary table (stakeholder → beneficiary category → connection) and flag where beneficiaries share or compete for the same benefit.',
        a: 'Flag where beneficiaries share or compete for the same benefit and who may be left out ({lost} of the priority is lost in your file because of stakeholder groups without a beneficiary profile); use HW5 scenarios to say who could gain or lose later.',
        ga: 'Task 6 (graduate): "Identify 1-2 missing data gaps that limit the credibility of beneficiary profiles and propose how to address them." Name the gaps and how you would close them.' },
      { c: 'Visualization: Social Network (optional), Figure 5, Table 4, Figure 6 from Tillamook FEGS example', q: 'Task 6: Add the graph network created in Lecture 12 activity',
        a: 'Show Figure 5 (priority of beneficiaries and the contribution of each stakeholder group), Table 4 (the top 15 prioritized beneficiary groups) and Figure 6, with the social network as an option.' }] }],
    '2.4': [{ sub: S5, items: [
      { c: 'Key environmental attributes of concern', q: 'Task 7: For each priority beneficiary, identify the key environmental attributes they care about (using FEGS attribute categories).',
        a: 'For each priority beneficiary name the environmental attributes it needs, using the NESCS Plus categories; in your file {attrsub1} is the top environmental attribute (result {attrsub1res}) and {attr1} the top category ({attr1pct}). Note which stakeholder groups lose if an environmental attribute declines.' },
      { c: 'Visualization: Figure 7, Table 5, Figure 8, Table 6 from Tillamook FEGS example', q: 'Task 7: Provide a table: beneficiary → attribute(s) → benefit pathway → top attributes, and note which groups lose if an attribute declines.',
        a: 'Show Figure 7, Table 5 (the top 15 individual environmental attributes) and Figure 8 here; Table 6 is in step 2.5.' }] }],
    '2.5': [{ sub: S5, items: [
      { c: 'Identification of shared vs. competing interests', q: 'Task 8: Build a shared-interest matrix (stakeholders/beneficiaries × top attributes).',
        a: 'Build the shared-interest matrix of stakeholder groups by top environmental attributes (Table 6, file task8_shared_interest_matrix.csv) and classify each environmental attribute as shared or stakeholder-specific using n_eff and the classes of Table 6c.' },
      { c: 'Interpretation of cooperation or conflict potential', q: 'Task 8: Classify attributes as shared or stakeholder-specific, interpret what this means for cooperation or conflict, and propose one engagement approach built on shared attributes.',
        a: 'Say what shared and stakeholder-specific environmental attributes mean for cooperation or conflict and propose one engagement approach built on the shared ones; use HW7 to justify monitoring targets and name who reviews the results, and HW8 to identify one ethical issue and the professional responsibility that guides engagement.',
        ga: 'Task 8 (graduate): "Provide one recommendation for how shared attributes could guide engagement or prioritization." and "Propose how stakeholder engagement or additional information could clarify these differences."' }] }],
    '3': [{ sub: S6, items: [
      { c: '3 Dimensional Socio-Ecological System', q: 'Task 9: Propose three feasible management or design alternatives using the table you started in Lecture 18',
        a: 'Describe your 3D system in the report: stakeholder groups on one axis, beneficiary categories on the second and environmental attribute categories on the third, each in rank order and ending at 1, and include the screenshot 3d_ses.png; the alternatives of Task 9 will be placed inside it.' }] }],
    '4.1': [{ sub: S6, items: [
      { c: 'Identification of feasible/pausible solution alternatives', q: 'Task 9: Propose three feasible management or design alternatives using the table you started in Lecture 18 (Alternative (Full name) | Code | Description | Stakeholder Groups | Beneficiaries | Environmental attributes); Alternatives must differ by at least 2 targets on each axis',
        a: 'Present three feasible alternatives in Table 1 with full name, code, description (what is built or changed, where, how big) and 2 to 5 targets for each of stakeholder groups, beneficiaries and environmental attributes (3 recommended); keep the names of the targets identical to the lists of your FST results so that each alternative can be placed in the 3D system.' }] }],
    '4.2': [{ sub: S6, items: [
      { c: V6, q: 'Task 9: Engineer each alternative with 1 to 3 indicators based on open data, and present them in a second table; Per alternative, state the environmental, economic, and societal effects, and cite one code-of-ethics provision that guides each alternative.',
        a: 'Present Table 2 with 1 to 3 indicators per alternative (the targets each one measures, the indicator with its unit, the open data source, the effect rating and the evidence grade) and the decision matrix (decision_matrix.csv); state the environmental, economic and societal effects and one code-of-ethics provision in the report text. {nNoInd} of the {nT} targets have no indicator and count with rating 0.33 and grade J: say what data could replace that judgment.' }] }],
    '4.3': [{ sub: S6, items: [
      { c: 'Discussion about your 3 Dimensional Socio-Ecological System', q: 'Task 9: Propose three feasible management or design alternatives using the table you started in Lecture 18',
        a: 'Say what it means that {grp1}, {ben1} and {attr1} take the largest slices, where each alternative sits in the system (include 3d_ses_alternatives.png), which alternatives overlap or compete for the same target combinations and which targets have no connection in your FEGS profiles.',
        ga: 'Discuss what the overlaps mean for cooperation or conflict among the targeted stakeholder groups and whose interests are left out.' }] }],
    '5.1': [{ sub: S6, items: [
      { c: 'Implementation of the AHP method',
        a: 'Report how each member judged the six pairs of criteria (Stakeholder support, Beneficiaries participation, Environmental impact, Feasibility) and the weights and CR of each member; a CR of 0.10 or more means that member must revise the judgments.' }] }],
    '5.2': [{ sub: S6, items: [
      { c: 'Implementation of the AHP method',
        a: 'Say which synthetic members you added (the top stakeholder group of each alternative and outside stakeholder groups), why they were added, and how their judgments were derived from what their stakeholder group gains.' }] }],
    '5.3': [{ sub: S6, items: [
      { c: 'Implementation of the AHP method',
        a: 'Report the group judgment you carry forward, whether it includes the synthetic members and that its CR is below 0.10; explain the pair with the widest disagreement and how you resolved it.' }] }],
    '5.4': [{ sub: S6, items: [
      { c: 'Implementation of the AHP method',
        a: 'Report the local priorities under each criterion, any override of a ratio judgment with its reason, and the global priorities with the margin between the first two alternatives (below 5% is a near tie).' }] }],
    '6.1': [{ sub: S6, items: [
      { c: V6,
        a: 'State which weights TOPSIS used (the AHP weights or a new set from other synthetic members) and why; use the same weights in the text so that AHP and TOPSIS can be compared.' }] }],
    '6.2': [{ sub: S6, items: [
      { c: V6,
        a: 'Report the TOPSIS closeness and rank of every alternative and the rank stability, and put them next to the AHP result (mcda_comparison.csv) in one table.' }] }],
    '7': [{ sub: S6, items: [
      { c: 'Discussion on the AHP results (ideal alternative)',
        a: 'Say which alternative is preferred ({alt1}) and whether AHP and TOPSIS agree; explain which weights or ratings drive the result, whether they rest on data (grades A and E) or on judgment (grade J) and how far a weight must move before another alternative wins.' },
      { c: 'Discussion on system archetypes of this ideal solution', 
        a: 'Analyze whether the preferred alternative risks fixes that fail, shifting the burden, drifting goals or escalation and which feedbacks or delays could influence the outcome.' }] },
      { sub: S7, items: [
      { c: 'Key insights relevant to the decision context', q: 'Task 1: State the decision question, who decides, which groups it affects, and the goal your team sets for the analysis.', qg: 'Task 1: State the decision or management question, who is deciding, and why the decision matters.',
        a: 'Answer the decision question of Section 1 with the preferred alternative ({alt1}), the stakeholder groups, beneficiaries and environmental attributes that drive it and what the decision makers should do.' },
      { c: 'Major sources of uncertainty', q: 'Task 4: Identify two scoring uncertainties, define the risk each creates for stakeholders if the scores are wrong, and explain how your team resolved disagreements about them.', qg: 'Task 4: Identify 2 key scoring uncertainties (assumptions, missing info, contested values).',
        a: 'Collect the scoring uncertainties of Task 4 and the effect ratings: {nJ} of your {nInd} indicators rest on judgment (grade J); say which of them could change the preferred alternative.',
        ga: 'Task 1 (graduate): "Identify 2-3 critical assumptions/uncertainties introduced by your boundary choices and how they could affect later FEGS outputs."' },
      { c: 'Data gaps, asumptions and limitations', q: 'Task 6: Identify 1-2 missing data gaps that limit the credibility of beneficiary profiles and propose how to address them.', qg: 'Task 6: Identify 1-2 missing data gaps that limit the credibility of beneficiary profiles and propose how to address them.',
        a: 'List the data gaps and assumptions behind the scores, profiles and effect ratings; {nNoInd} of the {nT} targets have no indicator (they count with rating 0.33): say what data could replace that. Explain every warning you accepted in the checks log of your report notes.' },
      { c: 'Implications for future analysis', q: 'Task 7: Use HW 7 to justify your monitoring targets and name which stakeholders should review the results for adaptive management.',
        a: 'Say what you would analyze next (more open-data indicators, more stakeholder input to the weights and judgments, other boundaries), what each would clarify and who should review the results.' }] }]
  } };
})();

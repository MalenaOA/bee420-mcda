README_CSV: files that the MCDA website offers for download (v7)
=======================================================
General format of every CSV file: UTF-8 with a byte-order mark, comma separated, first row = column names, one record per row, no merged cells.
Numbers that are not counts have 3 decimals; shares are percentages with 3 decimals. Saaty judgments are shown as 1 to 9 or 1/2 to 1/9.
File names start with the name of your project (for example MyProject_table8.csv). Tables are CSV, figures are PNG.
Each file is offered in the Downloads box of the step that makes it; Stage 8 lists all of them (needed for the final report first, then an OPTIONAL group).

Needed for the final report
  table6a.csv  (2.5) Table 6a: Ecosystem Attributes of the top 15 x stakeholder groups, plus total
  table6b.csv  (2.5) Table 6b: classification of ecosystem attributes: total, number of stakeholder groups with interest, n_eff, class, top group and its share
  table6c.csv  (2.5) Table 6c: contribution of each top beneficiary to each top ecosystem attribute
  table7.csv   (3) Table 7: complete profile for the selection: five levels (stakeholder group, Beneficiary Class, Beneficiary Subclass I, Ecological End-Product, Ecosystem Attribute) with the three shares and the Profile share
  fig9.png     (3) Figure 9: Sankey of the priority distribution (Stakeholder Share, Beneficiary Share, Ecosystem Attribute Share)
  fig10.png    (3) Figure 10: 3D socio-ecological system with x#/y#/z# labels and the % share and cut-off of every axis item
  table8.csv   (4.2) Table 8. Engineered Alternatives: alternative, code, description, axis, target, indicator, open_data_source, effect_rating, evidence_grade (one row per target)
  fig11.png    (4.3) Figure 11: Sankey of the alternatives (dark = targeted, light = rest of the whole box)
  fig12.png    (4.3) Figure 12: three cubes (one per alternative) and a table with Box volume, Box profile share and Target profile share (light, medium, dark tone)
  table9.csv   (5.2) Table 9: pairwise judgment of every member for each pair of criteria (students first, then synthetic members, last row = geometric mean of all)
  table10.csv  (5.2) Table 10: criterion weights and CR of every member; last row "All members (used)"
  table11.csv  (5.3) Table 11: pair of alternatives x criterion, value = judgment used (ratio of the scores limited to 1/9..9)
  table12.csv  (5.3) Table 12: local priorities of the alternatives under each criterion
  table13.csv  (5.3) Table 13: global priority and rank by AHP
  table14.csv  (6.1) Table 14: S+, S-, closeness C and rank by TOPSIS
  table15.csv  (7) Table 15: AHP priority and rank next to TOPSIS closeness and rank

OPTIONAL
  table2.csv, fig2.png (2.1); table3.csv (description to write yourself), tableA1.csv, fig3.png (2.2); fig5.png, table4.csv, tableB1.csv, fig6.png (2.3); fig7.png, table5.csv, tableB2.csv, fig8.png (2.4): the FST results with the titles of Tables 2, 3, A-1, 4, B-1, 5, B-2 and Figures 2, 3, 5, 6, 7, 8
  full_fegs_inputs.csv (2.4): inputs of Tasks 2 to 7 in long format; columns section, stakeholder_group, criterion, weight, score, beneficiary_class, beneficiary_subclass_I, beneficiary_pct, ecological_end_product, ecosystem_attribute, attribute_pct
  mcda_comparison.csv (7): AHP and TOPSIS with all details (read by the Excel workbook); columns section, method, name, item, value, rank, note
  robustness.csv (7): break-even weights and one-level rating test; columns record, criterion, alternative, value, detail
  report_notes.txt: your confirmations, statements and check log
  README_CSV.txt: this file

Terms follow NESCS Plus: FST beneficiary category = Beneficiary Class (BB), beneficiary = Beneficiary Subclass I (BBB), environmental attribute category = Ecological End-Product, environmental attribute = Ecosystem Attribute.
Criteria of the decision matrix: Stakeholder support, Beneficiaries participation, Environmental impact (Target profile share subtotals) and Feasibility (Proposer capacity).

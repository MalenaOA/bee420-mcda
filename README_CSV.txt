README_CSV: files that the MCDA website offers for download
=======================================================
General format of every CSV file: UTF-8 with a byte-order mark, comma separated, first row = column names, one record per row,
no merged cells, numbers with up to 6 decimals, text with commas or quotes is quoted. File names start with the name of your project
(for example MyProject_alternatives.csv). Each file is offered as a button in the Downloads box of the step that makes its data.
Seven files are the outputs that your final report needs; Stage 8 lists only these seven:
  task8_shared_interest_matrix.csv, 3d_ses.png, decision_matrix.csv, 3d_ses_alternatives.png, mcda_comparison.csv, report_notes.txt, README_CSV.txt
The two PNG files are screenshots of the 3D system (3d_ses_alternatives.png shows only the semi-transparent boxes of the alternatives). report_notes.txt is plain text.
Criteria of the decision matrix: Stakeholder support, Beneficiaries participation, Environmental impact and Feasibility.

full_fegs_inputs.csv (step 2.4): the inputs of Tasks 2 to 7 in long format, one row per value
  section               criterion_weight | stakeholder_score | beneficiary_profile | attribute_profile
  stakeholder_group     name of the stakeholder group (stakeholder_score, beneficiary_profile)
  criterion             name of the prioritization criterion (criterion_weight, stakeholder_score)
  weight                weight of the criterion in the FST
  score                 score 0 to 100 of the stakeholder group on the criterion (stakeholder_score)
  beneficiary_category  NESCS Plus category of the beneficiary (beneficiary_profile, attribute_profile)
  beneficiary           beneficiary subcategory
  beneficiary_pct       percentage of the stakeholder group's profile that is this beneficiary (beneficiary_profile)
  attribute_category    NESCS Plus category of the environmental attribute (attribute_profile)
  attribute             environmental attribute subcategory
  attribute_pct         percentage of the beneficiary's profile that is this environmental attribute (attribute_profile)

task8_shared_interest_matrix.csv (step 2.5): the shared-interest matrices, two sections in one file
  section stakeholder_groups = Table 6 (stakeholder groups by environmental attributes): one row per environmental attribute (largest result first)
    section, rank, top15 (yes for the 15 largest results), attribute_category, attribute, attribute_result,
    one column per stakeholder group in rank order (interest of the stakeholder group in the environmental attribute),
    total (sum of the stakeholder group columns), n_eff (effective number of stakeholder groups = 1 / sum of squared shares),
    classification (Stakeholder-specific: top share >= 50%; Concentrated: top two >= 70%; Shared: n_eff >= 3; otherwise Partly shared; "none" = no result),
    top_group, top_group_share
  section beneficiaries = Table 6d (the top 15 beneficiaries by environmental attributes): after one row with section "beneficiaries_header" that names the columns,
    one row per environmental attribute with the same rank, top15, attribute_category, attribute and attribute_result and then one column per beneficiary (top 15, largest result first)
    with the contribution of the beneficiary to the environmental attribute (points of the total result).

3d_ses.csv (step 3): axes of the 3D system and the selected cell
  record     axis | selected_cell
  axis       X (stakeholder groups), Y (beneficiaries), Z (environmental attributes)
  level      category (the cube of step 3) | subcategory (the items you choose as targets in Stage 4)
  rank, category, name, value, share, min, max   rank of the item, its category, its name, its result, its share of the axis and the start and end of its slice (0 to 1)
  selected_cell: name = stakeholder group | beneficiary category | environmental attribute category; value = linked share; share = cell volume

example_table1.csv and example_table2.csv (steps 4.1 and 4.2, Tillamook example only): the example Tables 1 and 2 in the format that the website uploads
  Table 1: alternative, code, description, axis (stakeholder_groups | beneficiaries | environmental_attributes), target     one row per target
  Table 2: alternative_code, target, indicator, open_data_source, effect_rating (1, 0.67, 0.33, 0.11), evidence_grade (A, E, J)
           one row per indicator and target: an indicator that measures several targets is repeated on several rows (never several targets in one cell)
  Each alternative has 1 to 3 different indicators.

alternatives.csv (step 4.2): both Task 9 tables and the rating of every target, long format
  table      table1 (one row per target) | table2 (one row per indicator and target) | rating_used (every target with the rating and grade used in the decision matrix)
  alternative, code, description, axis, target, indicator, open_data_source, effect_rating, evidence_grade
  Rating rule: every indicator measures one or more targets of its alternative and gives them its effect rating and evidence grade; a target that several indicators measure takes the highest rating;
  a target that no indicator measures counts with rating 0.33 and grade J (team judgment, no indicator). Evidence grades do not change the numbers.

decision_matrix.csv (step 4.2)
  record     alternative | overlap | feasibility_part
  code, code_b   alternative code (code_b = second code of an overlap row); alternative = full name (for feasibility_part rows: blank)
  stakeholder_support, beneficiaries_participation, environmental_impact, feasibility   the decision matrix (alternative rows)
  n_stakeholder_groups, n_beneficiaries, n_environmental_attributes   number of targets
  box_volume   volume of the box from the lowest to the highest target (fraction of the system)
  target_combination_volume, target_combinations   volume and number of the combinations of the targets
  shared_stakeholder_groups, shared_beneficiaries, shared_environmental_attributes   shared targets (overlap rows)
  box_overlap, target_combination_overlap, shared_target_combinations   overlap of the boxes and of the target combinations (overlap rows)
  beneficiary, h, C, h_x_C   feasibility_part rows: the targeted beneficiary, h = share of the beneficiary held by the targeted stakeholder groups,
                             C = contribution of the beneficiary to the targeted environmental attributes, and h x C. Feasibility = sum of h x C / 100

3d_ses_alternatives.csv (step 4.3)
  record     axis_item (every item of the subcategory axes) | box | target | cell
  alternative_code, axis (X, Y, Z or XYZ for cells), category, name (cells: stakeholder group | beneficiary | environmental attribute)
  unique_target  yes if no other alternative targets it (target rows)
  share, min, max   slice width and range on the axis (box rows: the range of the alternative's box)
  p_pct, q_pct   percentage of the stakeholder group's profile that is the beneficiary and of the beneficiary's profile that is the environmental attribute
  connected      yes when the stakeholder group holds the beneficiary and the beneficiary values the environmental attribute (a connected target combination)
  cell_volume    volume of the cell (fraction of the system)

mcda_comparison.csv (step 7): AHP and TOPSIS in one file with clear sections. Columns: section, method, name, item, value, rank, note
  comparison         the result: one row per alternative and method: name = code, item = alternative, value = AHP global priority or TOPSIS closeness, rank
  decision_matrix    name = code, item = criterion, value = score
  criterion_weight   method, item = criterion, value = weight
  ahp_member_judgment, ahp_member_weight, ahp_group_judgment, ahp_criterion_weight, ahp_consistency (lambda_max, CI, CR of the group judgment; CR must be below 0.10),
  ahp_local_priority, ahp_global_priority, ahp_override   the AHP details: name = member (or criterion), item = pair of criteria or alternative, value, note
  topsis_normalized, topsis_weighted, topsis_ideal (A+), topsis_anti_ideal (A-), topsis_column_norm, topsis_distance_ideal (S+), topsis_distance_anti_ideal (S-),
  topsis_closeness (C = S- / (S+ + S-)), topsis_rank, topsis_stability_rank   the TOPSIS details (stability_rank = rank when one criterion is removed)

robustness.csv (step 7)
  record     winner | break_even_ahp | break_even_topsis | rating_test | rating_change
  criterion, alternative, value, detail   break-even weight of the criterion at which the alternative overtakes the winner ("never" when no weight does), the sentence that explains it,
             the number of single rating changes tested and the rating changes that change a winner

report_notes.txt (step 8): the confirmations and calculated sentences of every step, your own explanations, the checks log and the feedback for the final report.

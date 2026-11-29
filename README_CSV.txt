README_CSV: files that the MCDA website offers for download
=======================================================
General format of every CSV file: UTF-8 with a byte-order mark (Excel shows accents correctly), comma separated, first row = column
names, one record per row, no merged cells, numbers with up to 6 decimals, text with commas or quotes is quoted. File names start with
the project name (for example MyProject_alternatives.csv). Each file is offered as a button in the step that makes its data.
Six files are the outputs that your final report (Task 10) needs; Stage 8 lists only these six:
  task8_shared_interest_matrix.csv, 3d_ses.png, decision_matrix.csv, 3d_ses_alternatives.png, mcda_comparison.csv, report_notes.txt
All other files are offered only in their own step, under "Optional (not needed for Task 10)".
The two PNG files are screenshots of the 3D cube. report_notes.txt is plain text.

full_fegs_inputs.csv (step 2.4, optional): the Tasks 2 to 7 inputs in long format, one row per value
  section               criterion_weight | stakeholder_score | beneficiary_profile | attribute_profile
  stakeholder_group     name of the stakeholder group (stakeholder_score, beneficiary_profile)
  criterion             name of the prioritization criterion (criterion_weight, stakeholder_score)
  weight                weight of the criterion in the FST
  score                 score 0 to 100 of the group on the criterion (stakeholder_score)
  beneficiary_category  NESCS Plus category of the beneficiary (beneficiary_profile, attribute_profile)
  beneficiary           beneficiary subcategory
  beneficiary_pct       percentage of the group's profile that is this beneficiary (beneficiary_profile)
  attribute_category    NESCS Plus category of the attribute (attribute_profile)
  attribute             attribute subcategory
  attribute_pct         percentage of the beneficiary's profile that is this attribute (attribute_profile)

task8_shared_interest_matrix.csv (step 2.5, needed for Task 10): the shared-interest matrices, two sections in one file
  section stakeholder_groups = Table 6 (stakeholder groups by environmental attributes): one row per environmental attribute (all environmental attributes of the NESCS list, largest result first)
    section, rank, top15 (yes for the 15 largest results), attribute_category, attribute, attribute_result (result of Tier 3, 0 to 100),
    one column per stakeholder group in rank order (the order of Table 6 on the screen; interest of the group in the environmental attribute: sum over beneficiaries of h x C),
    total (sum of the group columns), n_eff (effective number of groups = 1 / sum of squared shares),
    classification (Stakeholder-specific: top share >= 50%; Concentrated: top two >= 70%; Shared: n_eff >= 3; otherwise Partly shared; "none" = no result),
    top_group, top_group_share
  section beneficiaries = Table 6d (the top 15 beneficiaries by environmental attributes): after one row with section "beneficiaries_header" that names the columns,
    one row per environmental attribute with the same rank, top15, attribute_category, attribute and attribute_result and then, per beneficiary column (top 15 beneficiaries, largest result first),
    the contribution C of the beneficiary to the environmental attribute (points of the total result).

3d_ses.csv (step 3, optional): axes of the cube and the selected cell
  record     axis | selected_cell
  axis       X (stakeholder groups), Y (beneficiaries), Z (environmental attributes)
  level      category (the Stage 3 cube) | subcategory (the items you choose as targets in Stage 4)
  rank       rank of the item (1 = largest result)
  category   category of the item (blank for stakeholder groups: the website does not define tiers)
  name       name of the item; for selected_cell: group | beneficiary category | attribute category
  value      result of the item (for selected_cell: linked share, fraction of the system)
  share      share of the axis (slice width; for selected_cell: cell volume)
  min, max   start and end of the slice on the axis (0 to 1)

alternatives.csv (step 4.2, optional): the two Task 9 tables and the rating of every target, one record per row
  table      table1 (strategy table, one row per alternative) | table2 (indicators, 1 to 3 rows per alternative) | rating_used (every target with the rating used in the decision matrix)
  alternative, code, description, stakeholder_groups, beneficiaries, environmental_attributes   table1 columns (several targets in one cell are separated by " | "); code is also filled in table2 and rating_used rows
  target, indicator, open_data_source, effect_rating (1, 0.67, 0.33, 0.11), evidence_grade (A, E, J)   table2 columns; for rating_used: the target, its indicators ("(no indicator: counts as 1)" if none), the rating used and the grade of the indicator that gives the highest rating
  environmental_effects, economic_effects, societal_effects   table1 rows only
  Rating rule: every target counts with rating 1 unless an indicator rates it; the highest rating is used when several indicators measure the same target. Evidence grades do not change the numbers.

decision_matrix.csv (step 4.2, needed for Task 10)
  record     alternative | overlap | linkage
  code, code_b   alternative code (code_b = second code of an overlap row)
  alternative    full name; for linkage rows: the beneficiary
  X, Y, Z, L     decision matrix values (alternative rows only)
  targets_X, targets_Y, targets_Z   number of targets
  box_volume     volume of the box from the lowest to the highest target (fraction of the system)
  cell_volume, cells   volume and number of the cells that are combinations of the targets
  shared_X, shared_Y, shared_Z   shared targets per axis (overlap rows)
  beneficiary, h, C, h_x_C   linkage rows: the targeted beneficiary, its h (share held by the targeted groups), its C and h x C
  box_overlap, cell_overlap, shared_cells   overlap of the boxes, of the cell sets, and number of shared cells (overlap rows)

3d_ses_alternatives.csv (step 4.3, optional)
  record     axis_item (every item of the subcategory axes) | box | target | cell
  alternative_code, axis (X, Y, Z or XYZ for cells), category, name (cells: group | beneficiary | attribute)
  unique_target  yes if no other alternative targets it (target rows)
  share, min, max   slice width and range on the axis (box rows: the range of the alternative's box)
  p_pct, q_pct   percentage of the group's profile that is the beneficiary (p) and of the beneficiary's profile that is the attribute (q)
  connected      yes if p > 0 and q > 0 (the cell is drawn solid in step 4.3)
  cell_volume    volume of the cell as a fraction of the system

ahp.csv (step 5.4, optional)
  record     member_judgment | member_weight | group_judgment | criterion_weight | consistency | local_priority | global_priority | override
  member     human or synthetic member, or the group version that is carried forward
  item       pair (X vs Y ...), criterion, alternative code or statistic (lambda_max, CI, CR)
  value      judgment (Saaty scale, 1/9 to 9), weight, priority or statistic
  note       CR of the member, type of member, rank or reason of an override
  override rows: member = criterion (X, Y, Z or L), item = "code vs code", value = the numeric override that was applied (1/9 to 9), note = the reason

topsis.csv (step 6.2, optional)
  record     weight | decision_matrix | normalized | weighted | ideal | anti_ideal | column_norm | distance_ideal | distance_anti_ideal | closeness | rank | stability_rank
  alternative (code), criterion (X, Y, Z, L), value, note

mcda_comparison.csv (step 7, needed for Task 10)
  method (AHP or TOPSIS with the version used), weight_X, weight_Y, weight_Z, weight_L, code, alternative, X, Y, Z, L (decision matrix),
  score (AHP global priority or TOPSIS closeness), rank

robustness.csv (step 7, optional): the robustness panel
  record     winner | break_even_ahp | break_even_topsis | rating_test | rating_change
  break_even rows: one row per alternative other than the winner of that method and per criterion (as in the two break-even tables of the panel):
  criterion, alternative (the OTHER alternative that could overtake), value (the break-even weight of the criterion, or the text "none in 0..1" when the alternative never overtakes),
  detail ("{winner} stays ahead of {other} while the {criterion} weight is below/above {w*} (now {w})", or "{other} never overtakes ...")
  rating_test: value = number of single rating changes tested (one rating moved one level at a time); rating_change rows: one row per change that changes a winner

PNG files (needed for Task 10): 3d_ses.png (cube of the system, categories, rank order) and 3d_ses_alternatives.png (cube with the alternatives as boxes),
same camera, axis labels and a legend.

report_notes.txt (step 8, needed for Task 10): the project information, every confirmation and statement, the text you wrote (indicator and effect texts, discussion), the checks log
(every check that failed or warned, the corrections you confirmed and the priority lost in steps 2.3 and 2.4) and the feedback boxes for the final report.

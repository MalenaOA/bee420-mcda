# BEE 420/520 MCDA website

A website that takes you from your FEGS Scoping Tool (FST) project file to the FEGS results (Tasks 2 to 8), the 3D socio-ecological system, your alternatives (Task 9) and, for the final report (Task 10), an AHP and TOPSIS comparison, and gives you the six files that your final report (Task 10) needs. It runs in your browser: your file is read on your computer and is not sent anywhere.

## How to use it
1. Open the link of the MCDA website (given in class) in Chrome or Edge. No installation is needed.
2. Have your project file saved by the FEGS Scoping Tool 1.8.0 (File > Save, a `.fegs` file). To practice, press "Use the Tillamook example" in step 1.1: it loads the practice project and fills in the step (you still confirm it).
3. BEE 420 teams work on **one computer**: all team members enter their judgments on the same page, one after another. BEE 520 students work alone.

**Important:** the page keeps your work only while it is open. If you refresh, close the tab or go back, you start again from Stage 1. Download the files in the steps that offer them before you leave. Downloaded file names start with the name of your FST project.

## Layout
Every step is a slide: a black stage and step menu at the top (current stage and step in orange, confirmed steps in grey and clickable), Back and Next under the menu, and three columns. Left: inputs (blue box). Centre: results (green box), downloads (green box), Confirm (yellow) and Check (red). Checks appear only when you tick the Confirm box: problems untick it and are listed with their fixes; warnings need an acknowledgement. Right: one purple box \"How to read your results\" and the purple Feedback for final report box, whose bullets have the form {Task 10 prompt} + {original Task # prompt} = {merged improved recommendation}. Box backgrounds are the palette white (#F2F2F2), the page is white. On a narrow window the order is left, centre, right. A confirmed step is read-only; Edit names the steps that are reset. The font is Consolas, as on the course slides.

## Stages
| Stage | Steps | Task |
|---|---|---|
| 1 Project and FST file | 1.1 | Task 1 |
| 2 FEGS results | 2.1 to 2.5 | Tasks 2 to 8 |
| 3 3D system | 3 | Task 9 |
| 4 Alternatives | 4.1 Table 1, 4.2 Table 2 and decision matrix, 4.3 3D view | Task 9 |
| 5 AHP | 5.1 to 5.4 | Task 10 |
| 6 TOPSIS | 6.1, 6.2 | Task 10 |
| 7 Comparison and robustness | 7 | Task 10 |
| 8 Downloads | 8 | Task 10 |

Table 1 and Table 2 of Task 9 can be typed or uploaded as CSV files in long format (one row per target; one row per indicator and target). Empty templates are offered in steps 4.1 and 4.2, and the Tillamook example tables are offered as CSV files. Every alternative has 1 to 3 indicators; one indicator can measure several targets; a target without an indicator counts with rating 0.33 and grade J. The criteria are Stakeholder support, Beneficiaries participation, Environmental impact and Feasibility.

## Downloads
Stage 8 lists the files for the final report: `task8_shared_interest_matrix.csv`, `3d_ses.png`, `decision_matrix.csv`, `3d_ses_alternatives.png`, `mcda_comparison.csv` (AHP and TOPSIS with their details), `report_notes.txt` and `README_CSV.txt` (every column). Other CSV files are offered in the Downloads box of their own step.

## What is in the published folder
- `index.html` - the website.
- `css`, `js`, `lib`, `data` - style, programs, libraries and texts (the site works without internet once the page is open).
- `test_files/tillamook_example.fegs` - the practice file (also embedded in `data/tillamook_fegs.js` for the button "Use the Tillamook example").
- `README_CSV.txt`, `BEE420_Task9_Website_Instructions_v2.docx` - column descriptions and the student instructions.

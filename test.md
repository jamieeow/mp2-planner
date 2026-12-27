# MP2 Planner regression test plan

Use this checklist after changing calculations, inputs, saved plans, layout, copy, charts, or schedules. The expected PHP values below are calculated from the current model documented in [`docs/calculation-method.md`](docs/calculation-method.md). They are rounded to the nearest peso, as in the interface.

Run `node scripts/run-tests.mjs` from the project folder with Node 22 or later and Google Chrome installed. Set `CHROME_PATH` to the Chrome executable if it is in another location. The runner uses a temporary browser profile and covers calculation, navigation, saved plans, and layout checks. Continue with the manual checks below for visual appearance, hover, keyboard use, and real drag gestures.

## Before testing

1. Open the local `index.html` in a browser or start the local preview server.
2. Use a fixed start date of `2025-01-01` for cases with exact expected outputs.
3. Clear saved plans or use a fresh browser profile for comparison tests.
4. Verify that the correct tab is visibly active before entering each case.
5. After entering inputs, wait for the result cards, chart, and schedule to update.

## Single-account calculator cases

| ID | Steps / assumptions | Expected result |
|---|---|---|
| S-01 | Single account; initial ₱0; monthly ₱0 | Show the validation message; no numeric projected value or stale schedule. Do not silently substitute ₱500. |
| S-02 | Single account; initial ₱500; monthly ₱0; rate 3%; 5 years | Total contributions ₱500; estimated dividends ₱80; projected value ₱580; one account. |
| S-03 | Single account; initial ₱50,000; monthly ₱5,000; rate 7.12%; 5 years | Total contributions ₱345,000; estimated dividends ₱77,680; projected value ₱422,680; one account. There are 59 monthly deposits. |
| S-04 | Load a saved or legacy Single account plan that contains a 10-year period | The app normalizes it to the five-year MP2 account term; it does not present one account as a 10-year MP2 account. |
| S-05 | Single account; valid initial deposit; monthly ₱0; rate 7.12%; 5 years | Contributions remain equal to the initial deposit. No monthly contributions appear in the schedule; dividends still accrue. |
| S-06 | Set monthly contribution to ₱0 on Single account | The account term is fixed at five years; no 10-year choice is shown. The initial deposit and other assumptions remain unchanged. |
| S-07 | Try initial below ₱500, monthly below ₱0 or above ₱30,000, and rate below 3% or above 10% | Invalid values do not show plausible-looking projections. A clear validation state appears and no stale chart/schedule is presented. |
| S-08 | Use allowed boundary inputs: initial ₱500 and ₱200,000; monthly ₱0 and ₱30,000; rate 3% and 10% | Values within each stated range calculate. No slider/input mismatch or unintended rounding occurs. |

## Ladder cases

| ID | Steps / assumptions | Expected result |
|---|---|---|
| L-01 | Ladder; ₱50,000 initial; ₱5,000 monthly; 7.12%; 5 years; every 12 months | Five accounts; total contributions ₱345,000; estimated dividends ₱102,620; projected maturity-value total ₱447,620. |
| L-02 | With L-01, inspect the monthly timeline | Months 1–11: one active account gets ₱5,000. At month 12 the second account opens; the ₱5,000 is split to ₱2,500 each. Monthly allocations sum to ₱5,000. |
| L-03 | Ladder; initial ₱50,000; monthly ₱0; 5 years; every 12 months | Five accounts open, but account #1 alone receives the initial deposit. Later accounts show ₱0 contributions and do not invent deposits. Total contributions remain ₱50,000. |
| L-04 | With a 5-year projection, check frequencies every 6 months from 6 through 60 months | Counts at 6, 12, 18, 24, 30, 36, 42, 48, 54, and 60 months are 10, 5, 4, 3, 2, 2, 2, 2, 2, and 1. An account opening exactly at the projection end is excluded. |
| L-05 | With a 10-year projection, check the same frequencies | Counts at 6, 12, 18, 24, 30, 36, 42, 48, 54, and 60 months are 20, 10, 7, 5, 4, 4, 3, 3, 3, and 2. All opening dates are earlier than the projection end. |
| L-06 | 10 years; frequency 48 months; monthly contribution ₱5,000 | At month 60 account #1 has matured, so only account #2 receives the contribution. At month 96 account #3 opens; the contribution is split between active accounts #2 and #3. |
| L-07 | Change frequency across all available options, then switch Single account → Ladder → Single account | Frequency control appears only in Ladder; its selected frequency is retained when returning to Ladder. Single-account calculations do not use ladder frequency. |
| L-08 | Compare ladder summary, timeline, dividend schedule, and maturity details | Initial deposit appears only on account #1; each timeline month's allocations add to its total deposited; schedule and maturity rows identify the correct account. |
| L-09 | Ladder; start date `2025-03-31`; ₱50,000 initial; ₱5,000 monthly; 7.12%; 5 years; every 6 months | Ten accounts; 59 monthly deposits are allocated without loss when an account opens on a shorter month (the second opens Sep 30). Total contributions are ₱345,000. Each timeline month's allocation adds to ₱5,000. |

| L-10 | Select an end month between scheduled openings | Openings and contributions are included through that month. The final account matures five years after its opening. |

## Saved plans and comparison cases

| ID | Steps | Expected result |
|---|---|---|
| C-01 | Save one Single account plan and one Ladder plan with distinct assumptions | Each saved card shows mode, initial deposit, monthly contribution, annual dividend assumption, and projection period. Ladder plans show their human-readable opening interval and end month; Single account plans show a five-year account term. Saving does not prompt for a name. |
| C-02 | Select each saved card | The right panel shows that plan's summary cards, projected balance chart, and matching schedule. The results agree with that plan's assumptions. |
| C-03 | Switch Calculator → Compare → Calculator repeatedly with a plan selected | No summary section, chart, or schedule disappears. Only the intended tab is marked active. |
| C-04 | Delete an unselected plan | Only that plan is removed. Remaining cards keep their order and selecting them still loads their own assumptions. |
| C-05 | Delete the selected plan | The deleted plan is removed, the results panel returns to a safe empty/selection state, and no stale result is presented as another plan. |
| C-06 | Drag a plan card before and after another card, then reload | Visible order changes and persists. Selecting cards after reordering still loads the correct plan. |
| C-07 | Save plans, reload the page, open Compare | Saved plans remain available in the same browser. If browser storage is cleared, the empty state is readable and no error text appears. |
| C-08 | Inspect all compare states with zero saved plans, one saved plan, and several saved plans | Empty state is clear; cards do not overlap; selecting a plan shows full results; no literal `null`, `undefined`, or duplicated text appears. |

## Guide & FAQ cases

| ID | Steps | Expected result |
|---|---|---|
| H-01 | Open Guide & FAQ from Single account and from Ladder | Guide & FAQ is visibly active; the calculator and compare panels are hidden; the selected calculator assumptions remain unchanged when returning. |
| H-02 | Read the guide's calculation section and worked examples | The rate formula, annual credit timing, contribution totals, and example amounts match `docs/calculation-method.md` and the expected cases above. |
| H-03 | Read the ladder sections | The guide says the initial deposit funds account #1 only; each monthly contribution is split among open, unmatured accounts; every account has a five-year term; later accounts can mature after the selected period. |
| H-04 | Open each FAQ disclosure | Each question expands its own answer; text remains readable and no answer is clipped or hidden behind another element. |
| H-05 | Switch Guide & FAQ → Single account/Ladder → Compare → Guide & FAQ | Correct section and active tab are shown each time. Results and calculator inputs do not disappear or reset unexpectedly. |
| H-06 | View the guide at desktop and phone widths | Guide cards use a readable desktop grid and stack on narrow screens. No page-wide horizontal overflow or clipped text appears. |
| H-07 | Open Ladder and follow Learn more about ladder | Guide & FAQ opens at What is a ladder? Returning to Ladder retains the end month. |
| H-08 | Switch between calculator, Compare, and Guide | Save plan remains in a compact card immediately below the summary on calculator pages. It does not appear in Compare results. |

## UI and content regression checks

Run these checks for Single account, Ladder, Compare with no selection, and Compare with a selected plan:

- At a wide desktop width, confirm the assumptions panel and results area fit without clipping. All four summary cards are visible and readable.
- At a phone width around 375 px, confirm assumptions stack above results, summary cards remain readable, and no page-wide horizontal overflow appears. Wide tables may scroll inside their own container.
- Confirm the active Single account, Ladder, Compare, or Guide & FAQ tab has a clear selected style. Confirm Ladder shows the selected end month and the final account’s maturity date.
- Confirm chart y-axis labels, both color legend items, bars, and hover tooltips are present and readable. Tooltips should show the selected period and amounts.
- Confirm all headings and labels describe the values shown: “Total contributions,” “Estimated dividends,” and “Projected value.”
- Confirm schedule rows, totals, dates, currency formatting, and account numbers are readable. No empty placeholder row should look like a calculated result.
- Look for raw `null`, `undefined`, `NaN`, `Infinity`, repeated text, clipped labels, unstyled controls, or overlapping cards. Any occurrence is a failure.
- Test keyboard focus and activation for tabs, period buttons, inputs, save/load/delete controls, and plan cards.
- Confirm the Guide & FAQ tab, expandable FAQ rows, formulas, and worked examples are readable and agree with the calculation documentation.
- Change one assumption at a time and confirm only the expected result values change; switch tabs and confirm assumptions are not reset unexpectedly.

## Record results

For each run, record date, browser/viewport, test IDs run, pass/fail, and a short note for every failure. When a calculation expectation changes intentionally, update [`docs/calculation-method.md`](docs/calculation-method.md) and the affected expected values in this file in the same change.


### 2026-12-27

- Ran `node scripts/run-tests.mjs` in headless Chrome at 1100px and 375px. All 27 automated checks passed after fixing horizontal overflow on narrow screens.
- Manual visual review, hover, keyboard use, and real drag gestures remain to be checked.

### 2026-12-27 — later environment attempt

- Ran `node scripts/run-tests.mjs` again. Chrome exited before the runner connected, with exit code reported as `null`.
- No checks ran in this attempt. The 27-check pass above is the last recorded successful run.

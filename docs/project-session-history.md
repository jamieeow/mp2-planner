# MP2 Planner project work history

For Jamie’s reported work, questions, and directions, see the separate [user activity log](user-activity-log.md).

This is a chronological record of the work and decisions in the conversation. The conversation does not provide reliable boundaries or dates for every separate work session, so entries are grouped by the phases in which the project changed. Earlier sections describe the state at the time; see Current project state for the latest workflow.

## 1. Calculator foundation

- Built the MP2 Single account and Ladder experience from the product specification.
- Added assumptions for initial deposit, monthly contribution, annual dividend rate, start date, projection length, and ladder frequency.
- Established the model as an estimate with a fixed assumed rate, monthly balance approximation, and annual dividend crediting.
- Learned that the displayed result must explain the assumptions behind it; it must not read like a Pag-IBIG quote or guarantee.

## 2. Input controls and ladder schedule

- Adjusted slider ranges and increments, including a ₱500 monthly increment and the requested initial-deposit control behavior.
- Changed projection length to a 5/10-year toggle and made ladder frequency choices available every six months from six months through five years.
- Added the dividend-period schedule, account maturity information, color cues, and a monthly ladder contribution timeline.
- Clarified the intended funding rule: the initial deposit funds account #1 only; the selected monthly amount is split across accounts that are open and not yet matured.
- Learned that opening cadence and monthly allocation need to be explained at the point of use because a ladder has several accounts aging at once.

## 3. Saved scenarios and comparison

- Added browser-local saved plans, comparison cards, selection, deletion, and drag reordering.
- Reworked Compare so the selected plan shows the calculator's summary, graph, and schedule, while cards show mode and assumptions.
- Fixed result sections disappearing when moving between calculator and compare views, and removed invalid `null` text from comparison output.
- Learned that result elements must be moved as a group when changing views, and that selected-plan state should remain separate from the visible tab.

## 4. Visual and chart updates

- Renamed Principal to Total contributions, improved the balance graph with y-axis values, a legend, and hover details, and removed Reset defaults.
- Corrected compare behavior so the projected balance graph remains available with the selected plan.
- Added clearer active-tab styling and kept the calculator inputs when switching modes.
- Learned that visual regression checks must cover the calculators and Compare, including tab switching and narrow viewports.

## 5. Local preview, publishing, and responsive layout

- Set up a local browser preview through a user-run local server and explained how to restart it when it stops.
- Confirmed the app is a single HTML page and can be manually redeployed to the existing Netlify site by replacing its deployed files.
- Added/confirmed responsive behavior: calculator columns stack on narrow screens, summary cards use two columns, and wide tables scroll within their own containers.
- Learned that phone support is a project-specific layout behavior, so each future web app needs its own mobile checks.

## 6. Zero-deposit bug and regression coverage

- Fixed the calculator from silently coercing a ₱0 initial deposit to ₱500. Values below the ₱500 minimum now show a validation state instead of a projection.
- Checked representative single-account and ladder scenarios, including a zero-monthly case and equal contribution splitting when accounts overlap.
- Created [`../test.md`](../test.md) with manual single-account, ladder, compare, and visual regression cases. It is a checklist; the project does not yet have an automated test runner.
- While adding a month-end ladder case, found and fixed contribution-plan date matching for account openings that fall on a shortened month.
- Learned that test cases need to include date boundaries and not only round-number assumptions.

## 7. Calculation documentation and user guidance

- Added [`calculation-method.md`](calculation-method.md) to document the implemented formulas, timing, ladder aggregation, examples, and limitations.
- Added short explanations beside the assumptions and result cards, plus a Guide & FAQ view in the app with worked examples, ladder mechanics, maturity timing, and model limits.
- Renamed the single-account mode, moved Save plan near the top of calculator results, and removed the saved-plan table from calculator pages.
- Changed ladder intervals to clear six-month steps with both years and months in each option. The Guide & FAQ now introduces saving, compounding, MP2, and HYSAs briefly.
- Documented the current ladder chart caveat: its year labels align by each account's age and do not represent a calendar-date total for the whole ladder.
- Renamed the calculator tabs to “Single account” and “Ladder”; the Guide & FAQ explains the ladder concept.
- Placed the compact Save plan card below the result summary and removed the saved-plan list from calculator pages. Fixed result placement when switching views.
- Moved the ladder explanation to Guide & FAQ and linked to it from the assumptions panel. The single account estimate uses a five-year term. Ladder duration controls the five- or ten-year opening and contribution window, while each account has its own five-year term.
- Added the source and year for the default 7.12% assumption, based on Pag-IBIG’s declared 2025 MP2 rate.
- Learned that the app should explain the difference between the projection period and each ladder account's five-year maturity, since some maturity values can fall after the selected projection period.

## 8. Optional monthly contributions

- Set the monthly contribution default to ₱0 and treat a blank field as no monthly deposits.
- Moved the five year term explanation into the Single account assumptions introduction and hid the duration control there.
- Replaced the Ladder duration choices with an end month. The selected month includes scheduled openings and contributions. The page shows the final account’s opening and maturity dates.
- Older saved plans convert their duration to an end month. The calculator supports windows up to 50 years.

## 9. Automated regression checks

- Added [scripts/run-tests.mjs](../scripts/run-tests.mjs) alongside the manual [test plan](../test.md). The runner uses Node and Chrome with a temporary browser profile.
- The recorded 2026-12-27 run passed 27 automated checks at desktop and phone widths after a narrow-screen overflow fix. The checks cover calculations, navigation, saved plans, and layout.
- The manual checklist remains useful for visual polish, hover behavior, keyboard interaction, and real drag gestures.
- A later attempt in the current execution environment could not start Chrome (exit code reported as `null`), so that attempt did not rerun the checks. The prior successful result remains the last recorded pass.

## 10. Editable Figma mockups

- Created the [MP2calc Figma file](https://www.figma.com/design/ubze9mpMGFNWpGHjX1BY5h/Untitled?node-id=0-1) screen-building workflow and reusable local navigation, input, and metric components.
- The Figma connector reached its Starter-plan call limit before it could create all screens. We prepared a local JavaScript Figma Design plugin and separate SVG references for Single account, Ladder, Compare plans, and Guide & FAQ.
- The user created **MP2 Screen Builder** in Figma desktop, kept the Figma-generated manifest, replaced `code.js` with the supplied builder, and renamed the original TypeScript template to `code.ts.backup.ts`.
- The user confirmed the plugin ran. The supplied screenshot shows the four numbered desktop frames in Figma. Detailed visual review, interaction prototyping, and mobile mockups are still open.
- Added a separate [Figma plugin guide](figma-plugin/README.md) covering setup, architecture, troubleshooting, and future development. The local downloadable bundle includes a copy of the guide.
- Learned that the Figma-generated README describes a TypeScript build workflow. The supplied JavaScript can run directly through the manifest. A TypeScript build or watch task could overwrite `code.js`, so stop it before using the supplied file.

## 11. Figma folder organization

- **MP2 Screen Builder** is the active Figma-created plugin folder. Its manifest points to `code.js`. Keep this folder in place for the development plugin.
- `outputs/figma-screen-builder` is the supplied package with the builder and documentation. `outputs/MP2-Figma-screen-builder` is an extracted copy of the ZIP. Neither is required to run the Figma-created plugin.
- `outputs/figma-mockups` contains standalone SVG references. The ZIP is a portable copy of the supplied package.
- The three `code.js` files were checked and matched when the folders were inspected. The Figma-generated manifest has its own plugin ID and should be retained.
- Figma frames are a static snapshot. Edits made in Figma do not automatically update `index.html` or the builder.

## Current project state

- The main app is `index.html`.
- Detailed calculation notes live in `docs/calculation-method.md`.
- Manual regression cases and recorded results live in `test.md`. Run automated checks with `node scripts/run-tests.mjs`.
- This history is in `docs/project-session-history.md`.
- Figma setup and maintenance are documented in `docs/figma-plugin/README.md`. The active development plugin is `outputs/MP2 Screen Builder`.
- Important remaining work includes reviewing the Figma frames at full size, deciding on mobile mockups and prototype interactions, and deciding whether to redesign the Ladder chart as a true calendar-time portfolio timeline.


## 12. GitHub and cross-platform work

- Created the private [mp2-planner repository](https://github.com/jamieeow/mp2-planner) for work on Mac and PC.
- Track the app, documentation, tests, active Figma plugin, and SVG references. Ignore duplicate downloads, local experiments, dependencies, and backups.
- Use Git to pull before editing and commit and push changes when finished. Figma edits remain in the Figma file and must be applied to the web app separately.

## 13. Local folder and session handoff

- Confirmed that the original Codex folder and the GitHub Desktop clone were at the same commit. The original had additional uncommitted documentation changes.
- Recommended keeping the original folder as the working copy because it includes the current changes and Figma plugin files. GitHub Desktop can add that existing repository from any location and is optional.
- The user activity log now separately records user-reported actions, questions, and decisions. The project history continues to record implementation and lessons.
- Netlify’s manual deployment workflow remains available. Automatic deployment requires connecting the existing Netlify site to GitHub.
- The user paused coding to work on Figma mockups. Apply any future design changes to the app when work resumes.

## 14. Ladder duration and reports — 2026-12-30

- Changed [the local calculator](../index.html) to separate openings, payments and final maturity. Old saved cutoffs determine both account count and last payment without rewriting storage.
- Verified the December 29, 2026 samples in isolated Chrome. Equal ₱345,000 deposits produced ₱422,680 at 60 months and ₱438,082 across maturities through month 90. The ladder timeline includes month zero and 90 subsequent months.
- Tested target and count settings, custom cutoff validation, extended funding, legacy saves, reload and a 375 px comparison view. Generated the expanded report with Chrome print emulation.
- Left deployment and live-site storage untouched. PDF export uses the browser print dialog.

## 15. Calendar chart and simpler setup — 2026-12-30

- Replaced grouped account years with monthly calendar data and anniversary credits. Matured proceeds remain in the combined value without reinvestment.
- Separated report cards and collapsed optional controls. Chose a ₱5,000 sample monthly budget for untouched ladders with two accounts a year apart.
- Verified the ₱438,082 chart endpoint, rate reset, default ladder, saved scenarios, print generation and mobile comparison width in isolated Chrome.

## 16. Saved reports and final browser checks — 2026-12-30

- Replaced the earlier sample defaults with Jamie’s ₱10,000 initial deposit, ₱2,000 monthly contribution and 30-month interval. Added ladder tabs, contribution radios and expandable saved plan details.
- Matched the 14 px section gap above Projected balance in saved reports. Measured both plan types in isolated Chrome at 375, 768 and 1280 px with no horizontal page overflow.
- Verified cutoff validation, saved-plan reload and deletion, both original sample totals and all 91 ladder timeline entries. Checked the six-page Chrome print output for final maturity, completion and dividend periods. No deployment.

## 4. Figma visual history — 2026-12-30

- Preserved the pre-layout backup as V2.0 and the finished build as V2.1 in the [visual archive](../visual-history/README.md). Added a separate local Figma plugin.
- Verified 21 desktop and 12 mobile assets in Chrome. Checked both output modes and repeated appends with a simulated API. Figma import and layer fidelity remain unverified.
- Added project setup, selected-frame snapshots and a starter library to the [local plugin](../visual-history/plugin/manifest.json). Verified repeat setup, copy isolation and name conflicts with a simulated API and action controls in Chrome. No live Figma file was changed.

# User activity log

This log records Jamie’s project work, questions, directions, and decisions. The [project work history](project-session-history.md) records implementation changes and lessons. Entries below are grouped by topic because exact session dates were not consistently recorded. Requests are not evidence that a task was completed.

## Calculator direction

- Requested adjustable deposit and monthly contribution controls, clear period choices, and ladder frequency options including 32 and 48 months before later choosing six-month intervals.
- Asked where each new account’s initial deposit comes from and how contributions work when accounts overlap. Directed that the monthly amount be split across active accounts.
- Asked for sample-value verification and broader tests for Single account, Ladder, Compare plans, and layout regressions.
- Reported missing results, accumulating `null` text, unclear active tabs, and a zero-input case that still produced a balance. Asked for fixes and verification.
- Asked whether principal meant total contributions and requested clearer graph axes, legends, and tooltips.

## Saved plans and guidance

- Requested saving plans without naming them, then a separate comparison page with selectable cards showing assumptions and the same results as the calculator.
- Requested deletion and drag reordering of saved plans, and removal of the extra comparison heading and Reset defaults button.
- Requested short explanations in the interface and a Guide & FAQ for beginners, including saving, compounding, MP2, and other savings options.
- Chose “Single account” and “Ladder” as tab names. Asked to move the full ladder explanation to the guide, link to it from the assumptions, and keep Save plan near the top.
- Questioned whether a 10-year MP2 account exists and what the ladder projection period means. Requested optional monthly contributions with a zero default, and a simpler duration control.
- Chose an end-month approach for the ladder and capped the window at 50 years.

## Testing and publishing

- Reported that the published calculator showed values with both inputs set to zero. Asked for test cases, debugging, and how to update the existing Netlify site.
- Asked to run the test script and whether the published app works on a phone.
- Asked how to access the local page and deploy the app. Published a Netlify site and later reported updating it.

## Figma and project setup

- Requested editable mockups in [MP2calc](https://www.figma.com/design/ubze9mpMGFNWpGHjX1BY5h/Untitled?node-id=0-1) and separate documentation for the Figma plugin.
- Created the Figma development plugin folder, replaced `code.js` with the supplied builder, and asked how to handle the original `code.ts`.
- Confirmed that the builder ran and the four screens appeared in Figma. Plans to work on further mockups there.
- Requested GitHub setup to work on a PC as well as the Mac. Asked how the local folder and Netlify workflow relate to GitHub, and requested this separate activity log.

## Future entries

Add a dated entry when a session has a meaningful user action or decision. Record what Jamie reported doing, asked, decided, or verified. Mark open questions as open and avoid treating proposed work as completed. Keep implementation details in the project work history.

## 2026-12-27 — GitHub workflow and Figma pause

- Reported cloning the repository into `Documents/GitHub` and asked whether that copy was redundant.
- Opened the Add Local Repository dialog for the original Codex folder and asked whether GitHub Desktop was necessary or would create extra maintenance.
- Accepted the explanation that the existing local folder already has Git configured and GitHub Desktop is optional.
- Paused the coding session to work on the Figma mockups. No deletion of the duplicate clone was confirmed.

## 2026-12-30 — Ladder duration and comparisons

- Reported that the November 2031 cutoff obscured final maturity in June 2034 when comparing equal contributions.
- Chose account count or a maturity target with independent payment timing. Approved extending default payments to fund the last opening and validating custom cutoffs.
- Requested four common metrics with duration in the dates card, three ladder metrics, maturity details, yearly sections and PDF export.
- Requested fewer visible decisions, clearer contribution guidance, a labeled preview, matching report headers and a more readable chart.
- Set defaults to ₱10,000 initially, ₱2,000 monthly and openings every 2.5 years. Requested tabs for ladder planning and radio buttons for payment duration.
- Requested compact saved cards, a green outlined projection, yellow warnings and consistent spacing before the saved report chart.

## 2026-12-30 — Visual history

- Requested a reusable Figma plugin to preserve design iterations, including recoverable earlier work.
- Chose separate snapshots for feature changes and UI/UX feedback. Confirmed the build session had wrapped up.
- Approved an eight-page Figma setup with separate working and historical pages plus reusable components and styles.

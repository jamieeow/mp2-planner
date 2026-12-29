# MP2 Planner

An interactive, browser-based Pag-IBIG MP2 savings estimator. It includes Single account and Ladder calculators, saved-plan comparison, and a Guide & FAQ. The estimates use a simplified monthly-balance model with annual dividend crediting.

## Open the app

Open [index.html](index.html) in a browser. The app is a standalone HTML file with its styles and JavaScript included. Saved plans are stored in the browser's local storage.

For a local HTTP preview, run this from the project folder and keep the terminal open.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:8000`. Press Control + C to stop the server. The site can also be updated through the existing Netlify deployment.

## Project map

| Location | Purpose |
| --- | --- |
| [index.html](index.html) | App interface, calculations, chart, schedules, saved plans, and responsive styles |
| [docs/calculation-method.md](docs/calculation-method.md) | Formula, timing, ladder allocation, examples, and limitations |
| [test.md](test.md) | Manual regression checklist and test run records |
| [scripts/run-tests.mjs](scripts/run-tests.mjs) | Automated browser regression runner |
| [docs/project-session-history.md](docs/project-session-history.md) | Chronological decisions, fixes, and lessons |
| [docs/user-activity-log.md](docs/user-activity-log.md) | Your reported work, questions, directions, and decisions |
| [docs/github-workflow.md](docs/github-workflow.md) | Set up a PC and sync work between computers |
| [docs/figma-plugin/README.md](docs/figma-plugin/README.md) | Figma builder setup, maintenance, and troubleshooting |
| [outputs/MP2 Screen Builder](outputs/MP2%20Screen%20Builder) | Active Figma-created development plugin |
| [outputs/figma-mockups](outputs/figma-mockups) | Standalone SVG mockup references |

The private repository is [jamieeow/mp2-planner](https://github.com/jamieeow/mp2-planner). See the [GitHub workflow](docs/github-workflow.md) before switching computers.

## Run regression checks

With Node 22 or later and Chrome installed, run

```sh
node scripts/run-tests.mjs
```

Set `CHROME_PATH` if Chrome is installed in a different location. The runner uses a temporary browser profile. Review the manual checks in [test.md](test.md) for visual appearance, hover, keyboard use, and actual drag gestures.

The last recorded successful run passed 27 checks at desktop and phone widths. A subsequent attempt in the assistant's environment could not start Chrome, so it did not verify the checks again.

## Figma mockups

The user confirmed that **MP2 Screen Builder** generated four editable desktop frames in [MP2calc](https://www.figma.com/design/ubze9mpMGFNWpGHjX1BY5h/Untitled?node-id=0-1). The frames cover Single account, Ladder, Compare plans, and Guide & FAQ.

Run the development plugin from Figma desktop using **Plugins → Development → MP2 Screen Builder**. Keep its generated `manifest.json` and supplied `code.js` in the active plugin folder. The original TypeScript template is backed up as `code.ts.backup.ts`. That name still ends in `.ts`, so TypeScript may compile it to `code.ts.backup.js`. Rename it to `code.ts.backup` if you want it excluded from ordinary TypeScript compilation. Avoid running a TypeScript build or watch task while using the supplied JavaScript.

The frames are static snapshots. Changes to Figma and the web app need to be applied separately. See the [plugin guide](docs/figma-plugin/README.md) for setup and future development.

## Model limits

The calculator is an educational estimate. Each MP2 account has a modeled five-year term, the initial deposit funds only the first ladder account, and monthly contributions are split among active accounts. Later accounts can mature after the selected ladder end month. Actual Pag-IBIG dividends, posting dates, and access rules may differ.

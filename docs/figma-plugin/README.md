# MP2 Planner Figma screen builder

This separate subproject generates editable desktop mockups of MP2 Planner in Figma. It is a local, run-once Figma Design plugin written in JavaScript. It does not update the website, publish a Figma file, or connect the two automatically.

## What it creates

- Single account, Ladder, Compare plans, and Guide & FAQ desktop frames
- Native Figma text, shapes, chart bars, and reusable component instances
- Static example values using a ₱50,000 initial deposit, ₱5,000 monthly contribution, and 7.12% assumed annual rate

The screens are a starting point for editing. They do not include working calculator formulas, interactions, mobile frames, or prototype navigation. The page is a snapshot of the app source used when the builder was written. The user confirmed the plugin ran and shared a Figma view showing all four desktop frames.

## Quick start for the existing plugin

If you already created a Figma Design development plugin and replaced its `code.js`, you can skip creating another plugin.

1. Open the **MP2calc** file and select the **MP2 Planner — editable screens** page.
2. Confirm the page contains the local components **Navigation / Default**, **Navigation / Active**, **Assumption / Input**, **Metric / Default**, and **Metric / Highlight**.
3. In your plugin folder, keep Figma's `manifest.json`. Confirm its `main` entry points to `code.js`, and that this is the file you replaced with the supplied JavaScript.
4. In Figma, open **Plugins → Development** and run your plugin by the name you gave it. You can also find it through the actions search under plugins and widgets.
5. Look for the four numbered frames on the selected page. The builder zooms to them after a successful run.

The Figma wizard's **New plugin created!** screen only confirms the development plugin was created. Run the plugin to generate the frames. If you have already run it successfully, edit the frames directly in Figma.

## Starting from a fresh plugin

1. In the target Figma Design file, choose **Plugins → Development → New plugin**.
2. Choose **Figma design** and **Run once**, then save to a new folder.
3. Replace the generated `code.js` with the supplied `code.js`. Keep the generated `manifest.json` and its Figma-assigned ID.
4. Run the plugin from **Plugins → Development**.

The Figma-generated README shown in the screenshot describes a TypeScript development template. For this supplied JavaScript file, you can skip installing Node.js, npm, TypeScript, plugin typings, and VS Code, and skip the TypeScript build or watch task. Figma runs the JavaScript named by the manifest directly. A text editor is enough to edit it.

If you later choose to work in TypeScript, the template's build instructions become useful. Stop any running build/watch process before replacing `code.js` manually, since it can overwrite your replacement from `code.ts`. Hot reload is optional while editing a development plugin and is not needed for a normal run.

The active folder currently contains `code.ts.backup.ts`. Its name still ends in `.ts`, so the template compiler can include it and emit `code.ts.backup.js`. Rename it to `code.ts.backup` or move it outside the plugin folder if you want to exclude it. A build of a restored `code.ts` can overwrite `code.js`.

## Files

The active plugin lives in [MP2 Screen Builder](../../outputs/MP2%20Screen%20Builder/).

| File | Purpose |
| --- | --- |
| [code.js](../../outputs/MP2%20Screen%20Builder/code.js) | Runnable builder and screen definitions |
| [manifest.json](../../outputs/MP2%20Screen%20Builder/manifest.json) | Figma-generated plugin identity and entry point |
| `code.ts.backup.ts` | Local backup of the original TypeScript template |
| `package.json`, `tsconfig.json`, `eslint.config.js` | Optional TypeScript development configuration |

The old template backup, duplicate downloads, and local experiments are excluded from Git. The active `code.js` is the source to edit for the current JavaScript workflow.

## How the builder works

The script loads Inter fonts, looks up existing local components by their Figma node IDs, then creates frames and text on the current page. Layout sizes, colors, example data, and dates are defined in the script. The graph is made from rectangles and labels, so its values are illustrative and do not recalculate when text changes.

The component IDs are specific to the original MP2calc file. Copying the builder to another file or deleting those components can prevent it from running. To support another file, recreate or select the components there and update `MASTER_IDS` to their node IDs. Keep a backup before changing IDs.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Plugin does not appear | Confirm you created or imported it in Figma desktop and look under Development. Use the name you chose in the wizard |
| Nothing appears | Check the active file and page, run the plugin, and look for a Figma notification. Use the development console for the error details |
| Missing component or null error | Confirm the five components still exist in the original file and their IDs match `MASTER_IDS` |
| Old output appears | Check that `manifest.json` points to the replaced `code.js`. Stop any TypeScript watch process that may regenerate it |
| Builder says screens already exist | The script checks for **01 / Single account** on the current page. Keep your existing work or move the generated frames to another page before generating again |
| Run failed partway through | Inspect the page for partially created numbered frames. Preserve any edits, then remove only the incomplete generated frames before retrying |
| Font error | The script requests Inter Regular, Semi Bold, and Bold. Check the development console and available fonts |

## Future exploration

- Adjust copy, spacing, color tokens, and screen sizes in `code.js`, then run in a scratch page or a duplicate file.
- Add mobile frames or interactive prototypes if useful.
- Replace hard-coded component IDs with a more portable component lookup or setup step.
- Consider a TypeScript build only if the plugin grows enough to benefit from type checking.
- Review generated screens against the latest web app before treating them as current. The user confirmed the frames appeared in Figma; detailed visual and interaction review remains open.

# Work on Mac and PC

The local project folder is still where you and your editor work. Git tracks changes in that folder. GitHub stores the shared commits so another computer can pull them. Each computer has its own local copy.

The project is stored in the private [mp2-planner repository](https://github.com/jamieeow/mp2-planner). Sign in to the same GitHub account on both computers.

## First time on Windows

1. Install GitHub Desktop from https://desktop.github.com/ and sign in to GitHub.
2. Choose **File → Clone repository**, select `mp2-planner`, and choose a folder on your PC. You can also paste the repository URL into the clone dialog.
3. Open the cloned folder in your editor. Open `index.html` in a browser to use the app.
4. For a local web preview, install Python if needed and run `py -m http.server 8000 --bind 127.0.0.1` from the project folder. Visit http://127.0.0.1:8000. Stop the server with Control + C.
5. For automated checks, install Node 22 or later and Chrome. Run `node scripts/run-tests.mjs` in the project folder. On Windows, set `CHROME_PATH` to the Chrome executable if the runner cannot find it.

## Each work session

1. Open GitHub Desktop and **Fetch origin**. If there are incoming changes, choose **Pull origin** before editing.
2. Edit the project files and test the app.
3. In GitHub Desktop, review the changed files, enter a short summary, and choose **Commit to main**.
4. Choose **Push origin** to send the commit to GitHub.
5. On the other computer, fetch and pull before continuing.

Avoid editing the same files on both computers before syncing. If Git reports a conflict, review the conflicting changes before committing.

## Figma on another computer

The editable frames are in the [MP2calc Figma file](https://www.figma.com/design/ubze9mpMGFNWpGHjX1BY5h/Untitled?node-id=0-1). Sign in to Figma to edit them. GitHub stores the local plugin files, not the Figma canvas.

To run the development plugin on Windows, open the cloned `outputs/MP2 Screen Builder` folder, then use Figma desktop's **Plugins → Development → Import plugin from manifest** and select its `manifest.json`. Run **MP2 Screen Builder** from Development. The builder expects the original local components in MP2calc and avoids generating a second set if the numbered frames already exist.

Keep `code.js` and the Figma-generated `manifest.json` together. The supplied builder is JavaScript. Avoid running the template's TypeScript build or watch commands unless you intentionally switch workflows.

## Publishing

Pushing to GitHub does not automatically update the existing Netlify site unless you separately connect the repository to that site. For the current manual deployment workflow, deploy the updated app to the existing Netlify site. Keep test scripts and the Figma plugin out of the public site deployment.

For manual deploys, put the updated `index.html` at the root of a deployment folder and upload that folder to the existing site’s deploy area. Keep working in the project folder and copy the current file for deployment. You can later connect the same Netlify site to GitHub if you prefer automatic deployment.

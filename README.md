# GitHub Next Commit at Bottom

A small Chrome extension for reviewing pull requests commit by commit.

GitHub puts the "Prev" and "Next" commit buttons at the top of the page. After you scroll through a long commit, you have to scroll all the way back up to move on. This extension adds the same buttons at the bottom of the commit, so you can go straight to the next one.

## What it does

On a pull request commit page (`github.com/<owner>/<repo>/pull/<number>/commits/<sha>`) it adds a bar at the bottom of the page:

- "Previous commit" on the left, unless you are on the first commit.
- "Next commit" on the right, unless you are on the last commit.
- On the last commit, "Back to Files changed" takes its place on the right.

The buttons use GitHub's own Prev and Next links, so they follow the same route as the buttons at the top. Ctrl-click or middle-click opens the commit in a new tab.

It does nothing on other pages, including normal commit pages that are not part of a pull request.

## Install

The extension is not on the Chrome Web Store. Load it from this folder:

1. Open `chrome://extensions` in Chrome.
2. Turn on "Developer mode" (top right).
3. Click "Load unpacked" and choose this folder.
4. Refresh any GitHub tab that is already open.

After you change a file, click the reload arrow on the extension's card in `chrome://extensions`, then refresh GitHub.

## How it works

- `manifest.json` tells Chrome to run `content.js` and `content.css` on `github.com`.
- `content.js` looks for the links GitHub marks with the `p` and `n` keyboard shortcuts, and builds the bottom bar from them.
- GitHub changes pages without a full reload, so the script watches the page and checks again after every change. This keeps the bar in step when you move between commits.
- `content.css` styles the bar, using GitHub's own colour variables so it follows light and dark mode.

## Keyboard shortcut

GitHub already has a shortcut for this. Press `n` for the next commit and `p` for the previous one. This extension is for when you prefer to use the mouse.

## Limits

- It relies on GitHub's `data-hotkey` attribute on the Prev and Next links. If GitHub changes that, the bar will stop appearing and `findNav()` in `content.js` will need updating.
- It only runs on `github.com`, not on GitHub Enterprise Server.

const BAR_ID = 'gh-next-commit-bar';
const COMMIT_PATH = /^\/[^/]+\/[^/]+\/pull\/\d+\/commits\/[0-9a-f]{7,40}/;

// Finds GitHub's own Prev and Next links, which carry the p and n keyboard shortcuts
function findNav() {
  const pick = (key) => {
    const link = document.querySelector(`a[data-hotkey="${key}"]`);
    return link && link.getAttribute('href').includes('/commits/') ? link : null;
  };
  return { prev: pick('p'), next: pick('n') };
}

// Builds a bottom button that forwards the click to GitHub's own link
function makeButton(label, original, extraClass) {
  const a = document.createElement('a');
  a.className = `gh-ncb-btn ${extraClass}`.trim();
  a.href = original.href;
  a.textContent = label;
  a.addEventListener('click', (event) => {
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;
    if (modified) return;
    event.preventDefault();
    original.click();
  });
  return a;
}

// Link back to the Files changed tab, shown on the last commit where there is no Next link
function buildBackLink() {
  const a = document.createElement('a');
  a.className = 'gh-ncb-btn gh-ncb-primary';
  a.href = `${location.pathname.split('/commits/')[0]}/files`;
  a.textContent = 'Back to Files changed';
  return a;
}

function sync() {
  const existing = document.getElementById(BAR_ID);

  if (!COMMIT_PATH.test(location.pathname)) {
    if (existing) existing.remove();
    return;
  }

  const { prev, next } = findNav();
  const key = `${location.pathname}|${prev && prev.href}|${next && next.href}`;
  if (existing && existing.dataset.key === key) return;
  if (existing) existing.remove();

  const bar = document.createElement('div');
  bar.id = BAR_ID;
  bar.dataset.key = key;

  if (prev) bar.append(makeButton('← Previous commit', prev, ''));
  if (next) {
    bar.append(makeButton('Next commit →', next, 'gh-ncb-primary'));
  } else {
    bar.append(buildBackLink());
  }

  if (!bar.children.length) return;
  (document.querySelector('main') || document.body).append(bar);
}

// GitHub swaps page content without a reload, so check again after every change
let queued = false;
new MutationObserver(() => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    sync();
  });
}).observe(document.body, { childList: true, subtree: true });

sync();

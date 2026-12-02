const BAR_ID = 'gh-next-commit-bar';
const COMMIT_PATH = /^\/[^/]+\/[^/]+\/pull\/\d+\/(commits|changes)\/[0-9a-f]{7,40}/;
const COMMIT_HREF = /\/(commits|changes)\/[0-9a-f]{7,40}/;

// Finds GitHub's own Prev and Next links: the p and n shortcut links, else links labelled Prev or Next
function findNav() {
  const isCommitLink = (a) => COMMIT_HREF.test(a.getAttribute('href') || '');
  const pick = (key, label) => {
    const byKey = document.querySelector(`a[data-hotkey="${key}"]`);
    if (byKey && isCommitLink(byKey)) return byKey;
    const links = [...document.querySelectorAll('a[href]')].filter(isCommitLink);
    return links.find((a) => label.test(a.getAttribute('aria-label') || a.textContent.trim())) || null;
  };
  return { prev: pick('p', /^(prev|previous)\b/i), next: pick('n', /^next\b/i) };
}

// GitHub's chevron-left and chevron-right icons (16px)
const CHEVRONS = {
  left: 'M9.78 12.78a.75.75 0 0 1-1.06 0L4.47 8.53a.75.75 0 0 1 0-1.06l4.25-4.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L6.06 8l3.72 3.72a.75.75 0 0 1 0 1.06Z',
  right: 'M6.22 3.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L9.94 8 6.22 4.28a.75.75 0 0 1 0-1.06Z',
};

function makeChevron(direction) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', CHEVRONS[direction]);
  svg.append(path);
  return svg;
}

// Builds a button with the label and a chevron before (left) or after (right) it
function makeLink(label, href, direction, extraClass) {
  const a = document.createElement('a');
  a.className = `gh-ncb-btn ${extraClass}`.trim();
  a.href = href;
  const text = document.createElement('span');
  text.textContent = label;
  if (direction === 'left') a.append(makeChevron('left'), text);
  else a.append(text, makeChevron('right'));
  return a;
}

// Builds a bottom button that forwards the click to GitHub's own link
function makeButton(label, original, direction, extraClass) {
  const a = makeLink(label, original.href, direction, extraClass);
  a.addEventListener('click', (event) => {
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;
    if (modified) return;
    event.preventDefault();
    original.click();
  });
  return a;
}

// Link to the PR changes tab (the commit address without its id), shown where there is no Next link
function buildBackLink() {
  const [, prPath, section] = location.pathname.match(/^(.*\/pull\/\d+)\/(commits|changes)\//);
  return makeLink('Back to Files changed', `${prPath}/${section === 'changes' ? 'changes' : 'files'}`, 'right', 'gh-ncb-end');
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

  const group = document.createElement('div');
  group.className = 'gh-ncb-group';
  if (prev) group.append(makeButton('Previous commit', prev, 'left', ''));
  if (next) group.append(makeButton('Next commit', next, 'right', ''));
  if (group.children.length) bar.append(group);
  if (!next) bar.append(buildBackLink());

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

import { visit } from './lib/usage.js';
import { renderHome } from './views/home.js';
import { renderTranslatorPage } from './views/translator.js';
import { renderConjugator } from './views/conjugator.js';
import { renderDictionary } from './views/dictionary.js';
import { renderChat } from './views/chat.js';
import { renderTilde } from './views/tilde.js';
import { renderCredits } from './views/credits.js';
import { sections } from './lib/gallery.js';
import { clear } from './lib/dom.js';
import { mountSettings } from './lib/settings.js';
import { t } from './lib/i18n.js';
import {
  DEFAULT_STUDY, page, pageOf, setStudyLang, studyFromPath, studyLang,
} from './lib/study.js';
import { withBase, withoutBase } from './lib/site.js';

/**
 * Every language has the same four pages, under its own prefix: /es/chat,
 * /fr/conjugacion, /it/diccionario. The paths keep their Spanish names on every
 * side — they are the site's, not the language's, and links that already exist
 * should keep working.
 *
 * The bare / is the home page, which belongs to no language.
 *
 * Tilde, the daily word game, is Spanish and nothing else: a route with `only`
 * exists on that side alone, and /fr/tilde is the French front page, as any
 * address the side does not have would be.
 *
 * `except` is the same rule turned round: the conjugation tables are built on
 * persons and tenses, which Japanese verbs do not have, so /ja/conjugacion is
 * the Japanese front page and the menu leaves the link out (styles.css).
 */
const ROUTES = [
  { path: '/', nav: 'traductor', render: renderTranslatorPage },
  { path: '/conjugacion', nav: 'conjugacion', render: renderConjugator, except: ['ja'] },
  { path: '/diccionario', nav: 'diccionario', render: renderDictionary },
  { path: '/chat', nav: 'chat', render: renderChat },
  { path: '/tilde', nav: 'tilde', render: renderTilde, only: 'es' },
  { path: '/creditos', nav: 'creditos', render: renderCredits },
];

const HOME = { path: '/', nav: null, render: renderHome, home: true };

const main = document.getElementById('main');

// Every page opens at the very top: the browser does not restore an old scroll position.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

mountSettings(document.querySelector('.nav__end'));

/**
 * The site's own address, for the footer. Shown everywhere except on it — the
 * Apps Script build, a local server — so a reader always has the real URL to
 * bookmark or pass on. The address is its own label in every language.
 */
// The address people are given for the site, shown in the footer as plain text.
const SITE_NAME = 'profegpt.web.app';

const NAV_KEYS = {
  traductor: 'translator',
  conjugacion: 'conjugation',
  diccionario: 'dictionary',
  chat: 'chat',
  tilde: 'tilde',
  idiomas: 'languages',
  creditos: 'credits',
};

const NAV_PATHS = {
  traductor: '/#traductor',
  conjugacion: '/conjugacion',
  diccionario: '/diccionario',
  chat: '/chat',
  tilde: '/tilde',
  // The language page, from any side of the site.
  idiomas: 'languages',
};

/** Whether the page on screen is the home page, which has no language's links. */
let onHome = false;

function paintChrome() {
  document.documentElement.classList.toggle('is-home', onHome);
  for (const link of document.querySelectorAll('[data-nav]')) {
    const path = NAV_PATHS[link.dataset.nav];
    if (path === 'languages') link.dataset.href = withBase('/idiomas');
    else link.dataset.href = path.startsWith('/#') ? `${page()}${path.slice(1)}` : page(path);
    link.removeAttribute('href');
    link.textContent = t(`nav.${NAV_KEYS[link.dataset.nav]}`);
  }
  const brand = document.querySelector('.nav__brand');
  // Home is the Spanish front page.
  brand.dataset.href = page('/', DEFAULT_STUDY);
  brand.removeAttribute('href');
  brand.title = t('home.back');
  document.querySelector('.skip-link').textContent = t('meta.skip');
  // The footer: "profe por yc" on one side; the site's address and the credits on the other.
  const brandLine = document.querySelector('.footer__brand');
  clear(brandLine);
  const name = Object.assign(document.createElement('span'), { className: 'footer__name' });
  name.append('profe ', Object.assign(document.createElement('span'), { className: 'footer__by', textContent: t('meta.copyright') }));
  brandLine.append(name, Object.assign(document.createElement('span'), { className: 'footer__site', textContent: SITE_NAME }));
  const footer = document.querySelector('.footer__text');
  clear(footer);
  footer.appendChild(Object.assign(document.createElement('a'), {
    className: 'footer__credits', href: page('/creditos'), textContent: t('nav.credits'),
  }));
  footer.lastChild.dataset.link = '';
}

let teardown = null;
// Includes the query, so /conjugacion?v=ir re-renders when arriving from
// /conjugacion — the verb lives in the query, not the path.
let currentKey = null;

/**
 * The route for an address, settling the study language on the way.
 *
 * An address with no language on it that is not the home page is an old link
 * from before the languages had prefixes — /conjugacion?v=ir, say. Those were
 * all Spanish, so they are moved onto the Spanish side rather than broken.
 */
function match() {
  const { pathname, search, hash } = window.location;
  const study = studyFromPath(pathname);

  if (!study) {
    const path = withoutBase(pathname).replace(/\/+$/, '');
    // The language page; everything else without a language opens on Spanish.
    if (path === '/idiomas') return HOME;
    history.replaceState(history.state, '', withBase(`/${DEFAULT_STUDY}${path}${search}${hash}`));
    return match();
  }

  setStudyLang(study);
  const rest = pageOf(pathname).replace(/\/+$/, '') || '/';
  return ROUTES.find((route) => route.path === rest && (!route.only || route.only === study)
    && !route.except?.includes(study)) ?? ROUTES[0];
}

function markActive(nav) {
  for (const link of document.querySelectorAll('[data-nav]')) {
    link.classList.toggle('is-active', link.dataset.nav === nav);
  }
}

function scrollToHash(hash) {
  if (!hash) return false;
  const target = document.getElementById(hash.slice(1));
  if (!target) return false;
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
}

// redraw: the same page drawn again (a change of interface language), not a move to another page, so an open sidebar
// and its menu stay open
async function navigate({ redraw = false } = {}) {
  const route = match();
  const { hash } = window.location;

  if (onHome !== Boolean(route.home)) {
    onHome = Boolean(route.home);
    paintChrome();
  }

  const key = window.location.pathname + window.location.search;
  if (key !== currentKey) {
    if (typeof teardown === 'function') teardown();
    teardown = null;
    clear(main);
    // Each page is drawn with its own picture, chosen in CSS off this.
    main.dataset.page = route.home ? 'home' : route.nav;
    // Tilde takes the whole window: its header becomes a sidebar behind the menu button.
    document.documentElement.classList.toggle('is-tilde', route.nav === 'tilde');
    if (!redraw) closeDrawer();
    document.title = route.home || route.path === '/'
      ? t('meta.home')
      : `Profe: ${t(`nav.${NAV_KEYS[route.nav]}`)}`;
    teardown = (await route.render(main)) || null;
    // Each page of a language has its own section of that country's pictures.
    if (!route.home && route.path !== '/creditos') main.append(...sections(studyLang(), route.path));
    currentKey = key;
    if (!hash) window.scrollTo({ top: 0 });
  }

  markActive(route.nav);
  // Let the freshly mounted view lay out before jumping to an anchor.
  if (hash) requestAnimationFrame(() => scrollToHash(hash));
}

// Where this visit is in its own history: each entry the site adds carries its position (0 for the page the visit
// landed on), so going back to the previous page never leaves the site, however fast the menu is clicked.
const position = () => (Number.isInteger(history.state?.profe) ? history.state.profe : 0);
if (!Number.isInteger(history.state?.profe)) history.replaceState({ ...(history.state || {}), profe: 0 }, '');
let goingBack = false; // a back is on its way: the page has not changed yet, so further clicks wait for it
const push = (address) => history.pushState({ profe: position() + 1 }, '', address);

/** Where an internal link goes. Links keep their address in data-href, not href, so hovering never shows a URL. */
function target(link) {
  return new URL(link.dataset.href || link.getAttribute('href') || '/', window.location.origin);
}

function follow(link) {
  closeDrawer();
  const url = target(link);
  if (url.origin !== window.location.origin) return;

  // A menu item for the page already open goes back to the page before it (it toggles).
  // The page itself counts, not what it shows: the conjugator with ?v=dormir is still the conjugator.
  const here = url.pathname === window.location.pathname;
  if (here && link.dataset.nav && !url.hash) {
    if (goingBack) return;
    if (position() > 0) { goingBack = true; history.back(); } else {
      push(page('/', DEFAULT_STUDY));
      navigate();
    }
    return;
  }

  const samePage = url.pathname === window.location.pathname;
  if (samePage && url.hash) {
    history.replaceState(history.state, '', url.pathname + url.hash);
    scrollToHash(url.hash);
    return;
  }
  if (samePage && !url.hash && !window.location.hash) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (goingBack) return;
  push(url.pathname + url.search + url.hash);
  navigate();
}

function onClick(event) {
  const link = event.target.closest('a[data-link]');
  if (!link || event.button !== 0) return;
  event.preventDefault();
  follow(link);
}

/** Enter on a focused internal link follows it, as it would on a normal link. */
function onLinkKey(event) {
  if (event.key !== 'Enter') return;
  const link = event.target.closest?.('a[data-link]');
  if (!link) return;
  event.preventDefault();
  follow(link);
}

/**
 * Every internal link moves its address from href to data-href: a link with an
 * href shows its URL in the corner of the window on hover, and these are the
 * site's buttons. They stay links to assistive technology and to the keyboard.
 */
function hideAddresses(root) {
  for (const link of root.querySelectorAll('a[data-link][href]')) {
    link.dataset.href = link.getAttribute('href');
    link.removeAttribute('href');
    link.setAttribute('role', 'link');
    link.tabIndex = 0;
  }
}

/** Views call this to move between pages from code. */
export function go(to) {
  const url = new URL(to, window.location.origin);
  push(url.pathname + url.search + url.hash);
  navigate();
}


document.addEventListener('click', onClick);
window.addEventListener('popstate', () => { goingBack = false; navigate(); });
document.addEventListener('keydown', onLinkKey);

// The sidebar on Tilde: the menu button opens and closes it (a second press closes it), as do Escape and a click outside.
// It slides only while it is being opened or closed (drawer-moving): arriving on Tilde, or leaving it, the sidebar is
// simply where it belongs, with no glimpse of the top bar sliding away.
let drawerMoveTimer = 0;
function moveDrawer(open) {
  const html = document.documentElement;
  if (html.classList.contains('menu-open') === open) return;
  html.classList.add('drawer-moving');
  void html.offsetWidth; // the transition is in place before the sidebar moves
  html.classList.toggle('menu-open', open);
  document.querySelector('.drawer-toggle')?.setAttribute('aria-expanded', String(open));
  clearTimeout(drawerMoveTimer);
  drawerMoveTimer = setTimeout(() => html.classList.remove('drawer-moving'), 400);
}
/** Closed at once, without sliding: a move to another page. */
function closeDrawer() {
  document.documentElement.classList.remove('menu-open', 'drawer-moving');
  document.querySelector('.drawer-toggle')?.setAttribute('aria-expanded', 'false');
}
const drawerButton = document.querySelector('.drawer-toggle');
drawerButton?.addEventListener('click', () => moveDrawer(!document.documentElement.classList.contains('menu-open')));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') moveDrawer(false); });
document.addEventListener('click', (event) => {
  if (!document.documentElement.classList.contains('menu-open')) return;
  if (!event.target.closest('#nav, .drawer-toggle, .settings')) moveDrawer(false);
});
hideAddresses(document);
visit();
new MutationObserver(() => hideAddresses(document)).observe(document.body, { childList: true, subtree: true });

// A language change rebuilds the current view, since every string is baked in
// at render time rather than bound. The home page is the exception: it repaints
// its own few words in place, so the chosen box keeps its focus.
window.addEventListener('langchange', () => {
  paintChrome();
  if (onHome) return;
  currentKey = null;
  navigate({ redraw: true });
});

// A change of study language comes either from the address — in which case
// navigate() is already rebuilding the view — or from a box being chosen on
// the home page, which only needs the header and footer to follow.
window.addEventListener('studychange', paintChrome);

paintChrome();

navigate();

// Icon buttons on whole pixels. A button that follows text (a word, a label) can land on a fractional position. The
// browser rounds an icon's drawing to a whole pixel but paints the button's border where it falls, so the icon looks a
// hair off centre. Each icon-only button in the normal flow is moved by under half a pixel onto the pixel grid with a
// relative offset (applied before the browser rounds, unlike a transform, and nothing else on the page moves).
let snapQueued = false;
function snapIcons() {
  snapQueued = false;
  for (const button of document.querySelectorAll('button, a')) {
    if (!button.querySelector(':scope > svg') || button.textContent.trim()) continue;
    // Start clean every time: a button's placement can change with the page (the menu button is in the flow on
    // most pages and fixed on Tilde's), so nothing is kept from an earlier page.
    button.classList.remove('snap');
    button.style.left = '';
    button.style.top = '';
    if (getComputedStyle(button).position !== 'static') continue; // placed by the stylesheet: left alone
    button.classList.add('snap');
    const box = button.querySelector(':scope > svg').getBoundingClientRect();
    if (!box.width) continue;
    const dx = Math.round(box.left) - box.left;
    const dy = Math.round(box.top) - box.top;
    button.style.left = `${dx.toFixed(3)}px`;
    button.style.top = `${dy.toFixed(3)}px`;
  }
}
const queueSnap = () => { if (!snapQueued) { snapQueued = true; requestAnimationFrame(snapIcons); } };
new MutationObserver(queueSnap).observe(document.body, { childList: true, subtree: true });
window.addEventListener('resize', queueSnap);
document.fonts?.ready.then(queueSnap);
document.addEventListener('transitionend', queueSnap);
queueSnap();

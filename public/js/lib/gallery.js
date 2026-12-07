import { el } from './dom.js';
import { withBase } from './site.js';
import { PHOTOS, PLAN } from '../data/photos.js';

/**
 * The pictures: photographs of the country whose language is being studied,
 * as they were taken, credited on the Credits page.
 * They are spread over the site rather than gathered in one place:
 *
 *   - behind half of the translator, under "find a word", beside the word of
 *     the day (PLAN[lang].translator / finder / word);
 *   - one themed section per page (PLAN[lang].pages), each with its own
 *     layout: mosaic, split, staggered, a filmstrip or a pair;
 *   - each section takes its colour from its own pictures (their average
 *     colour, mixed into the page background); sections on one page share a
 *     single colour, from all their pictures together.
 *
 * No captions: the alt text says what each picture is.
 *
 * Where the files come from: the site's own files on GitHub Pages and the local
 * server; jsDelivr's copy everywhere else (the Apps Script page and the
 * Firebase copy serve no files of their own). Written without a double slash,
 * which Apps Script cuts served script text at.
 */
const CDN = 'https:' + '/' + '/cdn.jsdelivr.net/gh/profegpt/profegpt.github.io@main/public/assets/photos/';
const OWN_FILES = /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/;

export function photoUrl(lang, name, small = false) {
  const file = `${lang}-${name}${small ? '-600' : ''}.webp`;
  return OWN_FILES.test(window.location.hostname) ? withBase(`/assets/photos/${file}`) : CDN + file;
}

// A picture's name for captions mode: the caption before its comma, without its article, in lowercase
// ("La Alhambra, Granada" gives "alhambra", "A Torre de Belém, Lisboa" gives "torre de belém"). A Japanese caption
// has its own comma ("金閣寺、京都" gives "金閣寺").
const ARTICLES = /^(?:el|la|los|las|un|una|le|les|l’|l'|il|lo|gli|i|der|die|das|de|het|een|o|a|os|as)\s+/i;
export function shortName(caption) {
  return String(caption).split(/[,、]/)[0].trim().replace(ARTICLES, '').toLocaleLowerCase();
}

/*
 * Captions mode, a choice in the settings menu (off unless chosen). Each picture then wears its name in its bottom
 * left corner. The tags live in one layer over the page, placed from each
 * picture's position, so no picture's own layout changes.
 */
const CAPTIONS = 'profegpt:captions';
export const captionsOn = () => { try { return localStorage.getItem(CAPTIONS) === '1'; } catch { return false; } };
export function setCaptions(on) {
  try { if (on) localStorage.setItem(CAPTIONS, '1'); else localStorage.removeItem(CAPTIONS); } catch { /* this visit only */ }
  placeCaptions();
}
let layer = null;
let queued = false;
function placeCaptions() {
  queued = false;
  if (!captionsOn()) { layer?.remove(); layer = null; return; }
  if (!layer) { layer = el('div', { class: 'captions', 'aria-hidden': 'true' }); document.body.append(layer); }
  const tags = [];
  for (const img of document.querySelectorAll('img[data-name]')) {
    const box = img.getBoundingClientRect();
    if (!box.width || !box.height || img.closest('[hidden], dialog:not([open])')) continue;
    if (img.closest('.translator')) continue; // the picture behind the translator is scenery: no name
    const tag = el('span', { class: 'captions__tag' }, img.dataset.name);
    tag.style.left = `${Math.round(box.left + window.scrollX)}px`;
    tag.style.top = `${Math.round(box.bottom + window.scrollY)}px`;
    tags.push(tag);
  }
  layer.replaceChildren(...tags);
}
const queueCaptions = () => { if (!queued) { queued = true; requestAnimationFrame(placeCaptions); } };
if (typeof window !== 'undefined' && typeof MutationObserver !== 'undefined') {
  new MutationObserver((records) => {
    if (records.every((record) => layer && (record.target === layer || layer.contains(record.target)))) return;
    queueCaptions();
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', queueCaptions);
  window.addEventListener('load', queueCaptions, true);
  document.addEventListener('load', queueCaptions, true);
  queueCaptions();
}

const find = (lang, name) => PHOTOS[lang]?.find((photo) => photo.name === name) || null;

/** A photograph as an <img>, both sizes offered, loaded when near. */
export function picture(lang, name, { className = '', sizes = '(max-width: 760px) 100vw, 50vw' } = {}) {
  const photo = find(lang, name);
  if (!photo) return null;
  return el('img', {
    class: className,
    src: photoUrl(lang, name, true),
    srcset: `${photoUrl(lang, name, true)} 600w, ${photoUrl(lang, name)} 1200w`,
    sizes,
    alt: photo.caption,
    'data-name': shortName(photo.caption),
    width: photo.width,
    height: photo.height,
    loading: 'lazy',
    decoding: 'async',
  });
}

/** Colour a section with the colour its pictures share (their mean), as --tint. */
export function tint(node, lang, names) {
  const colors = names.map((name) => find(lang, name)?.color).filter(Boolean);
  if (!colors.length) return node;
  const mean = [0, 1, 2].map((i) => Math.round(colors.reduce((sum, c) => sum + c[i], 0) / colors.length));
  node.style.setProperty('--tint', `rgb(${mean.join(' ')})`);
  return node;
}

/** The picture a page part asks for: 'translator', 'finder' or 'word'. */
export function placed(lang, slot, options) {
  const name = PLAN[lang]?.[slot];
  return name ? picture(lang, name, options) : null;
}

export function placedTint(node, lang, slot) {
  const name = PLAN[lang]?.[slot];
  return name ? tint(node, lang, [name]) : node;
}

/** The themed sections for a page of a language, in their own layouts. */
export function sections(lang, path) {
  const list = PLAN[lang]?.pages?.[path] || [];
  return list.map((section) => {
    const sizes = section.layout === 'strip' ? '420px' : '(max-width: 760px) 100vw, 50vw';
    const items = section.photos.map((name, i) =>
      el('div', { class: `pics__item pics__item--${i + 1}` }, picture(lang, name, { sizes })));
    const node = el('section', { class: `pics pics--${section.layout}`, 'aria-label': section.title },
      el('div', { class: 'shell' },
        el('h2', { class: 'pics__title' }, section.title),
        el('div', { class: 'pics__grid' }, ...items)));
    // Sections on the same page share one tint, from all their pictures together, so two bands side by side are one
    // colour rather than two near-misses (the dictionary's paisajes and arquitectura).
    return tint(node, lang, list.length > 1 ? list.flatMap((entry) => entry.photos) : section.photos);
  });
}

/** Pictures set into a page's own content (between conjugation tables, beside a dictionary entry). */
export function inline(lang, path, className, sizes = '(max-width: 760px) 100vw, 50vw') {
  return (PLAN[lang]?.inline?.[path] || []).map((name) => picture(lang, name, { className, sizes }));
}

/** The landmark, for the language page. */
export function landmark(lang, className) {
  return picture(lang, 'landmark', { className, sizes: '(max-width: 760px) 50vw, 25vw' });
}

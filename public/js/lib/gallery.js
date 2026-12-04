import { el } from './dom.js';
import { withBase } from './site.js';
import { PHOTOS, PLAN } from '../data/photos.js';

/**
 * The pictures: photographs of the country whose language is being studied,
 * painted in oil (scripts/paint-photos.py) and credited on the Credits page.
 * They are spread over the site rather than gathered in one place:
 *
 *   - behind half of the translator, under "find a word", beside the word of
 *     the day (PLAN[lang].translator / finder / word);
 *   - one themed section per page (PLAN[lang].pages), each with its own
 *     layout: mosaic, split, staggered, a filmstrip or a pair;
 *   - each section takes its colour from its own pictures (their average
 *     colour, mixed into the page background).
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

const find = (lang, name) => PHOTOS[lang]?.find((photo) => photo.name === name) || null;

/** A painted picture as an <img>, both sizes offered, loaded when near. */
export function picture(lang, name, { className = '', sizes = '(max-width: 760px) 100vw, 50vw' } = {}) {
  const photo = find(lang, name);
  if (!photo) return null;
  return el('img', {
    class: className,
    src: photoUrl(lang, name, true),
    srcset: `${photoUrl(lang, name, true)} 600w, ${photoUrl(lang, name)} 1200w`,
    sizes,
    alt: photo.caption,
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
    return tint(node, lang, section.photos);
  });
}

/** Pictures set into a page's own content (between conjugation tables, beside a dictionary entry). */
export function inline(lang, path, className, sizes = '(max-width: 760px) 100vw, 50vw') {
  return (PLAN[lang]?.inline?.[path] || []).map((name) => picture(lang, name, { className, sizes }));
}

/** The landmark, painted, for the language page. */
export function landmark(lang, className) {
  return picture(lang, 'landmark', { className, sizes: '(max-width: 760px) 50vw, 25vw' });
}

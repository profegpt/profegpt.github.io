import { el } from './dom.js';
import { withBase } from './site.js';
import { PHOTOS } from '../data/photos.js';

/**
 * The pictures at the foot of every page: photographs of the country whose
 * language is being studied (its landmarks, food and traditions), painted in
 * oil (see scripts/paint-photos.py). They are credited on the Credits page.
 *
 * One wide view runs the full width, the way the canal photograph closes the
 * personal site; the rest share one row at one height, each as wide as its own
 * shape needs, so pictures of every shape line up edge to edge.
 *
 * Where the pictures come from: the site's own files on GitHub Pages and the
 * local server; jsDelivr's copy of the same files everywhere else (the Apps
 * Script page and the Firebase copy serve no files of their own). Written
 * without a double slash, which Apps Script cuts served script text at.
 */
const CDN = 'https:' + '/' + '/cdn.jsdelivr.net/gh/profegpt/profegpt.github.io@main/public/assets/photos/';
const OWN_FILES = /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/;

export function photoUrl(lang, name, small = false) {
  const file = `${lang}-${name}${small ? '-600' : ''}.webp`;
  return OWN_FILES.test(window.location.hostname) ? withBase(`/assets/photos/${file}`) : CDN + file;
}

function picture(lang, photo, { wide = false } = {}) {
  const ratio = photo.width / photo.height;
  return el('figure', {
    class: `gallery__item${wide ? ' gallery__item--wide' : ''}`,
    style: wide ? {} : { flexGrow: String(ratio), flexBasis: `${Math.round(ratio * 160)}px` },
  },
  el('img', {
    src: photoUrl(lang, photo.name, !wide),
    srcset: `${photoUrl(lang, photo.name, true)} 600w, ${photoUrl(lang, photo.name)} 1200w`,
    sizes: wide ? '(max-width: 1200px) 100vw, 1100px' : '(max-width: 760px) 50vw, 360px',
    alt: photo.caption,
    width: photo.width,
    height: photo.height,
    loading: 'lazy',
    decoding: 'async',
    style: wide ? {} : { aspectRatio: `${photo.width} / ${photo.height}` },
  }),
  el('figcaption', {}, photo.caption));
}

/** The gallery for a language, or nothing if it has no pictures. */
export function gallery(lang) {
  const photos = PHOTOS[lang];
  if (!photos?.length) return null;
  // The one chosen to run full width (a wide view, never a dish), else the widest.
  const widest = photos.find((photo) => photo.wide)
    || photos.reduce((a, b) => (b.width / b.height > a.width / a.height ? b : a));
  const rest = photos.filter((photo) => photo !== widest);
  return el('section', { class: 'gallery shell', 'aria-label': widest.caption },
    picture(lang, widest, { wide: true }),
    el('div', { class: 'gallery__row' }, ...rest.map((photo) => picture(lang, photo))));
}

/** The landmark, painted, for the language page. */
export function landmark(lang, className) {
  const photo = PHOTOS[lang]?.find((p) => p.name === 'landmark');
  if (!photo) return null;
  return el('img', {
    class: className,
    src: photoUrl(lang, 'landmark', true),
    alt: '',
    width: photo.width,
    height: photo.height,
    loading: 'lazy',
    decoding: 'async',
  });
}

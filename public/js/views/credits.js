import { toggleCaptions } from '../lib/gallery.js';
import { el } from '../lib/dom.js';
import { lang, t } from '../lib/i18n.js';
import { PHOTOS } from '../data/photos.js';

/**
 * Credits: every source the site draws on, named once, on a page of its own,
 * with its licence. The rest of the site does not name its sources; this page
 * is linked from the footer of every page.
 */

const LINKS = [
  {
    head: 'credits.dictionaries',
    items: [
      { language: 'es', name: 'Diccionario de la lengua española, Real Academia Española', url: 'https://dle.rae.es' },
      { language: 'es', name: 'Wikcionario', url: 'https://es.wiktionary.org', licence: 'CC BY-SA 4.0' },
      { language: 'fr', name: 'Wiktionnaire', url: 'https://fr.wiktionary.org', licence: 'CC BY-SA 4.0' },
      { language: 'it', name: 'Wikizionario', url: 'https://it.wiktionary.org', licence: 'CC BY-SA 4.0' },
      { language: 'de', name: 'Wiktionary', url: 'https://de.wiktionary.org', licence: 'CC BY-SA 4.0' },
      { language: 'nl', name: 'WikiWoordenboek', url: 'https://nl.wiktionary.org', licence: 'CC BY-SA 4.0' },
      { language: 'pt', name: 'Wikcionário', url: 'https://pt.wiktionary.org', licence: 'CC BY-SA 4.0' },
      { language: 'en', name: 'Wiktionary', url: 'https://en.wiktionary.org', licence: 'CC BY-SA 4.0' },
    ],
  },
  {
    head: 'credits.sentences',
    items: [{ name: 'Tatoeba', url: 'https://tatoeba.org', licence: 'CC BY 2.0 FR' }],
  },
  {
    head: 'credits.words',
    items: [{ name: 'FrequencyWords (OpenSubtitles)', url: 'https://github.com/hermitdave/FrequencyWords', licence: 'CC BY-SA 4.0' }],
  },
  {
    head: 'credits.translations',
    items: [{ name: 'DeepL', url: 'https://www.deepl.com' }],
  },
  {
    head: 'credits.pronunciation',
    items: [{ name: 'ElevenLabs', url: 'https://elevenlabs.io' }],
  },
];

/** "Spanish", "espagnol", "Spanisch": the language's name in the page's own language. */
function languageName(code) {
  try {
    const name = new Intl.DisplayNames([lang()], { type: 'language' }).of(code);
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : code;
  } catch {
    return code;
  }
}

function item({ language, name, url, licence }) {
  return el('li', { class: 'credits__item' },
    language ? el('span', { class: 'credits__language' }, `${languageName(language)}: `) : null,
    el('a', { href: url, target: '_blank', rel: 'noopener' }, name),
    licence ? `, ${licence}` : null);
}

export function renderCredits(main) {
  // Two taps on the heading switch captions mode (a name on every picture) on or off.
  const heading = el('h1', { class: 'credits__heading' }, t('credits.title'));
  let last = 0;
  heading.addEventListener('pointerup', () => {
    const now = Date.now();
    if (now - last < 450) { toggleCaptions(); last = 0; } else last = now;
  });
  main.append(el('div', { class: 'page shell' },
    el('div', { class: 'page__head' },
      heading),
    ...LINKS.map((group) => el('section', { class: 'credits__group' },
      el('h2', { class: 'mood__title' }, t(group.head)),
      el('ul', { class: 'credits__list' }, ...group.items.map(item)))),
    el('section', { class: 'credits__group' },
      el('h2', { class: 'mood__title' }, t('credits.photos')),
      el('ul', { class: 'credits__list' }, ...Object.entries(PHOTOS).flatMap(([code, photos]) => photos.map((photo) =>
        el('li', { class: 'credits__item' },
          el('span', { class: 'credits__language' }, `${languageName(code)}: `),
          el('a', { href: photo.source, target: '_blank', rel: 'noopener' }, photo.caption),
          `, ${photo.author}, `,
          photo.licenceUrl ? el('a', { href: photo.licenceUrl, target: '_blank', rel: 'noopener' }, photo.licence) : photo.licence))))),
    el('p', { class: 'page__footnote' }, t('credits.noAi'))));
}

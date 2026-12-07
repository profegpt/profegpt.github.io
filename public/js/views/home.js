import { el } from '../lib/dom.js';
import { landmark } from '../lib/gallery.js';
import { t } from '../lib/i18n.js';
import { page, studyLang } from '../lib/study.js';

/**
 * The language page, at /idiomas: every language Profe teaches, each a link
 * to its front page. It is opened from "Switch language" in the header; the
 * site itself opens on Spanish. The language being studied is marked.
 */

const LANGUAGES = [
  { code: 'es', name: 'Español', english: 'Spanish' },
  { code: 'fr', name: 'Français', english: 'French' },
  { code: 'it', name: 'Italiano', english: 'Italian' },
  { code: 'de', name: 'Deutsch', english: 'German' },
  { code: 'nl', name: 'Nederlands', english: 'Dutch' },
  { code: 'pt', name: 'Português', english: 'Portuguese' },
  { code: 'ja', name: '日本語', english: 'Japanese' },
];

export function renderHome(main) {
  const current = studyLang();
  const links = LANGUAGES.map((language) => el('li', {},
    el('a', {
      class: `langbox${language.code === current ? ' is-active' : ''}`,
      href: page('/', language.code),
      'data-link': '',
      'aria-current': language.code === current ? 'true' : null,
      lang: language.code,
    },
    landmark(language.code, 'langbox__art'),
    el('span', { class: 'langbox__name' }, language.name),
    el('span', { class: 'langbox__english', lang: 'en' }, language.english))));

  main.append(el('section', { class: 'page shell home' },
    el('div', { class: 'page__head' }, el('h1', {}, t('home.choose'))),
    el('ul', { class: 'langgrid' }, ...links)));
  document.title = t('home.title');
}

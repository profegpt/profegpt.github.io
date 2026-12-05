import { remember, recall } from '../lib/memory.js';
import { count } from '../lib/usage.js';
import { working, el, icon, ICONS, clear, debounce, postJson } from '../lib/dom.js';
import { pick, t } from '../lib/i18n.js';
import { page, studyLang } from '../lib/study.js';
import {
  acceptsAnswer, initialDirection, requestBody, swapPanes,
} from '../lib/translator-state.js';
import { wordCard } from './word-of-day.js';
import { placed, placedTint } from '../lib/gallery.js';
import { confirmReport } from '../lib/report.js';

/**
 * The two sides of the translator: the language the site is about, and English.
 *
 * Built from the study language the translator was drawn with, not whatever
 * studyLang() says later, so the labels, the direction and the request all
 * name the same two languages for as long as this translator is on the page.
 */
const LANGUAGES = (study) => ({
  [study]: {
    label: t('translator.studyName'),
    placeholder: 'translator.placeholderStudy',
    out: 'translator.outStudy',
  },
  en: {
    label: t('translator.englishName'),
    placeholder: 'translator.placeholderEn',
    out: 'translator.outEn',
  },
});

const MAX_CHARS = 500;

/**
 * A language's front page: the hero, the translator, the dictionary search and
 * the way into the other pages. It sits at /es, /fr and /it; the bare / above
 * them is the home page, where the language is chosen (views/home.js).
 */
export function renderTranslatorPage(main) {
  const translator = el('section', { class: 'translator shell', id: 'traductor' });
  buildTranslator(translator);

  const finder = buildFinder();

  // The page opens on the translator; the dictionary search and the word of the day follow.
  // The word of the day beside its picture, on a band of that picture's colour.
  const word = placedTint(el('section', { class: 'wotd-row tinted' },
    el('div', { class: 'shell wotd-split' },
      wordCard(studyLang()),
      placed(studyLang(), 'word', { className: 'wotd-split__pic', sizes: '(max-width: 760px) 100vw, 40vw' }))), studyLang(), 'word');

  // Half the translator stands on a picture of the country.
  const behind = placed(studyLang(), 'translator', { className: 'translator__pic', sizes: '50vw' });
  if (behind) { translator.classList.add('has-pic'); translator.prepend(behind); placedTint(translator, studyLang(), 'translator'); }

  main.append(translator, finder, word);
}

/** Send the visitor to the dictionary page with the query already applied. */
function openDictionary(word) {
  const query = String(word || '').trim();
  if (!query) return;
  // The entry carries its place in the visit's history, like every other the site adds (see app.js).
  const at = Number.isInteger(history.state?.profe) ? history.state.profe : 0;
  history.pushState({ profe: at + 1 }, '', `${page('/diccionario')}?q=${encodeURIComponent(query)}`);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

// ---------------------------------------------------------------------------

function buildFinder() {
  const input = el('input', {
    type: 'search',
    name: 'q',
    placeholder: t('finder.label'),
    autocomplete: 'off',
    spellcheck: false,
    'aria-label': t('finder.label'),
  });

  const form = el('form', { class: 'finder__form' },
    input,
    el('button', { class: 'btn btn--primary', type: 'submit' }, t('finder.button')));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    openDictionary(input.value);
  });

  // Find a word, on a band of its panorama's colour.
  return placedTint(el('section', { class: 'finder tinted', id: 'buscador' },
    el('div', { class: 'shell' },
      el('div', { class: 'finder__grid' },
        el('h2', {}, t('finder.title')),
        el('div', {},
          form)),
      placed(studyLang(), 'finder', { className: 'finder__pic', sizes: '(max-width: 1200px) 100vw, 1100px' }))), studyLang(), 'finder');
}

function buildTranslator(root) {
  // The side this translator belongs to, fixed for its lifetime. See LANGUAGES.
  const study = studyLang();
  // `shown` is what the target pane's text is the translation of: the text and
  // the direction it was asked in. Null when the pane holds no answer to trust.
  const state = { ...initialDirection(study), pending: null, shown: null };
  const direction = () => ({ from: state.from, to: state.to });

  const input = el('textarea', { spellcheck: false, maxLength: MAX_CHARS, 'aria-label': t('translator.sourceLabel') });

  const output = el('div', {
    class: 'pane__out',
    'aria-live': 'polite',
    'data-placeholder': t('translator.outStudy'),
  });

  const sourceLang = el('span', {});
  const targetLang = el('span', {});
  const counter = el('span', {}, `0 / ${MAX_CHARS}`);
  const status = el('span', {}, t('translator.ready'));
  const engine = el('span', {}, '');

  /**
   * Read the translation aloud, in the language it is in — the side's own, or
   * English when the translation went into English.
   *
   * One clip per translation, kept until the text changes: pressing it twice
   * hears it again rather than paying for it again. ElevenLabs' free month is
   * shared by the whole site, so the server caps a sentence at 200 characters
   * and caches every one; past the cap the button is simply disabled. Without
   * a key it takes itself away, as the dictionary's speaker does.
   */
  let clip = null;
  let clipText = '';
  const listen = el('button', {
    class: 'speak speak--sm',
    type: 'button',
    title: t('translator.listen'),
    'aria-label': t('translator.listen'),
  }, icon(ICONS.speaker, { size: 16 }));

  listen.addEventListener('click', async () => {
    const text = output.textContent.trim();
    if (!text || listen.classList.contains('is-loading')) return;
    if (clip && clipText === text) { clip.currentTime = 0; clip.play().catch(() => {}); return; }

    listen.classList.add('is-loading');
    listen.classList.remove('speak--failed');
    try {
      const english = state.to === 'en' ? '&lang=en' : '';
      const response = await fetch(`/api/speak?text=${encodeURIComponent(text)}&study=${study}${english}`);
      if (!response.ok) {
        if (response.status === 503) { listen.remove(); return; }
        const failure = await response.json().catch(() => ({}));
        listen.classList.add('speak--failed');
        listen.title = failure.spent ? t('dictionary.speakSpent') : t('dictionary.speakFailed');
        return;
      }
      clip = new Audio(URL.createObjectURL(await response.blob()));
      clipText = text;
      await clip.play().catch(() => {});
    } catch {
      listen.classList.add('speak--failed');
      listen.title = t('dictionary.speakFailed');
    } finally {
      listen.classList.remove('is-loading');
    }
  });

  /** Nothing to read, or too long to spend the month on: the button waits. */
  function paintListen() {
    const text = output.textContent.trim();
    listen.disabled = !text || text.length > 200;
    listen.title = t('translator.listen');
    listen.classList.remove('speak--failed');
  }
  // However the translation changes — translated, cleared, swapped — the
  // button follows it.
  new MutationObserver(paintListen).observe(output, { childList: true, characterData: true, subtree: true });
  paintListen();

  const copy = el('button', { class: 'btn btn--sm', type: 'button', title: t('translator.copy') },
    icon(ICONS.copy, { size: 14 }), t('translator.copy'));

  copy.addEventListener('click', async () => {
    if (!output.textContent.trim()) return;
    try {
      await navigator.clipboard.writeText(output.textContent);
      copy.lastChild.textContent = t('translator.copied');
      setTimeout(() => { copy.lastChild.textContent = t('translator.copy'); }, 1400);
    } catch {
      copy.lastChild.textContent = t('translator.copyFailed');
      setTimeout(() => { copy.lastChild.textContent = t('translator.copy'); }, 1400);
    }
  });

  /**
   * "report", where "listo" sits in the other box: text, not a button to look at, that turns blue under the pointer.
   * It reports the translation on screen, so it is there only while one is; the popup shows what will be sent.
   */
  const report = el('button', { class: 'pane__report', type: 'button', hidden: true }, t('report.link'));
  report.addEventListener('click', async () => {
    const shown = state.shown;
    const translation = output.textContent.trim();
    if (!shown || !translation) return;
    const languages = LANGUAGES(study);
    const sent = await confirmReport({
      title: t('report.title'),
      rows: [
        [languages[shown.from].label, shown.text, shown.from],
        [languages[shown.to].label, translation, shown.to],
        [t('report.when'), new Date().toLocaleString(document.documentElement.lang || undefined, { dateStyle: 'long', timeStyle: 'short' })],
        [t('report.site'), window.location.hostname],
      ],
      report: { kind: 'translation', study, from: shown.from, to: shown.to, text: shown.text, translation },
    });
    if (sent) {
      report.textContent = t('report.sent');
      setTimeout(() => { report.textContent = t('report.link'); }, 2400);
    }
  });
  // The link follows the translation however it changes: translated, cleared, swapped.
  new MutationObserver(() => { report.hidden = !output.textContent.trim(); })
    .observe(output, { childList: true, characterData: true, subtree: true });

  const swap = el('button', {
    class: 'swap',
    type: 'button',
    title: t('translator.swapTitle'),
    'aria-label': t('translator.swap'),
  }, icon(ICONS.swap, { size: 18 }));

  const sourcePane = el('div', { class: 'pane pane--source' },
    el('div', { class: 'pane__bar' },
      el('span', { class: 'pane__lang' }, sourceLang),
      el('button', { class: 'btn btn--sm', type: 'button', onclick: () => { input.value = ''; sync(); } }, t('translator.clear'))),
    el('div', { class: 'pane__body' }, input),
    el('div', { class: 'pane__foot' }, counter, status));

  const notes = el('div', { class: 'idioms' });

  const targetPane = el('div', { class: 'pane' },
    el('div', { class: 'pane__bar' },
      el('span', { class: 'pane__lang' }, targetLang),
      el('span', { class: 'pane__tools' }, listen, copy)),
    el('div', { class: 'pane__body' }, output),
    notes,
    el('div', { class: 'pane__foot' }, engine, report));

  /** Idioms are worth pointing at: the pairing is the thing being taught. */
  function paintNotes(list) {
    clear(notes);
    for (const note of list || []) {
      notes.appendChild(el('div', { class: 'idioms__item' },
        el('p', { class: 'idioms__pair' },
          el('span', {}, note.source),
          el('span', { class: 'idioms__arrow' }, ' = '),
          el('b', {}, note.target)),
        el('p', { class: 'idioms__meaning' }, pick(note.meaning))));
    }
  }

  root.append(
    el('div', { class: 'translator__head' },
      el('h1', {}, t('nav.translator'))),
    el('div', { class: 'trio' }, sourcePane, swap, targetPane),
  );

  // --- behaviour -----------------------------------------------------------

  function paintLanguages() {
    const languages = LANGUAGES(study);
    const source = languages[state.from];
    const target = languages[state.to];
    sourceLang.textContent = source.label;
    targetLang.textContent = target.label;
    input.placeholder = t(source.placeholder);
    output.dataset.placeholder = t(target.out);
  }

  /** Empty the target pane, and forget what it was the translation of. */
  function clearAnswer() {
    clear(output);
    clear(notes);
    engine.textContent = '';
    state.shown = null;
  }

  /** What the panes hold, kept for the visit so that coming back to this page finds it as it was left. */
  function keep() {
    remember('translator', { from: state.from, to: state.to, input: input.value, output: output.textContent, shown: state.shown });
  }

  function sync() {
    keep();
    counter.textContent = `${input.value.length} / ${MAX_CHARS}`;
    if (!input.value.trim()) {
      // Nothing to translate, so nothing still on its way may land here either.
      scheduleTranslate.cancel();
      state.pending?.abort();
      clearAnswer();
      status.textContent = t('translator.ready');
      return;
    }
    scheduleTranslate();
  }

  async function translate(force = false) {
    const text = input.value.trim();
    if (!text) return;

    state.pending?.abort();
    const controller = new AbortController();
    state.pending = controller;

    // Both ends are sent, from the same state the labels are painted from:
    // the source is the source pane's language, never left to be detected.
    const request = requestBody(text, direction(), study);

    clear(status);
    // Translating: the word and three dots that light up in turn.
    status.append(...working(t('translator.working')));

    try {
      const data = await postJson('/api/translate', request, { signal: controller.signal });
      if (controller.signal.aborted) return;
      // An answer for other text or the other direction is not this one's.
      if (!acceptsAnswer(request, { text: input.value, direction: direction() }, data)) return;
      output.textContent = data.translation || '';
      if (data.translation) count('t');
      state.shown = data.translation ? { text, from: request.from, to: request.to } : null;
      keep();
      paintNotes(data.notes);
      // Sources are named on the Credits page only.
      engine.textContent = '';
      status.textContent = force ? t('translator.done') : t('translator.ready');
    } catch (error) {
      if (controller.signal.aborted || error.name === 'AbortError') return;
      clear(status);
      /**
       * Whatever went wrong, the old translation is cleared rather than left
       * standing under the new sentence with "translated with DeepL" beneath
       * it: it would read as the answer to it. That used to happen whenever
       * the request failed for any reason but DeepL's own (the Apps Script
       * reply lost, a busy server), and a swap after that carried the stale
       * text across into the other pane.
       */
      clearAnswer();
      if (error.data?.unavailable) {
        // DeepL could not answer, and nothing else is asked. The reason is
        // said once, plainly, where the translation would have been.
        notes.appendChild(el('p', { class: 'translator__down' },
          el('b', {}, t('translator.unavailableTitle')),
          ` ${t('translator.unavailable')}`));
        status.textContent = t('translator.ready');
        return;
      }
      status.append(el('span', { class: 'error' }, error.message));
    } finally {
      if (state.pending === controller) state.pending = null;
    }
  }

  /**
   * One pass, once typing pauses.
   *
   * The wait is longer than it looks, and deliberately. Every pause is a
   * different prefix and so a different cache miss, and DeepL bills by the
   * character against a monthly allowance the whole class shares — so a beat
   * more patience here is a lesson's worth of headroom there.
   */
  const scheduleTranslate = debounce(() => translate(), 900);

  // The arrows turn half a turn on every swap, one way and then back, so flipping back is animated too.
  let turns = 0;
  swap.addEventListener('click', () => {
    turns += 1;
    swap.style.setProperty('--turn', `${(turns % 2) * 180}deg`);
    scheduleTranslate.cancel();
    state.pending?.abort();

    // The translation becomes the new source text, but only when it is the
    // translation of what the source pane holds; otherwise the languages turn
    // round and the source text is translated afresh. See swapPanes.
    const next = swapPanes({
      direction: direction(),
      input: input.value,
      output: output.textContent,
      shown: state.shown,
    });
    state.from = next.direction.from;
    state.to = next.direction.to;
    state.shown = next.shown;
    input.value = next.input;
    output.textContent = next.output;
    if (!next.shown) { clear(notes); engine.textContent = ''; }

    paintLanguages();
    counter.textContent = `${input.value.length} / ${MAX_CHARS}`;

    swap.classList.toggle('is-turning');
    input.focus({ preventScroll: true });

    keep();
    if (input.value.trim()) translate();
    else { clearAnswer(); status.textContent = t('translator.ready'); }
  });

  input.addEventListener('input', sync);
  input.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      scheduleTranslate.cancel();
      translate(true);
    }
  });

  // Back on this page: the panes as they were left, translation included, with nothing fetched again. A sentence
  // left untranslated (typed, then away before the pause) is translated as usual.
  const kept = recall('translator');
  if (kept && typeof kept.input === 'string' && kept.from && kept.to && LANGUAGES(study)[kept.from] && LANGUAGES(study)[kept.to]) {
    state.from = kept.from;
    state.to = kept.to;
    input.value = kept.input.slice(0, MAX_CHARS);
    if (kept.shown && kept.shown.text === input.value.trim() && kept.output) {
      output.textContent = kept.output;
      state.shown = kept.shown;
      paintLanguages();
      counter.textContent = `${input.value.length} / ${MAX_CHARS}`;
      status.textContent = t('translator.ready');
      return;
    }
  }
  paintLanguages();
  sync();
}

import { remember, recall } from '../lib/memory.js';
import { count } from '../lib/usage.js';
import { working, el, icon, ICONS, clear, getJson } from '../lib/dom.js';
import { lang, t } from '../lib/i18n.js';
import { studyLang } from '../lib/study.js';

/**
 * Grammatical labels, in the study language and in English.
 *
 * Every dictionary is normalised to the same category keys on the server, so
 * only the wording differs between the sides of the site.
 */
const LABELS = {
  es: {
    categories: {
      noun: ['sustantivo', 'noun'],
      verb: ['verbo', 'verb'],
      adjective: ['adjetivo', 'adjective'],
      adverb: ['adverbio', 'adverb'],
      pronoun: ['pronombre', 'pronoun'],
      preposition: ['preposición', 'preposition'],
      conjunction: ['conjunción', 'conjunction'],
      interjection: ['interjección', 'interjection'],
      article: ['artículo', 'article'],
      determiner: ['determinante', 'determiner'],
      numeral: ['numeral', 'numeral'],
      contraction: ['contracción', 'contraction'],
      expression: ['expresión', 'expression'],
      'proper noun': ['nombre propio', 'proper noun'],
    },
    genders: {
      masculine: ['masculino', 'masculine'],
      feminine: ['femenino', 'feminine'],
      masculine_and_feminine: ['masculino y femenino', 'masculine and feminine'],
      ambiguous: ['ambiguo', 'ambiguous'],
      common: ['común', 'common'],
      neuter: ['neutro', 'neuter'],
    },
    verbKinds: {
      transitive: ['transitivo', 'transitive'],
      intransitive: ['intransitivo', 'intransitive'],
      pronominal: ['pronominal', 'pronominal'],
      impersonal: ['impersonal', 'impersonal'],
      copulative: ['copulativo', 'copulative'],
      auxiliary: ['auxiliar', 'auxiliary'],
    },
  },
  fr: {
    categories: {
      noun: ['nom', 'noun'],
      verb: ['verbe', 'verb'],
      adjective: ['adjectif', 'adjective'],
      adverb: ['adverbe', 'adverb'],
      pronoun: ['pronom', 'pronoun'],
      preposition: ['préposition', 'preposition'],
      conjunction: ['conjonction', 'conjunction'],
      interjection: ['interjection', 'interjection'],
      article: ['article', 'article'],
      determiner: ['déterminant', 'determiner'],
      numeral: ['numéral', 'numeral'],
      contraction: ['contraction', 'contraction'],
      expression: ['locution', 'phrase'],
      'proper noun': ['nom propre', 'proper noun'],
    },
    genders: {
      masculine: ['masculin', 'masculine'],
      feminine: ['féminin', 'feminine'],
      masculine_and_feminine: ['masculin et féminin', 'masculine and feminine'],
      ambiguous: ['ambigu', 'ambiguous'],
      common: ['commun', 'common'],
      neuter: ['neutre', 'neuter'],
    },
    verbKinds: {
      transitive: ['transitif', 'transitive'],
      intransitive: ['intransitif', 'intransitive'],
      'indirect transitive': ['transitif indirect', 'indirect transitive'],
      pronominal: ['pronominal', 'pronominal'],
      impersonal: ['impersonnel', 'impersonal'],
      copulative: ['copulatif', 'copulative'],
      auxiliary: ['auxiliaire', 'auxiliary'],
    },
  },
  it: {
    categories: {
      noun: ['sostantivo', 'noun'],
      verb: ['verbo', 'verb'],
      adjective: ['aggettivo', 'adjective'],
      adverb: ['avverbio', 'adverb'],
      pronoun: ['pronome', 'pronoun'],
      preposition: ['preposizione', 'preposition'],
      conjunction: ['congiunzione', 'conjunction'],
      interjection: ['interiezione', 'interjection'],
      article: ['articolo', 'article'],
      determiner: ['determinante', 'determiner'],
      numeral: ['numerale', 'numeral'],
      contraction: ['contrazione', 'contraction'],
      expression: ['locuzione', 'phrase'],
      'proper noun': ['nome proprio', 'proper noun'],
    },
    genders: {
      masculine: ['maschile', 'masculine'],
      feminine: ['femminile', 'feminine'],
      masculine_and_feminine: ['maschile e femminile', 'masculine and feminine'],
      ambiguous: ['ambiguo', 'ambiguous'],
      common: ['comune', 'common'],
      neuter: ['neutro', 'neuter'],
    },
    verbKinds: {
      transitive: ['transitivo', 'transitive'],
      intransitive: ['intransitivo', 'intransitive'],
      pronominal: ['pronominale', 'pronominal'],
      reflexive: ['riflessivo', 'reflexive'],
      impersonal: ['impersonale', 'impersonal'],
      copulative: ['copulativo', 'copulative'],
      auxiliary: ['ausiliare', 'auxiliary'],
    },
  },
  de: {
    categories: {
      noun: ['Substantiv', 'noun'],
      verb: ['Verb', 'verb'],
      adjective: ['Adjektiv', 'adjective'],
      adverb: ['Adverb', 'adverb'],
      pronoun: ['Pronomen', 'pronoun'],
      preposition: ['Präposition', 'preposition'],
      conjunction: ['Konjunktion', 'conjunction'],
      interjection: ['Interjektion', 'interjection'],
      article: ['Artikel', 'article'],
      determiner: ['Artikelwort', 'determiner'],
      numeral: ['Zahlwort', 'numeral'],
      contraction: ['Kontraktion', 'contraction'],
      expression: ['Wendung', 'phrase'],
      'proper noun': ['Eigenname', 'proper noun'],
      particle: ['Partikel', 'particle'],
    },
    genders: {
      masculine: ['maskulin', 'masculine'],
      feminine: ['feminin', 'feminine'],
      masculine_and_feminine: ['maskulin und feminin', 'masculine and feminine'],
      masculine_and_neuter: ['m. und n.', 'masc. & neut.'],
      feminine_and_neuter: ['f. und n.', 'fem. & neut.'],
      ambiguous: ['m., f. und n.', 'all genders'],
      common: ['utrum', 'common'],
      neuter: ['neutral', 'neuter'],
    },
    verbKinds: {
      transitive: ['transitiv', 'transitive'],
      intransitive: ['intransitiv', 'intransitive'],
      pronominal: ['reflexiv', 'reflexive'],
      reflexive: ['reflexiv', 'reflexive'],
      impersonal: ['unpersönlich', 'impersonal'],
      copulative: ['Kopula', 'copulative'],
      auxiliary: ['Hilfsverb', 'auxiliary'],
    },
  },
  nl: {
    categories: {
      noun: ['zelfstandig naamwoord', 'noun'],
      verb: ['werkwoord', 'verb'],
      adjective: ['bijvoeglijk naamwoord', 'adjective'],
      adverb: ['bijwoord', 'adverb'],
      pronoun: ['voornaamwoord', 'pronoun'],
      preposition: ['voorzetsel', 'preposition'],
      conjunction: ['voegwoord', 'conjunction'],
      interjection: ['tussenwerpsel', 'interjection'],
      article: ['lidwoord', 'article'],
      determiner: ['determinator', 'determiner'],
      numeral: ['telwoord', 'numeral'],
      contraction: ['samentrekking', 'contraction'],
      expression: ['uitdrukking', 'phrase'],
      'proper noun': ['eigennaam', 'proper noun'],
    },
    genders: {
      masculine: ['mannelijk', 'masculine'],
      feminine: ['vrouwelijk', 'feminine'],
      masculine_and_feminine: ['mannelijk en vrouwelijk', 'masculine and feminine'],
      ambiguous: ['de of het', 'de or het'],
      // A de-word whose gender the dictionary does not split further.
      common: ['de-woord', 'common'],
      neuter: ['onzijdig', 'neuter'],
    },
    verbKinds: {
      transitive: ['overgankelijk', 'transitive'],
      intransitive: ['onovergankelijk', 'intransitive'],
      pronominal: ['wederkerend', 'reflexive'],
      reflexive: ['wederkerend', 'reflexive'],
      impersonal: ['onpersoonlijk', 'impersonal'],
      copulative: ['koppelwerkwoord', 'copulative'],
      auxiliary: ['hulpwerkwoord', 'auxiliary'],
    },
  },
  pt: {
    categories: {
      noun: ['substantivo', 'noun'],
      verb: ['verbo', 'verb'],
      adjective: ['adjetivo', 'adjective'],
      adverb: ['advérbio', 'adverb'],
      pronoun: ['pronome', 'pronoun'],
      preposition: ['preposição', 'preposition'],
      conjunction: ['conjunção', 'conjunction'],
      interjection: ['interjeição', 'interjection'],
      article: ['artigo', 'article'],
      determiner: ['determinante', 'determiner'],
      numeral: ['numeral', 'numeral'],
      contraction: ['contração', 'contraction'],
      expression: ['locução', 'phrase'],
      'proper noun': ['nome próprio', 'proper noun'],
    },
    genders: {
      masculine: ['masculino', 'masculine'],
      feminine: ['feminino', 'feminine'],
      masculine_and_feminine: ['masculino e feminino', 'masculine and feminine'],
      ambiguous: ['ambíguo', 'ambiguous'],
      common: ['comum', 'common'],
      neuter: ['neutro', 'neuter'],
    },
    verbKinds: {
      transitive: ['transitivo', 'transitive'],
      intransitive: ['intransitivo', 'intransitive'],
      'indirect transitive': ['transitivo indireto', 'indirect transitive'],
      pronominal: ['pronominal', 'pronominal'],
      reflexive: ['reflexivo', 'reflexive'],
      impersonal: ['impessoal', 'impersonal'],
      copulative: ['predicativo', 'copulative'],
      auxiliary: ['auxiliar', 'auxiliary'],
    },
  },
  // Japanese nouns have no gender and its verbs no transitivity labels on the wiki, so only the parts of speech; the
  // particles, prenominals (この, その) and counters are kinds of word the European sides do not have.
  ja: {
    categories: {
      noun: ['名詞', 'noun'],
      verb: ['動詞', 'verb'],
      adjective: ['形容詞', 'adjective'],
      adverb: ['副詞', 'adverb'],
      pronoun: ['代名詞', 'pronoun'],
      conjunction: ['接続詞', 'conjunction'],
      interjection: ['感動詞', 'interjection'],
      particle: ['助詞', 'particle'],
      prenominal: ['連体詞', 'prenominal'],
      numeral: ['数詞', 'numeral'],
      counter: ['助数詞', 'counter'],
      auxiliary: ['助動詞', 'auxiliary verb'],
      expression: ['成句', 'phrase'],
      'proper noun': ['固有名詞', 'proper noun'],
    },
    genders: {},
    verbKinds: {},
  },
};

/** Grammatical labels follow the interface; the headword never does. */
const label = (kind, key) => {
  const table = LABELS[studyLang()]?.[kind] ?? LABELS.es[kind];
  return table[key] ? table[key][lang() === 'en' ? 1 : 0] : key;
};

// Entries already fetched this visit, by language, interface language and word.
const LOOKED_UP = new Map();

export function renderDictionary(main) {
  const state = { request: 0 };

  const input = el('input', {
    type: 'search',
    placeholder: t('dictionary.search'),
    autocomplete: 'off',
    spellcheck: false,
    'aria-label': t('finder.label'),
  });

  const results = el('div', {});

  // the search bar, and its button beside it (not inside it)
  const form = el('form', { class: 'search search--button' },
    el('div', { class: 'search__field' },
      icon(ICONS.search, { size: 16 }),
      input),
    el('button', { class: 'btn btn--primary', type: 'submit' }, t('dictionary.button')));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    search(input.value, { typed: true });
  });

  main.append(el('div', { class: 'page shell' },
    el('div', { class: 'page__head' },
      el('h1', {}, t('nav.dictionary'))),
    form,
    el('div', { class: 'dict__results' }, results),
  ));

  // typed: the word was typed into the box, not opened from a link or a button (a synonym, a suggestion)
  async function search(rawWord, { typed = false } = {}) {
    const word = String(rawWord || '').trim();
    if (!word) return;
    // the box shows only what was typed: a word opened from a link or a button empties it, as the conjugator's options do
    input.value = typed ? word : '';

    const url = new URL(window.location.href);
    url.searchParams.set('q', word);
    history.replaceState(history.state, '', url.pathname + url.search);

    remember('word', { word, typed });

    const ticket = (state.request += 1);
    // A word already looked up this visit is shown at once, with no second trip to the server.
    const cacheKey = `${studyLang()}|${lang()}|${word}`;
    if (LOOKED_UP.has(cacheKey)) {
      clear(results);
      results.appendChild(renderEntry(LOOKED_UP.get(cacheKey), search));
      return;
    }
    clear(results);
    results.appendChild(el('div', { class: 'empty' }, el('p', {}, ...working(t('dictionary.looking')))));

    try {
      const data = await getJson(`/api/dictionary?word=${encodeURIComponent(word)}&lang=${lang()}&study=${studyLang()}`);
      LOOKED_UP.set(cacheKey, data);
      if (ticket !== state.request) return;
      clear(results);
      results.appendChild(renderEntry(data, search));
      count('d');
    } catch (error) {
      if (ticket !== state.request) return;
      clear(results);
      results.appendChild(renderMiss(word, error, search));
    }
  }


  // The word asked for in the address, or else the last one looked up in this language this visit; the box gets it only
  // when it was typed.
  const raw = recall('word');
  const kept = typeof raw === 'string' ? { word: raw, typed: true } : raw && typeof raw.word === 'string' ? raw : null;
  const fromAddress = new URLSearchParams(window.location.search).get('q');
  const initial = fromAddress || kept?.word;
  const typedBefore = !!(kept && kept.typed && kept.word === initial);
  if (initial) search(initial, { typed: typedBefore });
  else input.focus({ preventScroll: true });

  return null;
}

// ---------------------------------------------------------------------------

function renderMiss(word, error, search) {
  const suggestions = error.data?.suggestions || [];
  return el('div', { class: 'empty' },
    el('h3', {}, t('dictionary.noResults')),
    el('p', {}, error.message || {
      fr: 'Ce mot ne figure pas dans le dictionnaire.',
      it: 'Questa parola non compare nel dizionario.',
      de: 'Dieses Wort steht nicht im Wörterbuch.',
      nl: 'Dit woord staat niet in het woordenboek.',
      pt: 'Esta palavra não consta do dicionário.',
      ja: 'この言葉は辞書に載っていません。',
    }[studyLang()] || 'Esta palabra no aparece en el Diccionario de la lengua española.'),
    suggestions.length
      ? el('div', { class: 'wordlist wordlist--centred' },
        el('span', {}, t('dictionary.didYouMean')),
        ...suggestions.slice(0, 8).map((suggestion) =>
          el('button', { class: 'textlink', type: 'button', onclick: () => search(suggestion) }, suggestion)))
      : null);
}

/**
 * The button that says the headword out loud.
 *
 * One <audio> per entry, reused: a reader who presses it twice wants to hear
 * the word again, not two overlapping copies of it. The clip is cached by the
 * browser and by the server, so pressing it again costs nothing at all.
 *
 * If pronunciation is not configured the button removes itself rather than
 * standing there failing — the site works without a key, as everything else
 * here does.
 */
function speakButton(word) {
  const button = el('button', {
    class: 'speak',
    type: 'button',
    title: t('dictionary.speak'),
    'aria-label': `${t('dictionary.speak')}: ${word}`,
  }, icon(ICONS.speaker, { size: 16 }));

  let audio = null;
  let loading = false;

  button.addEventListener('click', async () => {
    if (loading) return;

    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }

    loading = true;
    button.classList.add('is-loading');
    try {
      const url = `/api/speak?word=${encodeURIComponent(word)}&study=${studyLang()}`;
      const response = await fetch(url);

      if (!response.ok) {
        // Not configured at all: the button is noise, so it goes.
        if (response.status === 503) { button.remove(); return; }
        const failure = await response.json().catch(() => ({}));
        button.classList.add('speak--failed');
        button.title = failure.spent ? t('dictionary.speakSpent') : t('dictionary.speakFailed');
        return;
      }

      audio = new Audio(URL.createObjectURL(await response.blob()));
      await audio.play().catch(() => {});
    } catch {
      button.classList.add('speak--failed');
      button.title = t('dictionary.speakFailed');
    } finally {
      loading = false;
      button.classList.remove('is-loading');
    }
  });

  return button;
}

function renderEntry(data, search) {
  const wrap = el('article', { class: 'entry' });

  // A Japanese word with the other way it is written beside it: its reading under kanji, its kanji under kana.
  wrap.appendChild(el('div', { class: 'entry__head' },
    el('h2', { lang: studyLang() }, data.word),
    data.alt ? el('span', { class: 'entry__alt', lang: studyLang() }, data.alt) : null,
    speakButton(data.word)));

  // Say when the word looked up was not quite the word typed. Only ever the
  // same word with its accents put back — see server/accents.js — but the
  // reader should still be told, since the accent is part of the spelling.


  // A short English gloss, where the dictionary gives only its own language.
  if (data.gloss?.senses?.length) {
    wrap.appendChild(el('p', { class: 'entry__gloss' }, data.gloss.senses.join('; ')));
  }

  // Sentences from a corpus belong to the word, not to one sense: they contain
  // it, they do not promise to illustrate a particular meaning.
  if (data.usage?.sentences?.length) {
    wrap.appendChild(el('section', { class: 'usage' },
      el('h3', { class: 'mood__title' }, t('dictionary.inUse')),
      ...data.usage.sentences.map((sentence) => el('div', { class: 'usage__item' },
        el('p', {}, sentence.text),
        sentence.en ? el('p', {}, sentence.en) : null))));
  }

  let senseIndex = 0;

  data.entries.forEach((entry, entryIndex) => {
    if (entry.origin) {
      wrap.appendChild(el('p', { class: 'entry__origin' },
        data.entries.length > 1 ? `${entryIndex + 1}. ${entry.origin}` : entry.origin));
    }

    for (const sense of entry.senses) {
      senseIndex += 1;
      const example = data.examples?.[sense.number];
      // numbered down the whole entry (the data restarts at 1 for each source entry, which read 1, 1, 1)
      wrap.appendChild(renderSense(sense, example, data.exampleSource, search, senseIndex));
    }

    if (entry.locutions.length) {
      wrap.appendChild(el('section', { class: 'locutions' },
        el('h3', { class: 'mood__title' }, t('dictionary.locutions')),
        ...entry.locutions.map((locution) => el('div', { class: 'locution' },
          el('b', {}, locution.expression),
          ...locution.senses.map((sense) => el('p', {}, sense.description))))));
    }
  });

  return wrap;
}

function renderSense(sense, example, exampleSource, search, shown = sense.number) {
  // what kind of word it is, as one plain line, spelled out (no chips)
  const facts = [
    sense.category ? label('categories', sense.category) : null,
    sense.gender ? label('genders', sense.gender) : null,
    ...String(sense.verbCategory || '').split(',').map((item) => item.trim()).filter(Boolean).map((kind) => label('verbKinds', kind)),
    sense.usage || null,
  ].filter(Boolean).join(studyLang() === 'ja' && lang() !== 'en' ? '、' : ', ');

  // Every dictionary defines in its own language. In English the translation
  // leads and the original stays underneath, because the original wording is
  // the authoritative text.
  const englishDef = example?.def;
  const body = el('div', {},
    facts ? el('p', { class: 'facts' }, facts) : null,
    el('p', { class: 'sense__def' }, englishDef || sense.description || '-'),
    englishDef ? el('p', { class: 'sense__original' }, sense.description) : null,
    ...sense.usageNotes.map((note) => el('p', { class: 'sense__note' }, note)),
  );

  if (sense.synonyms.length) body.appendChild(wordList(t('dictionary.synonyms'), sense.synonyms, search));
  if (sense.antonyms.length) body.appendChild(wordList(t('dictionary.antonyms'), sense.antonyms, search));

  if (example?.text) {
    body.appendChild(el('div', { class: 'sense__example' },
      el('p', {}, example.text),
      example.en ? el('p', {}, example.en) : null,
      exampleSource === 'template'
        ? el('p', { class: 'sense__note', style: { marginTop: '8px' } }, t('dictionary.templateNote'))
        : null));
  }

  return el('div', { class: 'sense' },
    el('div', { class: 'sense__num' }, String(shown ?? '')),
    body);
}

function wordList(label, words, search) {
  return el('div', { class: 'wordlist' },
    el('span', {}, label),
    // each word a plain link that looks it up; a word keeps its own case (German nouns)
    ...words.slice(0, 12).map((word) =>
      el('button', { class: 'textlink', type: 'button', onclick: () => search(word) }, word)));
}

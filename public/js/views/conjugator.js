import { count } from '../lib/usage.js';
import { inline } from '../lib/gallery.js';
import { el, icon, ICONS, clear, debounce, fold, getJson } from '../lib/dom.js';
import * as spanish from '../lib/conjugator.js';
import * as french from '../lib/conjugator-fr.js';
import * as italian from '../lib/conjugator-it.js';
import * as german from '../lib/conjugator-de.js';
import * as dutch from '../lib/conjugator-nl.js';
import * as portuguese from '../lib/conjugator-pt.js';
import * as spanishVerbs from '../data/verbs.js';
import * as frenchVerbs from '../data/verbs-fr.js';
import * as italianVerbs from '../data/verbs-it.js';
import * as germanVerbs from '../data/verbs-de.js';
import * as dutchVerbs from '../data/verbs-nl.js';
import * as portugueseVerbs from '../data/verbs-pt.js';
import { lang, t } from '../lib/i18n.js';
import { studyLang } from '../lib/study.js';

/**
 * Everything the page needs to render a paradigm, per language.
 *
 * The engines produce the same *shape* — moods holding tenses holding
 * persons — but not the same names, so the tense lists, the mood keys and the
 * non-finite forms are all data here rather than literals in the rendering
 * code. That is the whole difference between the sides of this page.
 *
 * Three things only some languages have, each optional here: German and Dutch
 * name their verb classes (weak, strong) where the Romance sides name an
 * ending, so their engines export CLASS_LABELS; German writes its tense names
 * with a capital wherever they stand (`capitalised`); and Portuguese has a
 * conjugated infinitive, which is a mood of its own (`extraMoods`).
 *
 * Exported for the tests, which check that every tense named here exists in the
 * table the engine actually builds — a typo would otherwise show as a silently
 * missing row rather than as an error.
 */
export const ENGINES = {
  es: {
    ...spanish,
    ...spanishVerbs,
    moods: { indicative: 'indicativo', subjunctive: 'subjuntivo', imperative: 'imperativo', forms: 'formas' },
    imperativeKinds: [['afirmativo', 'Afirmativo', 'do it'], ['negativo', 'Negativo', "don't do it"]],
    imperativePersons: [['tu', 'tú'], ['usted', 'usted'], ['nosotros', 'nosotros'], ['vosotros', 'vosotros'], ['ustedes', 'ustedes']],
    indicativeSimple: [
      ['presente', 'Presente', 'present'],
      ['preterito', 'Pretérito perfecto simple', 'preterite'],
      ['imperfecto', 'Pretérito imperfecto', 'imperfect'],
      ['futuro', 'Futuro simple', 'future'],
      ['condicional', 'Condicional simple', 'conditional'],
    ],
    indicativeCompound: [
      ['preteritoPerfecto', 'Pretérito perfecto compuesto', 'present perfect'],
      ['pluscuamperfecto', 'Pretérito pluscuamperfecto', 'past perfect'],
      ['preteritoAnterior', 'Pretérito anterior', 'past anterior'],
      ['futuroPerfecto', 'Futuro compuesto', 'future perfect'],
      ['condicionalPerfecto', 'Condicional compuesto', 'conditional perfect'],
    ],
    subjunctiveSimple: [
      ['presente', 'Presente', 'present'],
      ['imperfectoRa', 'Pretérito imperfecto', 'imperfect, -ra'],
      ['imperfectoSe', 'Pretérito imperfecto', 'imperfect, -se'],
      ['futuro', 'Futuro simple', 'future, rare'],
    ],
    subjunctiveCompound: [
      ['perfecto', 'Pretérito perfecto compuesto', 'present perfect'],
      ['pluscuamperfectoRa', 'Pretérito pluscuamperfecto', 'past perfect, -ra'],
      ['pluscuamperfectoSe', 'Pretérito pluscuamperfecto', 'past perfect, -se'],
      ['futuroPerfecto', 'Futuro compuesto', 'future perfect, rare'],
    ],
    nonFinite: [
      ['conjugator.gerund', 'gerundio'],
      ['conjugator.participle', 'participio'],
      ['conjugator.compoundInf', 'infinitivoCompuesto'],
      ['conjugator.compoundGer', 'gerundioCompuesto'],
    ],
    stemChangeLabels: {
      'e:ie': 'e → ie',
      'o:ue': 'o → ue',
      'e:i': 'e → i',
      'u:ue': 'u → ue',
      'i:ie': 'i → ie',
      'o:hue': 'o → hue',
      'i:í': 'i → í',
      'u:ú': 'u → ú',
      uir: 'inserta y',
    },
    // The RAE publishes its own tables; the local ones are merged under them.
    authoritative: true,
  },

  fr: {
    ...french,
    ...frenchVerbs,
    moods: { indicative: 'indicatif', subjunctive: 'subjonctif', imperative: 'imperatif', forms: 'formes' },
    imperativeKinds: [['affirmatif', 'Affirmatif', 'do it'], ['negatif', 'Négatif', "don't do it"]],
    imperativePersons: [['tu', 'tu'], ['nous', 'nous'], ['vous', 'vous']],
    indicativeSimple: [
      ['present', 'Présent', 'present'],
      ['imparfait', 'Imparfait', 'imperfect'],
      ['passeSimple', 'Passé simple', 'past historic, literary'],
      ['futur', 'Futur simple', 'future'],
      ['conditionnel', 'Conditionnel présent', 'conditional'],
    ],
    indicativeCompound: [
      ['passeCompose', 'Passé composé', 'present perfect'],
      ['plusQueParfait', 'Plus-que-parfait', 'past perfect'],
      ['passeAnterieur', 'Passé antérieur', 'past anterior, literary'],
      ['futurAnterieur', 'Futur antérieur', 'future perfect'],
      ['conditionnelPasse', 'Conditionnel passé', 'conditional perfect'],
    ],
    subjunctiveSimple: [
      ['present', 'Présent', 'present'],
      ['imparfait', 'Imparfait', 'imperfect, literary'],
    ],
    subjunctiveCompound: [
      ['passe', 'Passé', 'present perfect'],
      ['plusQueParfait', 'Plus-que-parfait', 'past perfect, literary'],
    ],
    nonFinite: [
      ['conjugator.gerund', 'participePresent'],
      ['conjugator.participle', 'participePasse'],
      ['conjugator.compoundInf', 'infinitifPasse'],
      ['conjugator.compoundGer', 'participeCompose'],
    ],
    stemChangeLabels: {
      'e→è': 'e → è',
      'é→è': 'é → è',
      'y→i': 'y → i',
      double: 'consonne doublée',
    },
    // There is no French authority with an API to merge in — see
    // server/dictionary-fr.js — so the local engine is the table.
    authoritative: false,
  },

  it: {
    ...italian,
    ...italianVerbs,
    // The conditional is filed under the indicative, as French files its
    // conditionnel, so the page's two tables per mood still hold every tense.
    moods: { indicative: 'indicativo', subjunctive: 'congiuntivo', imperative: 'imperativo', forms: 'forme' },
    imperativeKinds: [['affermativo', 'Affermativo', 'do it'], ['negativo', 'Negativo', "don't do it"]],
    imperativePersons: [['tu', 'tu'], ['lei', 'Lei'], ['noi', 'noi'], ['voi', 'voi']],
    indicativeSimple: [
      ['presente', 'Presente', 'present'],
      ['imperfetto', 'Imperfetto', 'imperfect'],
      ['passatoRemoto', 'Passato remoto', 'past historic, literary'],
      ['futuro', 'Futuro semplice', 'future'],
      ['condizionale', 'Condizionale presente', 'conditional'],
    ],
    indicativeCompound: [
      ['passatoProssimo', 'Passato prossimo', 'present perfect'],
      ['trapassatoProssimo', 'Trapassato prossimo', 'past perfect'],
      ['trapassatoRemoto', 'Trapassato remoto', 'past anterior, literary'],
      ['futuroAnteriore', 'Futuro anteriore', 'future perfect'],
      ['condizionalePassato', 'Condizionale passato', 'conditional perfect'],
    ],
    subjunctiveSimple: [
      ['presente', 'Presente', 'present'],
      ['imperfetto', 'Imperfetto', 'imperfect'],
    ],
    subjunctiveCompound: [
      ['passato', 'Passato', 'present perfect'],
      ['trapassato', 'Trapassato', 'past perfect'],
    ],
    nonFinite: [
      ['conjugator.gerund', 'gerundio'],
      ['conjugator.participle', 'participioPassato'],
      ['conjugator.compoundInf', 'infinitoPassato'],
      ['conjugator.compoundGer', 'gerundioPassato'],
    ],
    // The only stem change Italian has is the -isc- infix; spelling changes
    // (c → ch, gi → g) come from the engine already worded for display.
    stemChangeLabels: { isc: '-isc-' },
    // As for French, there is no authority with an API, so the engine is the table.
    authoritative: false,
  },

  de: {
    ...german,
    ...germanVerbs,
    moods: { indicative: 'indikativ', subjunctive: 'konjunktiv', imperative: 'imperativ', forms: 'formen' },
    imperativeKinds: [['affirmativ', 'Bejaht', 'do it'], ['negativ', 'Verneint', "don't do it"]],
    imperativePersons: [['du', 'du'], ['wir', 'wir'], ['ihr', 'ihr'], ['sie', 'Sie']],
    // The future is built with werden, but it is filed with the simple tenses
    // the way a German grammar lists it: Präsens, Präteritum, Futur I.
    indicativeSimple: [
      ['praesens', 'Präsens', 'present'],
      ['praeteritum', 'Präteritum', 'simple past'],
      ['futur1', 'Futur I', 'future'],
    ],
    indicativeCompound: [
      ['perfekt', 'Perfekt', 'present perfect'],
      ['plusquamperfekt', 'Plusquamperfekt', 'past perfect'],
      ['futur2', 'Futur II', 'future perfect'],
    ],
    subjunctiveSimple: [
      ['konjunktiv1', 'Konjunktiv I', 'subjunctive I, reported speech'],
      ['konjunktiv2', 'Konjunktiv II', 'subjunctive II, unreal'],
      ['wuerde', 'Konjunktiv II mit würde', 'conditional with würde'],
    ],
    subjunctiveCompound: [
      ['konjunktiv1Perfekt', 'Konjunktiv I Perfekt', 'subjunctive I, past'],
      ['konjunktiv2Plusquamperfekt', 'Konjunktiv II Plusquamperfekt', 'subjunctive II, past'],
    ],
    nonFinite: [
      ['conjugator.gerund', 'partizip1'],
      ['conjugator.participle', 'partizip2'],
      ['conjugator.compoundInf', 'infinitivPerfekt'],
      ['conjugator.compoundGer', 'zuInfinitiv'],
    ],
    stemChangeLabels: german.STEM_CHANGE_LABELS,
    // German nouns keep their capital, so a tense name does too when it is the
    // smaller of the two names in a row.
    capitalised: true,
    authoritative: false,
  },

  nl: {
    ...dutch,
    ...dutchVerbs,
    moods: { indicative: 'indicatief', subjunctive: 'conjunctief', imperative: 'imperatief', forms: 'vormen' },
    imperativeKinds: [['bevestigend', 'Bevestigend', 'do it'], ['ontkennend', 'Ontkennend', "don't do it"]],
    imperativePersons: [['jij', 'jij / jullie'], ['u', 'u']],
    // The engine's keys are the abbreviations Dutch schools use: o.t.t., o.v.t.,
    // v.t.t. and so on.
    indicativeSimple: [
      ['ott', 'Tegenwoordige tijd', 'present'],
      ['ovt', 'Verleden tijd', 'simple past'],
      ['ottt', 'Toekomende tijd', 'future'],
      ['ovtt', 'Verleden toekomende tijd', 'conditional'],
    ],
    indicativeCompound: [
      ['vtt', 'Voltooid tegenwoordige tijd', 'present perfect'],
      ['vvt', 'Voltooid verleden tijd', 'past perfect'],
      ['vttt', 'Voltooid toekomende tijd', 'future perfect'],
      ['vvtt', 'Voltooid verleden toekomende tijd', 'conditional perfect'],
    ],
    // Dutch keeps its subjunctive only in set phrases (leve de koning, het zij
    // zo), so there is one row and no compound table at all.
    subjunctiveSimple: [
      ['ott', 'Tegenwoordige tijd', 'present, only in set phrases'],
    ],
    subjunctiveCompound: [],
    nonFinite: [
      ['conjugator.gerund', 'tegenwoordigDeelwoord'],
      ['conjugator.participle', 'voltooidDeelwoord'],
      ['conjugator.compoundInf', 'voltooideInfinitief'],
      ['conjugator.compoundGer', 'teInfinitief'],
    ],
    stemChangeLabels: dutch.STEM_CHANGE_LABELS,
    authoritative: false,
  },

  pt: {
    ...portuguese,
    ...portugueseVerbs,
    moods: { indicative: 'indicativo', subjunctive: 'conjuntivo', imperative: 'imperativo', forms: 'formas' },
    imperativeKinds: [['afirmativo', 'Afirmativo', 'do it'], ['negativo', 'Negativo', "don't do it"]],
    imperativePersons: [['tu', 'tu'], ['voce', 'você'], ['nos', 'nós'], ['vos', 'vós'], ['voces', 'vocês']],
    indicativeSimple: [
      ['presente', 'Presente', 'present'],
      ['preteritoPerfeito', 'Pretérito perfeito', 'preterite'],
      ['preteritoImperfeito', 'Pretérito imperfeito', 'imperfect'],
      ['maisQuePerfeito', 'Pretérito mais-que-perfeito', 'pluperfect, literary'],
      ['futuro', 'Futuro', 'future'],
      ['condicional', 'Condicional', 'conditional'],
    ],
    // "Tenho falado" is not the English present perfect: it is something done
    // again and again lately, and the hint says so rather than mislead.
    indicativeCompound: [
      ['perfeitoComposto', 'Pretérito perfeito composto', 'have been doing lately'],
      ['maisQuePerfeitoComposto', 'Mais-que-perfeito composto', 'past perfect'],
      ['futuroComposto', 'Futuro composto', 'future perfect'],
      ['condicionalComposto', 'Condicional composto', 'conditional perfect'],
    ],
    subjunctiveSimple: [
      ['presente', 'Presente', 'present'],
      ['imperfeito', 'Pretérito imperfeito', 'imperfect'],
      ['futuro', 'Futuro', 'future'],
    ],
    subjunctiveCompound: [
      ['perfeito', 'Pretérito perfeito', 'present perfect'],
      ['maisQuePerfeito', 'Pretérito mais-que-perfeito', 'past perfect'],
      ['futuroComposto', 'Futuro composto', 'future perfect'],
    ],
    // The infinitive that takes endings (para falarmos): no other side has
    // one, so it is a mood of its own after the subjunctive.
    extraMoods: [
      { key: 'infinitivo', title: 'conjugator.personalInfinitive', rows: [['pessoal', 'Infinitivo pessoal', 'personal infinitive']] },
    ],
    nonFinite: [
      ['conjugator.gerund', 'gerundio'],
      ['conjugator.participle', 'participio'],
      ['conjugator.compoundInf', 'infinitivoComposto'],
      ['conjugator.compoundGer', 'gerundioComposto'],
    ],
    stemChangeLabels: portuguese.STEM_CHANGE_LABELS,
    // No Portuguese authority publishes an API either, so the engine is the table.
    authoritative: false,
  },
};

const engine = () => ENGINES[studyLang()];

/**
 * A verb class, as the label of its tab or the chip on a verb's card. German
 * and Dutch classes have names of their own; everywhere else the class is an
 * ending and the sentence around it comes from the string table.
 */
function className(code, role) {
  const named = engine().CLASS_LABELS?.[code]?.[role];
  if (named) return named[lang()] ?? named.en;
  return t(role === 'tab' ? 'conjugator.tab' : 'conjugator.verbClass', { ending: code });
}

export function renderConjugator(main) {
  const {
    conjugate, irregularCells, PERSONS, PERSON_LABELS, COMMON_VERBS, MODEL_VERBS,
  } = engine();

  const glosses = new Map(COMMON_VERBS);
  const [firstMode] = Object.keys(MODEL_VERBS);
  const state = { mode: firstMode, verb: MODEL_VERBS[firstMode].verb, highlight: true, request: 0 };
  const firstValue = MODEL_VERBS[firstMode].verb;

  const results = el('div', {});
  const searchInput = el('input', {
    type: 'search',
    placeholder: t('conjugator.search'),
    autocomplete: 'off',
    spellcheck: false,
    'aria-label': t('conjugator.searchLabel'),
  });
  const suggestions = el('div', { class: 'suggest', role: 'listbox' });

  const tabs = el('div', { class: 'tabs', role: 'tablist' });
  const tabButtons = Object.entries(MODEL_VERBS).map(([mode, model]) => {
    const value = model.verb;
    const button = el('button', {
      type: 'button',
      role: 'tab',
      onclick: () => { searchInput.value = ''; clear(suggestions); show(value, mode); },
    }, className(mode, 'tab'));
    tabs.appendChild(button);
    return [mode, button];
  });


  main.append(el('div', { class: 'page shell' },
    el('div', { class: 'page__head' },
      el('h1', {}, t('nav.conjugation'))),
    el('div', { class: 'toolbar' },
      tabs,
      el('div', { class: 'search' },
        el('div', { class: 'search__field' }, icon(ICONS.search, { size: 15 }), searchInput),
        suggestions)),
    results,
  ));

  // --- search --------------------------------------------------------------

  let activeSuggestion = -1;

  function renderSuggestions(query) {
    clear(suggestions);
    activeSuggestion = -1;
    const needle = fold(query.trim());
    if (needle.length < 1) return;

    const matches = COMMON_VERBS
      .map(([verb, gloss]) => ({ verb, gloss, score: rank(verb, gloss, needle) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.verb.localeCompare(b.verb))
      .slice(0, 8);

    for (const { verb, gloss } of matches) {
      suggestions.appendChild(el('button', {
        type: 'button',
        role: 'option',
        onclick: () => { searchInput.value = verb; clear(suggestions); count('c'); show(verb); },
      }, el('span', {}, verb), el('em', {}, gloss)));
    }
  }

  function rank(verb, gloss, needle) {
    const folded = fold(verb);
    if (folded === needle) return 100;
    if (folded.startsWith(needle)) return 60 - folded.length * 0.1;
    if (folded.includes(needle)) return 30;
    if (fold(gloss).includes(needle)) return 12;
    return 0;
  }

  const onType = debounce(() => renderSuggestions(searchInput.value), 110);
  searchInput.addEventListener('input', onType);

  searchInput.addEventListener('keydown', (event) => {
    const options = [...suggestions.querySelectorAll('button')];
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!options.length) return;
      event.preventDefault();
      activeSuggestion = (activeSuggestion + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
      options.forEach((option, index) => option.classList.toggle('is-active', index === activeSuggestion));
      options[activeSuggestion].scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      onType.cancel();
      if (activeSuggestion >= 0 && options[activeSuggestion]) options[activeSuggestion].click();
      else if (searchInput.value.trim()) { clear(suggestions); count('c'); show(searchInput.value.trim()); }
    } else if (event.key === 'Escape') {
      clear(suggestions);
    }
  });

  const onDocumentClick = (event) => {
    if (!event.target.closest('.search')) clear(suggestions);
  };
  document.addEventListener('click', onDocumentClick);

  // --- rendering -----------------------------------------------------------

  async function show(rawVerb, mode = null) {
    const result = conjugate(rawVerb);
    if (!result.ok) {
      clear(results);
      results.appendChild(el('div', { class: 'empty' },
        el('h3', {}, t('conjugator.notAVerb')),
        el('p', {}, result.error)));
      return;
    }

    state.verb = result.verb;
    state.mode = mode ?? result.class;
    for (const [tabMode, button] of tabButtons) {
      button.classList.toggle('is-active', tabMode === state.mode && MODEL_VERBS[tabMode].verb === result.verb);
    }

    // Keep the URL on the verb being shown, so the page can be linked to,
    // refreshed and shared — which is what the chat's "full table" link needs.
    const url = new URL(window.location.href);
    url.searchParams.set('v', result.verb);
    history.replaceState({}, '', url.pathname + url.search);

    // Drawn once. Where the RAE has its own table (Spanish), wait a moment for it, so the definition and the
    // voseo form are there from the start instead of appearing a second later; if it is slow, the local table
    // is drawn and nothing changes after.
    const ticket = (state.request += 1);
    if (!engine().authoritative) { paint(result); return; }
    clear(results);
    results.appendChild(el('div', { class: 'empty' }, el('span', { class: 'spinner' })));
    let rae = null;
    try {
      rae = await Promise.race([
        getJson(`/api/verbs/conjugations?verb=${encodeURIComponent(result.verb)}`),
        new Promise((resolve) => { setTimeout(() => resolve(null), 2500); }),
      ]);
    } catch {
      /* offline, rate-limited, or not in the DLE: the local table stands. */
    }
    if (ticket !== state.request) return;
    paint(rae?.table ? {
      ...result,
      table: merge(result.table, rae.table, PERSONS),
      source: 'rae',
      definition: rae.definition,
      voseo: rae.table.indicativo.presente?.voseo,
    } : result);
  }

  function paint(result) {
    clear(results);
    results.append(
      verbCard(result, glosses),
      tables(result, state.highlight, { irregularCells, PERSONS, PERSON_LABELS }),
    );
  }

  const requested = new URLSearchParams(window.location.search).get('v');
  if (requested) {
    searchInput.value = requested;
    count('c');
    show(requested);
  } else {
    show(firstValue, firstMode);
  }

  return () => {
    document.removeEventListener('click', onDocumentClick);
  };
}

// ---------------------------------------------------------------------------

/**
 * RAE forms win cell by cell. RAE gives no nosotros imperative and no negative
 * imperative, so both are rebuilt from the merged present subjunctive.
 *
 * Spanish only: the French side has no authority to merge, because no French
 * française publishes no API.
 */
function merge(local, rae, PERSONS) {
  const out = structuredClone(local);

  for (const mood of ['indicativo', 'subjuntivo']) {
    for (const [tense, forms] of Object.entries(rae[mood] ?? {})) {
      if (!out[mood][tense]) continue;
      for (const person of PERSONS) {
        if (forms[person]) out[mood][tense][person] = forms[person];
      }
    }
  }

  for (const [person, form] of Object.entries(rae.imperativo?.afirmativo ?? {})) {
    if (form && person in out.imperativo.afirmativo) out.imperativo.afirmativo[person] = form;
  }

  for (const [name, form] of Object.entries(rae.formas ?? {})) {
    if (form && name in out.formas) out.formas[name] = form;
  }

  const subjunctive = out.subjuntivo.presente;
  if (out.imperativo.afirmativo.nosotros) out.imperativo.afirmativo.nosotros = subjunctive.nosotros;
  out.imperativo.negativo = {
    tu: `no ${subjunctive.tu}`,
    usted: `no ${subjunctive.el}`,
    nosotros: `no ${subjunctive.nosotros}`,
    vosotros: `no ${subjunctive.vosotros}`,
    ustedes: `no ${subjunctive.ellos}`,
  };

  return out;
}

function verbCard(result, glosses) {
  const { moods, nonFinite, stemChangeLabels } = engine();
  const gloss = glosses.get(result.verb);
  const tags = [];

  tags.push(el('span', { class: 'chip' }, className(result.class, 'chip')));
  if (result.flags.irregular) tags.push(el('span', { class: 'chip chip--warn' }, t('conjugator.irregular')));
  if (result.flags.stemChange) {
    tags.push(el('span', { class: 'chip chip--es' },
      t('conjugator.stemChange', { change: stemChangeLabels[result.flags.stemChange] ?? result.flags.stemChange })));
  }
  if (result.flags.ortho) tags.push(el('span', { class: 'chip' }, t('conjugator.spelling', { change: result.flags.ortho })));
  if (result.flags.derivedFrom) tags.push(el('span', { class: 'chip' }, t('conjugator.likeVerb', { verb: result.flags.derivedFrom })));
  // A German or Dutch prefix that comes off and goes to the end of the clause.
  if (result.flags.separable) tags.push(el('span', { class: 'chip' }, t('conjugator.separable', { prefix: result.flags.separable })));
  if (result.pronominal) tags.push(el('span', { class: 'chip' }, t('conjugator.pronominal')));
  if (result.voseo) tags.push(el('span', { class: 'chip' }, t('conjugator.voseo', { form: result.voseo.tu })));
  // Which auxiliary a French or Italian verb takes is half of learning its compound
  // tenses, so it earns a chip of its own.
  if (result.auxiliary) tags.push(el('span', { class: 'chip chip--es' }, t('conjugator.auxiliary', { aux: result.auxiliary })));

  const forms = result.table[moods.forms];
  return el('div', { class: 'verbcard' },
    el('div', {},
      el('h2', {}, result.input),
      el('p', { class: 'verbcard__gloss' }, result.definition || (gloss ? `“${gloss}”` : t('conjugator.fullTable'))),
      el('div', { class: 'verbcard__tags' }, tags)),
    el('div', { class: 'verbcard__forms' },
      ...nonFinite.map(([label, key]) => formRow(t(label), forms[key] || '-'))));
}

function formRow(label, value) {
  return el('div', {}, el('span', {}, label), el('span', {}, value));
}

function tables(result, highlight, { irregularCells, PERSONS, PERSON_LABELS }) {
  const {
    moods, indicativeSimple, indicativeCompound, subjunctiveSimple, subjunctiveCompound, extraMoods = [],
  } = engine();

  const marks = irregularCells(result.verb, result.table);
  const wrap = el('div', { class: `conj-tables${highlight ? ' mark-irregular' : ''}` });
  const columns = { PERSONS, PERSON_LABELS };

  // Pictures of the country sit between the moods (PLAN.inline in public/js/data/photos.js).
  const pictures = inline(studyLang(), '/conjugacion', 'inline-pic', '(max-width: 1200px) 100vw, 1100px');
  wrap.append(
    mood(t('conjugator.indicative'), [
      tenseTable(result.table[moods.indicative], indicativeSimple, moods.indicative, marks, t('conjugator.simple'), columns),
      tenseTable(result.table[moods.indicative], indicativeCompound, moods.indicative, marks, t('conjugator.compound'), columns),
    ]),
    pictures[0] || '',
    mood(t('conjugator.subjunctive'), [
      tenseTable(result.table[moods.subjunctive], subjunctiveSimple, moods.subjunctive, marks, t('conjugator.simple'), columns),
      tenseTable(result.table[moods.subjunctive], subjunctiveCompound, moods.subjunctive, marks, t('conjugator.compound'), columns),
    ]),
    pictures[1] || '',
    ...extraMoods.map((extra) => mood(t(extra.title), [
      tenseTable(result.table[extra.key], extra.rows, extra.key, marks, t('conjugator.simple'), columns),
    ])),
    mood(t('conjugator.imperative'), [imperativeTable(result.table[moods.imperative], marks)]),
  );
  return wrap;
}

/** A mood and its tables. A table with no rows is left out, and so is a mood left with none. */
function mood(title, children) {
  const tablesShown = children.filter(Boolean);
  if (!tablesShown.length) return '';
  return el('section', { class: 'mood' }, el('h2', { class: 'mood__title' }, title), ...tablesShown);
}

const upperFirst = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);

/**
 * In English the English name leads and the original becomes the hint.
 * Case belongs to the role, not to the string: swapping the pair used to carry
 * the capitalisation with it, so English mode showed "present" above "Presente".
 */
function tenseNames(label, hint) {
  const [main, sub] = lang() === 'en' ? [hint, label] : [label, hint];
  // German is the exception to the second rule: Präteritum is a noun, and a
  // German noun is never written small.
  const keep = engine().capitalised && sub === label;
  return [upperFirst(main), keep ? sub : lowerFirst(sub)];
}

function tenseTable(tenses, rows, moodKey, marks, caption, { PERSONS, PERSON_LABELS }) {
  // Dutch has no compound subjunctive, and a heading over nothing is worse than no table.
  if (!rows.some(([key]) => tenses?.[key])) return null;
  const head = el('tr', {}, el('th', { scope: 'col' }, caption));
  for (const person of PERSONS) {
    head.appendChild(el('th', { scope: 'col' }, PERSON_LABELS[person]));
  }

  const body = el('tbody', {});
  for (const [key, label, hint] of rows) {
    const forms = tenses?.[key];
    if (!forms) continue;
    const [main, sub] = tenseNames(label, hint);
    const tr = el('tr', {}, el('th', { scope: 'row' }, main, el('small', {}, sub)));
    for (const person of PERSONS) {
      const value = forms[person];
      tr.appendChild(el('td', {
        class: [value ? '' : 'is-empty', marks.has(`${moodKey}.${key}.${person}`) ? 'is-irregular' : ''].filter(Boolean).join(' '),
        'data-label': PERSON_LABELS[person],
      }, value || '-'));
    }
    body.appendChild(tr);
  }

  return el('div', { class: 'conjwrap', style: { marginBottom: '14px' } },
    el('table', { class: 'conj' }, el('thead', {}, head), body));
}

function imperativeTable(imperative, marks) {
  const { moods, imperativeKinds, imperativePersons } = engine();

  const head = el('tr', {}, el('th', { scope: 'col' }, t('conjugator.imperative')));
  for (const [, label] of imperativePersons) head.appendChild(el('th', { scope: 'col' }, label));
  const labels = Object.fromEntries(imperativePersons);

  const body = el('tbody', {});
  for (const [kind, label, hint] of imperativeKinds) {
    const [main, sub] = tenseNames(label, hint);
    const tr = el('tr', {}, el('th', { scope: 'row' }, main, el('small', {}, sub)));
    for (const [person] of imperativePersons) {
      const value = imperative[kind]?.[person];
      tr.appendChild(el('td', {
        class: [value ? '' : 'is-empty', marks.has(`${moods.imperative}.${kind}.${person}`) ? 'is-irregular' : ''].filter(Boolean).join(' '),
        'data-label': labels[person],
      }, value || '-'));
    }
    body.appendChild(tr);
  }

  return el('div', { class: 'conjwrap' },
    el('table', { class: 'conj' }, el('thead', {}, head), body));
}

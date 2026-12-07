/**
 * The grounded tutor behind the chat page.
 *
 * It answers from data the site already holds — the conjugation engine, the
 * dictionary, the translator — plus a set of hand-written grammar
 * explanations. Nothing is generated, so nothing it says about the language can
 * be invented; the cost is that its scope is finite, and it says so when a
 * question falls outside.
 *
 * The routing here is language-neutral. Everything specific to a language —
 * which engine to call, which words signal an intent, what the tutor says in
 * its own voice — comes from a pack: lib/tutor-es.js, lib/tutor-fr.js,
 * lib/tutor-it.js, lib/tutor-de.js, lib/tutor-nl.js, lib/tutor-pt.js or lib/tutor-ja.js. The sides therefore share one set of decisions rather than drifting apart,
 * which matters because the interesting behaviour is all in the routing.
 *
 * Every answer is a list of blocks the chat view knows how to render:
 *   { type: 'md',    text }
 *   { type: 'table', head: [...], rows: [[...]] }
 *   { type: 'links', label, items: [{ label, href }] }
 */

import { WORDS } from '../data/words.js';
import { PACK as ES } from './tutor-es.js';
import { PACK as FR } from './tutor-fr.js';
import { PACK as IT } from './tutor-it.js';
import { PACK as DE } from './tutor-de.js';
import { PACK as NL } from './tutor-nl.js';
import { PACK as PT } from './tutor-pt.js';
import { PACK as JA } from './tutor-ja.js';
import { page, studyLang } from './study.js';
import { fold, getJson, postJson } from './dom.js';

const PACKS = {
  es: ES, fr: FR, it: IT, de: DE, nl: NL, pt: PT, ja: JA,
};

/** The pack for the language the site is currently about. */
function activePack(override = null) {
  return PACKS[override] ?? PACKS[studyLang()] ?? ES;
}

/**
 * The profe's interjections. Used where she would have used them — cheering a
 * find, tutting at a miss — and rationed, because a catchphrase on every single
 * message stops being a catchphrase.
 */

// The interjections are retired (the owner found them theatrical): answers open on the answer.
function exclaim() {
  return '';
}

/** The first known verb named anywhere in the question. */
function verbNamedIn(pack, words) {
  for (const word of words) {
    if (pack.KNOWN_VERBS.has(word)) return word;
  }
  return null;
}

// ---------------------------------------------------------------------------
// language of the question
// ---------------------------------------------------------------------------

/**
 * Crude but adequate: count marker words. A bare word like "ayuda" or
 * "durmiendo" carries no signal at all, so the caller can pass the language the
 * conversation has been using rather than flip-flopping between the two.
 */
export function detectLanguage(text, fallback = null, pack = null) {
  const active = activePack(pack);
  const lower = String(text).toLowerCase();
  const english = (lower.match(active.MARKERS.english) || []).length;
  const study = (lower.match(active.MARKERS.study) || []).length;
  if (english > study) return 'en';
  if (study > english) return active.code;
  if (active.MARKERS.diacritics.test(lower)) return active.code;
  return fallback || 'en';
}

// ---------------------------------------------------------------------------
// reverse index: conjugated form -> where it comes from
// ---------------------------------------------------------------------------

const indexes = new Map();

/** Built once per language, lazily: every verb in the list × its single-word forms. */
function getFormIndex(pack = null) {
  const active = activePack(pack);
  if (indexes.has(active.code)) return indexes.get(active.code);

  const index = new Map();
  const { shape } = active;

  const add = (form, entry) => {
    if (!form || form.includes(' ')) return; // compound tenses are not looked up
    const key = fold(form);
    if (!index.has(key)) index.set(key, []);
    const bucket = index.get(key);
    if (!bucket.some((item) => item.verb === entry.verb && item.label === entry.label)) bucket.push(entry);
  };

  for (const [verb] of active.GLOSSES) {
    const result = active.conjugate(verb);
    if (!result.ok) continue;

    for (const key of active.INDEX_TENSES) {
      const [mood, tense] = key.split('.');
      const forms = result.table[mood]?.[tense];
      if (!forms) continue;
      const label = active.TENSE_LABELS[key];
      for (const person of active.PERSONS) add(forms[person], { verb, person, label, mood, tense });
    }

    const imperative = result.table[shape.imperative]?.[shape.affirmative] ?? {};
    for (const [person, form] of Object.entries(imperative)) {
      add(form, { verb, person, label: active.FORM_LABELS.imperative, mood: shape.imperative });
    }

    const nonFinite = result.table[shape.nonFinite] ?? {};
    add(nonFinite[shape.gerund], { verb, label: active.FORM_LABELS.gerund, mood: shape.nonFinite });
    add(nonFinite[shape.participle], { verb, label: active.FORM_LABELS.participle, mood: shape.nonFinite });
  }

  indexes.set(active.code, index);
  return index;
}

// ---------------------------------------------------------------------------
// English gloss -> verb
// ---------------------------------------------------------------------------

const glossIndexes = new Map();

/**
 * The search index read backwards: "to say" -> decir.
 *
 * Every verb in the index is stored with its English gloss, so the same data
 * that powers the conjugator's search answers a vocabulary question — offline,
 * exactly, and without spending a translation. A gloss holding several senses
 * ("to take, to grab") is indexed under each of them, and under the bare verb
 * as well, since a reader is as likely to type "say" as "to say".
 */
function glossIndex(pack) {
  if (glossIndexes.has(pack.code)) return glossIndexes.get(pack.code);

  const index = new Map();
  const add = (key, verb) => {
    const clean = fold(key).replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean && !index.has(clean)) index.set(clean, verb);
  };

  for (const [verb, gloss] of pack.GLOSSES) {
    for (const sense of String(gloss).split(/[,;]/)) {
      const phrase = sense.trim();
      if (!phrase) continue;
      add(phrase, verb);
      add(phrase.replace(/^to\s+/i, ''), verb);
    }
  }

  glossIndexes.set(pack.code, index);
  return index;
}

/** The verb an English phrase names, if the index knows one. */
function verbForGloss(pack, phrase) {
  const key = fold(phrase).replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!key) return null;
  const index = glossIndex(pack);
  return index.get(key) ?? index.get(`to ${key}`) ?? null;
}

// ---------------------------------------------------------------------------
// answer builders
// ---------------------------------------------------------------------------

function conjugationAnswer(pack, verb, language, { tense = null, person = null } = {}) {
  const result = pack.conjugate(verb);
  if (!result.ok) return null;

  const gloss = pack.GLOSSES.get(result.verb);
  const blocks = [];

  if (tense && person) {
    const [mood, key] = tense.split('.');
    const form = result.table[mood]?.[key]?.[person];
    if (form) {
      const label = pack.TENSE_LABELS[tense][language];
      blocks.push({
        type: 'md',
        text: `**${form}**: ${pack.PERSON_LABELS[person]}, ${label} ${pack.labels.of[language]} *${result.verb}*.`,
      });
      return withVerbLink(pack, blocks, result.verb, language);
    }
  }

  const tenses = tense ? [tense] : pack.DEFAULT_TENSES;
  const lead = pack.isHairy(result) ? exclaim(pack, 'wow') : '';

  blocks.push({ type: 'md', text: pack.verbHeadline(result, gloss, lead, language) });

  for (const key of tenses) {
    const [mood, name] = key.split('.');
    const forms = result.table[mood]?.[name];
    if (!forms) continue;
    blocks.push({
      type: 'table',
      caption: pack.TENSE_LABELS[key][language],
      head: [pack.labels.person[language], pack.labels.form[language]],
      rows: pack.PERSONS.map((p) => [pack.PERSON_LABELS[p], forms[p] || '-']),
    });
  }

  if (!tense) blocks.push({ type: 'md', text: pack.labels.otherTenses[language] });

  return withVerbLink(pack, blocks, result.verb, language);
}

function withVerbLink(pack, blocks, verb, language) {
  blocks.push({
    type: 'links',
    label: pack.labels.fullTable[language],
    items: [{ label: verb, href: `${page('/conjugacion', pack.code)}?v=${encodeURIComponent(verb)}` }],
  });
  return blocks;
}

/**
 * A dictionary entry, a few senses at a time.
 *
 * `from` is how many senses were already shown, so "give other definitions"
 * carries on where the last answer stopped instead of repeating it. The blocks
 * carry a `context` naming the word, which the chat hands back on the next
 * question.
 */
async function dictionaryAnswer(pack, word, language, { from = 0, count = 3 } = {}) {
  const data = await getJson(`/api/dictionary?word=${encodeURIComponent(word)}&study=${pack.code}`);
  const all = data.entries.flatMap((entry) => entry.senses);
  const senses = all.slice(from, from + count);
  const fullEntry = {
    type: 'links',
    label: pack.labels.fullEntry[language],
    items: [{ label: data.word, href: `${page('/diccionario', pack.code)}?q=${encodeURIComponent(data.word)}` }],
  };

  if (!senses.length) {
    if (!from) return null;
    const blocks = [{ type: 'md', text: (NO_MORE_SENSES[language] ?? NO_MORE_SENSES.en)(data.word, all.length) }, fullEntry];
    blocks.context = { kind: 'dictionary', word: data.word, shown: all.length };
    return blocks;
  }

  const blocks = [{
    type: 'md',
    text: from
      ? (MORE_SENSES_HEAD[language] ?? MORE_SENSES_HEAD.en)(data.word, from + 1, from + senses.length, all.length)
      : `${exclaim(pack, 'good')}**${data.word}**${data.entries[0]?.origin ? ` (*${data.entries[0].origin}*)` : ''}`,
  }];

  const lines = senses.map((sense, index) => {
    const tags = [sense.category, sense.gender, sense.verbCategory].filter(Boolean).join(', ');
    return `${from + index + 1}. ${tags ? `*(${tags})* ` : ''}${sense.description}`;
  });
  blocks.push({ type: 'md', text: lines.join('\n') });

  const example = data.examples?.[senses[0].number];
  const source = example?.text ?? example?.es;
  if (source) {
    blocks.push({ type: 'md', text: `> ${source}${example.en ? `\n> \n> ${example.en}` : ''}` });
  }

  const synonyms = (senses[0].synonyms ?? []).slice(0, 6);
  if (synonyms.length) {
    blocks.push({ type: 'md', text: `${pack.labels.synonyms[language]}${synonyms.join(', ')}` });
  }

  const shown = from + senses.length;
  if (shown < all.length) {
    blocks.push({ type: 'suggestions', items: [(MORE_SENSES_ASK[language] ?? MORE_SENSES_ASK.en)] });
  }

  blocks.push(fullEntry);
  blocks.context = { kind: 'dictionary', word: data.word, shown };
  return blocks;
}

const MORE_SENSES_HEAD = {
  en: (word, a, b, n) => `More senses of **${word}** (${a}–${b} of ${n}):`,
  es: (word, a, b, n) => `Más acepciones de **${word}** (${a}–${b} de ${n}):`,
  fr: (word, a, b, n) => `D’autres sens de **${word}** (${a}–${b} sur ${n}) :`,
  it: (word, a, b, n) => `Altri significati di **${word}** (${a}–${b} di ${n}):`,
  de: (word, a, b, n) => `Weitere Bedeutungen von **${word}** (${a}–${b} von ${n}):`,
  nl: (word, a, b, n) => `Andere betekenissen van **${word}** (${a}–${b} van ${n}):`,
  pt: (word, a, b, n) => `Outros sentidos de **${word}** (${a}–${b} de ${n}):`,
  ja: (word, a, b, n) => `**${word}**のほかの意味（${n}個のうち${a}から${b}）:`,
};

const NO_MORE_SENSES = {
  en: (word, n) => `That's every sense the dictionary gives for **${word}**: ${n} in all.`,
  es: (word, n) => `Esas son todas las acepciones que da el diccionario para **${word}**: ${n} en total.`,
  fr: (word, n) => `Ce sont tous les sens que donne le dictionnaire pour **${word}** : ${n} au total.`,
  it: (word, n) => `Sono tutti i significati che il dizionario dà per **${word}**: ${n} in tutto.`,
  de: (word, n) => `Das sind alle Bedeutungen, die das Wörterbuch für **${word}** nennt: insgesamt ${n}.`,
  nl: (word, n) => `Dat zijn alle betekenissen die het woordenboek voor **${word}** geeft: ${n} in totaal.`,
  pt: (word, n) => `São todos os sentidos que o dicionário dá para **${word}**: ${n} ao todo.`,
  ja: (word, n) => `辞書にある**${word}**の意味は、これで全部です（全部で${n}個）。`,
};

const MORE_SENSES_ASK = {
  en: 'give other definitions',
  es: 'dame otras acepciones',
  fr: 'donne d’autres définitions',
  it: 'dammi altri significati',
  de: 'gib mir weitere Bedeutungen',
  nl: 'geef andere betekenissen',
  pt: 'dá-me outros significados',
  ja: 'ほかの意味を教えて',
};

/** "give other definitions" with no word on the table yet. */
const WHICH_WORD = {
  en: 'Which word? Ask me *what does … mean* first, and then for its other definitions.',
  es: '¿De qué palabra? Pregúntame primero *qué significa …* y luego por sus otras acepciones.',
  fr: 'Quel mot ? Demande-moi d’abord *que veut dire …*, puis ses autres sens.',
  it: 'Quale parola? Chiedimi prima *cosa significa …*, e poi gli altri significati.',
  de: 'Welches Wort? Frag mich zuerst *was bedeutet …* und dann nach den weiteren Bedeutungen.',
  nl: 'Welk woord? Vraag me eerst *wat betekent …* en daarna naar de andere betekenissen.',
  pt: 'Que palavra? Pergunta-me primeiro *o que significa …* e depois pelos outros sentidos.',
  ja: 'どの言葉ですか。まず**〜ってどういう意味**と聞いてから、ほかの意味を聞いてください。',
};

/**
 * A follow-up asking for more of the last dictionary entry. Both halves are
 * needed — "other" alone is too common a word — unless the question is
 * nothing but "more".
 */
const MORE_WORD = /\b(other|others|more|another|else|rest|next|otra|otras|otro|otros|mas|autre|autres|plus|suite|altre|altri|altro|ancora|weitere|weiteren|andere|anderen|mehr|noch|meer|nog|overige|outro|outra|outros|outras|mais|resto)\b/;
const SENSE_WORD = /\b(definitions?|meanings?|senses?|definicion|definiciones|acepcion|acepciones|significados?|sens|definizion[ei]|significat[oi]|bedeutung|bedeutungen|definitionen|betekenis|betekenissen|definities?|sentidos?|definicao|definicoes|acecao|acecoes)\b/;
const BARE_MORE = /^(?:(?:give|show|tell)(?: me)? )?(?:more|other ones|others|the rest|mas|otra|otras|plus|encore|suite|altro|altri|ancora|mehr|noch mehr|weiter|weitere|meer|nog meer|verder|mais|outros|outras|o resto)$/;
/** The same in Japanese, which has no word boundaries to put around it: ほかの意味, 別の意味を教えて, もっと. */
const JA_MORE = /(?:他|ほか|別)の(?:意味|定義)|^もっと(?:教えて)?$/;

// ---------------------------------------------------------------------------
// a tense named on its own
// ---------------------------------------------------------------------------

/**
 * "tell me about the present tense" names a tense but no verb, and no grammar
 * note covers every tense. The conjugator does, so the answer is the tense
 * itself on the language's model regular verbs — data, not prose, and so
 * every tense in every language is covered without anything being written.
 */
const TENSE_WORD = /\b(tense|tenses|tiempo|tiempos|temps|tempo|tempi|tempos|zeit|zeitform|zeitformen|tempus|tijd|tijden)\b/;

const TENSE_LEAD = {
  en: 'Here it is on three regular model verbs. For any other verb, ask me to conjugate it.',
  es: 'Así queda en tres verbos regulares modelo. Para cualquier otro verbo, pídeme que lo conjugue.',
  fr: 'Le voici sur trois verbes réguliers modèles. Pour tout autre verbe, demande-moi de le conjuguer.',
  it: 'Eccolo su tre verbi regolari modello. Per qualsiasi altro verbo, chiedimi di coniugarlo.',
  de: 'Hier ist sie an drei Musterverben. Für jedes andere Verb bitte mich einfach, es zu konjugieren.',
  nl: 'Hier staat hij bij drie modelwerkwoorden. Vraag me voor elk ander werkwoord om het te vervoegen.',
  pt: 'Aqui está em três verbos regulares modelo. Para qualquer outro verbo, pede-me que o conjugue.',
};

function tenseAnswer(pack, tense, language) {
  const [mood, name] = tense.split('.');
  const tables = (pack.MODEL_VERBS ?? [])
    .map((verb) => pack.conjugate(verb))
    .filter((result) => result.ok && result.table[mood]?.[name]);
  const label = pack.TENSE_LABELS[tense]?.[language];
  if (!tables.length || !label) return null;

  return [
    { type: 'md', text: `### ${label[0].toUpperCase()}${label.slice(1)}\n\n${TENSE_LEAD[language] ?? TENSE_LEAD.en}` },
    {
      type: 'table',
      head: [pack.labels.person[language], ...tables.map((result) => result.verb)],
      rows: pack.PERSONS.map((p) => [pack.PERSON_LABELS[p], ...tables.map((result) => result.table[mood][name][p] || '-')]),
    },
    {
      type: 'links',
      label: pack.labels.fullTable[language],
      items: tables.map((result) => ({ label: result.verb, href: `${page('/conjugacion', pack.code)}?v=${encodeURIComponent(result.verb)}` })),
    },
  ];
}

/**
 * What the tutor says when DeepL cannot translate. Said in the tutor's own
 * voice and counted as an answer, on purpose: a translation question it could
 * not serve would otherwise be passed on to the language model, which is
 * exactly the guessing the translator refuses to do.
 */
const TRANSLATOR_DOWN = {
  es: 'El traductor no está disponible en este momento, así que prefiero no adivinar. Inténtalo de nuevo dentro de un rato.',
  fr: 'Le traducteur n’est pas disponible pour le moment, alors je préfère ne pas deviner. Réessaie dans un moment.',
  it: 'Il traduttore non è disponibile in questo momento, quindi preferisco non tirare a indovinare. Riprova tra poco.',
  de: 'Der Übersetzer ist im Moment nicht verfügbar, deshalb rate ich lieber nicht. Versuch es gleich noch einmal.',
  nl: 'De vertaler is op dit moment niet beschikbaar, dus ik gok liever niet. Probeer het straks nog eens.',
  pt: 'O tradutor não está disponível neste momento, por isso prefiro não adivinhar. Tenta outra vez daqui a pouco.',
  ja: '翻訳は今は利用できないので、当て推量はやめておきます。少ししてから、もう一度お試しください。',
  en: 'The translator is unavailable right now, so I’d rather not guess. Try again in a little while.',
};

async function translationAnswer(pack, text, from, language) {
  let data;
  try {
    data = await postJson('/api/translate', { text, from, study: pack.code });
  } catch (error) {
    if (error.data?.unavailable) return [{ type: 'md', text: TRANSLATOR_DOWN[language] ?? TRANSLATOR_DOWN.en }];
    throw error;
  }
  if (!data.translation) return null;

  const blocks = [
    { type: 'md', text: `**${data.translation}**` },
    {
      type: 'md',
      text: `_${text}_`,
    },
  ];
  // The array is what every caller wants; the translation rides along for the
  // one that asks for a definition of the word it just produced.
  blocks.translation = data.translation;
  return blocks;
}

/**
 * The part of "how do you say X in Spanish and give a definition" that is X.
 *
 * The intent pattern only allowed the language at the very end, so the lazy
 * capture swallowed the rest of the question and translated *that*: asking for
 * tomato returned «tomate» en español y su definición, the whole sentence
 * rendered into Spanish. The language marker is cut wherever it appears, and so
 * is a tacked-on request for a definition.
 */
const LANGUAGE_TAIL = /\s+(?:in het|in|into|en|al|au|auf|ins|em|para)\s+(?:spanish|espa[nñ]ol|english|ingl[eéê]s|french|fran[cç]ais|italian|italiano|inglese|german|deutsche?|englische?|dutch|nederlands|engels|portuguese|portugu[eê]s|japanese)\b.*$/i;
const EXTRA_REQUEST = /\s*(?:[,;]|\band\b|\by\b|\bet\b|\be\b|\bund\b|\ben\b)\s*(?:also\s+)?(?:give|show|tell|with|include|add)?\s*(?:me\s+)?(?:the\s+|a\s+|its\s+|it's\s+)?(?:definition|meaning|significado|definici[oó]n|d[eé]finition|sens|definizione|significato|bedeutung|betekenis|definitie|defini[cç][aã]o)\b.*$/i;

function translationPhrase(raw) {
  return String(raw ?? '').replace(LANGUAGE_TAIL, '').replace(EXTRA_REQUEST, '').trim();
}

/** Whether the question also asked what the word means. */
const WANTS_DEFINITION = /\b(definition|define|meaning|significado|definici[oó]n|significa|d[eé]finition|sens|definizione|significato|bedeutung|bedeutet|betekenis|betekent|definitie|defini[cç][aã]o)\b/i;

function formLookupAnswer(pack, word, language) {
  const matches = getFormIndex(pack.code).get(fold(word));
  if (!matches?.length) return null;

  const lines = matches.slice(0, 4).map((match) => {
    const who = match.person ? `${pack.PERSON_LABELS[match.person]}, ` : '';
    return `- **${word}**: ${who}${match.label[language]} ${pack.labels.of[language]} *${match.verb}*`;
  });

  return [
    { type: 'md', text: `${pack.labels.conjugatedForm[language]}\n\n${lines.join('\n')}` },
    {
      type: 'links',
      label: pack.labels.conjugation[language],
      items: [...new Set(matches.slice(0, 4).map((m) => m.verb))]
        .map((verb) => ({ label: verb, href: `${page('/conjugacion', pack.code)}?v=${encodeURIComponent(verb)}` })),
    },
  ];
}

function topicAnswer(topic, language) {
  // A pack may hold one body for every language it answers in, so English is
  // the fallback for a topic written once.
  const title = topic.title[language] ?? topic.title.en;
  const body = topic.body[language] ?? topic.body.en;
  return [{ type: 'md', text: `### ${title}\n\n${body}` }];
}

// ---------------------------------------------------------------------------
// intent matching

/**
 * The many ways of asking, rewritten into the few the language packs already read. A question is tried against these
 * in order; the first that matches is rewritten, and only once. Each target is captured whole.
 *   - meaning: becomes "what does X mean"; "tell me about X" and the like become "help me understand X" (a single
 *     word only: a phrase such as "tell me about the present tense" is left for the grammar topics)
 *   - saying: becomes "how do you say X" (with the language kept when one was named)
 *   - how a word works: becomes the word alone, so a grammar topic answers it
 */
const LANGS = '(spanish|french|italian|portuguese|german|dutch|japanese|english|espa[nñ]ol|franc[eé]s|italiano|portugu[eé]s|alem[aá]n|holand[eé]s|ingl[eé]s)';
const REWRITES = [
  // saying
  [new RegExp(`^(?:what is|what's|whats|say) ["«“]?(.+?)["»”]? (?:in|into) ${LANGS}$`, 'i'), (m) => `how do you say "${m[1]}" in ${m[2]}`],
  [/^(?:traducci[oó]n de|c[oó]mo digo|comment dire|comment on dit|come si dice|come dico|como se diz|como digo|wie sagt man|wie sage ich|hoe zeg je|hoe zeg ik|traduis|traduci|traduza|übersetze|vertaal) (.+)$/i, (m) => `how do you say ${m[1]}`],
  // how a word works
  [/^(?:c[oó]mo funciona|how does|comment fonctionne|come funziona|como funciona|wie funktioniert|hoe werkt) ["«“]?([^"»”]+?)["»”]?(?: work| works)?$/i, (m) => m[1]],
  // meaning
  [/^(?:what's|whats|wats) (.+)$/i, (m) => `what is ${m[1]}`],
  [/^(?:(?:qu[eé]|que) quiere decir|que veut dire|qu'est-ce que veut dire|que signifie|cosa vuol dire|che cosa vuol dire|o que quer dizer|was hei(?:ß|ss)t|wat wil zeggen) ["«“]?([^"»”]+?)["»”]?$/i, (m) => `what does ${m[1]} mean`],
  [/^(?:qu[eé]|que) es (?:un|una|el|la|los|las|lo) (.+)$/i, (m) => `what does ${m[1]} mean`],
  [/^(?:expl[ií]ca(?:me)?|expl[ií]came|h[aá]blame de|h[aá]blame sobre|no entiendo|no comprendo|b[uú]sca(?:me)?|buscar|explique(?:-moi| moi)?|parle(?:-moi| moi) de|je ne comprends pas|cherche|spiegami|parlami di|non capisco|cerca|explica(?:-me| me)?|fala(?:-me| me) de|n[aã]o entendo|procura|erkl[aä]r(?:e)? mir|erz[aä]hl(?:e)? mir von|ich verstehe nicht|such(?:e)?|leg uit|vertel me over|ik begrijp niet|zoek|definition of|explain|tell me about|i don'?t understand|i do not understand|look up|look) ["«“]?([^"»”]+?)["»”]?(?: en el diccionario| in the dictionary| dans le dictionnaire| nel dizionario| no dicion[aá]rio| im w[oö]rterbuch| in het woordenboek)?$/i, (m) => (/\s/.test(m[1].trim()) ? null : `help me understand ${m[1]}`)],
  [/^(.+?) (?:significado|meaning|signification|significato|significado|bedeutung|betekenis)$/i, (m) => `what does ${m[1]} mean`],
];

function rewrite(question) {
  const bare = question.replace(/^[¿¡\s]+|[?!.\s]+$/g, '');
  for (const [pattern, make] of REWRITES) {
    const m = pattern.exec(bare);
    // A rule may decline (a phrase rather than a word is a grammar topic, not a lookup): try the next.
    const made = m && make(m);
    if (made) return made;
  }
  return question;
}

/** "Help me understand / learn / with X" in each language the site teaches, and English; X is captured. */
const HELP_WITH = new RegExp('^(?:'
  + 'ayudame (?:a )?(?:comprender|entender|aprender|con)'
  + '|aide moi (?:a )?(?:comprendre|apprendre|avec)|aidez moi (?:a )?(?:comprendre|apprendre|avec)'
  + '|aiutami (?:a )?(?:capire|imparare|con)'
  + '|(?:me )?ajuda(?: me)? (?:a )?(?:compreender|entender|aprender|com)'
  + '|hilf mir (?:zu verstehen|beim lernen|mit|bei)'
  + '|help me (?:met|begrijpen|leren|understand|with|learn)'
  + ')(?: (?:el|la|lo|le|il|o|a|das|den|de|het|the|verbo|verb|werkwoord|palabra|mot|parola|palavra|wort|woord|word))* (.+)$');
// ---------------------------------------------------------------------------

function findHint(text, table) {
  for (const [pattern, value] of table) if (pattern.test(text)) return value;
  return null;
}

/**
 * A keyword matches its own plural, and a plural keyword its own singular.
 *
 * Otherwise "comparatives" misses the keyword *comparative*, and "how do I make
 * a command" misses *commands* — a question is declined over one letter, and
 * the reader spends one of their free five on it. The stem has to stay long
 * enough to be worth matching, so a short word ending in s is left alone.
 */
function keywordPattern(key) {
  // Japanese writes no spaces, so a Japanese keyword is found anywhere in the question, with no boundaries and no
  // plural. Only a specific one, though: one with a kanji in it (敬語, て形), or four kana or more (ひらがな). A short run
  // of kana (は, です, ない) turns up inside ordinary sentences, so it only matches a question that is nothing else
  // (scoreTopic's exact match).
  if (/[\u3040-\u30ff\u3400-\u9fff]/.test(key)) {
    const composed = key.normalize('NFC');
    const specific = /[\u3400-\u9fff]/.test(composed) ? composed.length > 1 : composed.length > 3;
    return specific ? key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '(?!)';
  }
  const stem = key.length > 4 && key.endsWith('s') ? key.slice(0, -1) : key;
  return `\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?\\b`;
}

function scoreTopic(pack, topic, folded) {
  const bare = folded.replace(pack.LEADING_ARTICLE, '');
  let score = 0;
  for (const keyword of topic.keywords) {
    const key = fold(keyword);
    if (folded === key || bare === key) return 100;
    if (new RegExp(keywordPattern(key)).test(folded)) {
      // A phrase counts double, and so does a Japanese term of two characters or more (漢字, 敬語, て形): it has no
      // spaces to be a phrase by, and is as specific as one.
      const japanese = /[\u3040-\u30ff\u3400-\u9fff]/.test(key);
      score += key.includes(' ') || japanese ? 6 : 3;
    }
  }
  return score;
}

/**
 * Work out what the question is asking and answer it.
 * @returns {Promise<{blocks: Array, confident: boolean, language: string}>}
 */
export async function answer(question, { language = null, force = false, study = null, context = null } = {}) {
  const pack = activePack(study);
  const { INTENTS } = pack;

  const text = rewrite(String(question || '').trim());
  const lang = force && language ? language : detectLanguage(text, language, pack.code);
  const folded = fold(text).replace(/[¿?¡!.,;:«»"“”]/g, ' ').replace(/\s+/g, ' ').trim();
  const accented = text.toLowerCase().replace(/[¿?¡!.,;:«»"]/g, ' ').replace(/\s+/g, ' ').trim();

  const respond = (blocks, next = blocks.context ?? null) => ({ blocks, confident: true, language: lang, context: next });

  // 2a. "help me understand X": the question is about X, the word after the request, not about the verb used to ask
  //     (in "ayúdame a comprender hablar" the word is hablar, not comprender). Its meaning, and its conjugation if it
  //     is a verb.
  const helpWith = HELP_WITH.exec(folded);
  if (helpWith) {
    // The word as it was typed, accents and all (flâner, not flaner): the last word of the question.
    const target = accented.split(' ').filter(Boolean).pop();
    if (target) {
      const meaning = await dictionaryAnswer(pack, target, lang).catch(() => null);
      const forms = pack.KNOWN_VERBS.has(target) ? conjugationAnswer(pack, target, lang) : null;
      const blocks = [...(meaning || []), ...(forms || [])];
      if (blocks.length) return respond(blocks);
    }
  }

  // 1. greetings and thanks
  for (const item of pack.SMALL_TALK) {
    if (item.match.test(folded)) return respond([{ type: 'md', text: item.reply[lang] }]);
  }

  // 2. what can you do
  if (pack.HELP.test(folded)) {
    return respond([{ type: 'md', text: pack.capabilities(lang) }]);
  }

  // 2b. "give other definitions" — more of the entry the last answer showed
  const words0 = folded.split(' ').filter(Boolean);
  const jaMore = pack.code === 'ja' && JA_MORE.test(text);
  if ((MORE_WORD.test(folded) && SENSE_WORD.test(folded) && words0.length <= 6) || BARE_MORE.test(folded) || jaMore) {
    if (context?.kind === 'dictionary') {
      const blocks = await dictionaryAnswer(pack, context.word, lang, { from: context.shown, count: 5 }).catch(() => null);
      if (blocks) return respond(blocks);
    } else if (SENSE_WORD.test(folded) || jaMore) {
      return respond([{ type: 'md', text: WHICH_WORD[lang] ?? WHICH_WORD.en }], null);
    }
  }

  // 3. explicit commands
  const conjugateMatch = INTENTS.conjugate.exec(text)
    || INTENTS.conjugateTrailing.exec(text)
    || INTENTS.verbMarker.exec(text);
  // A side with no conjugation tables (Japanese) says so, and gives the word's dictionary entry instead.
  if (conjugateMatch && pack.NO_CONJUGATION) {
    const meaning = await dictionaryAnswer(pack, conjugateMatch[1], lang).catch(() => null);
    return respond([{ type: 'md', text: pack.NO_CONJUGATION[lang] ?? pack.NO_CONJUGATION.en }, ...(meaning || [])]);
  }
  if (conjugateMatch) {
    const blocks = conjugationAnswer(pack, conjugateMatch[1], lang, {
      tense: findHint(folded, pack.TENSE_HINTS),
      person: findHint(accented, pack.PERSON_HINTS),
    });
    if (blocks) return respond(blocks);
  }

  // Tracked so a failed lookup cannot quietly answer a different question: a
  // translation request that could not be served should not fall through to a
  // grammar topic that happens to share a word with it.
  let askedSomethingSpecific = false;

  /**
   * "How do you say X" — with or without naming the language.
   *
   * It used to insist the question ended "in Spanish", and refused otherwise.
   * Nobody types that on a Spanish site, and "how to say I'm tired" was turned
   * away for a question the site's own translator could have answered.
   * The whole site is a translator between English and one other language, so
   * an unnamed direction is not ambiguous — it is the obvious one.
   *
   * Only an explicit "in English" sends it the other way.
   */
  // A language whose questions put the phrase first (Japanese: «…»は日本語で何と言う) has a second pattern for it.
  const translateMatch = INTENTS.translateInto.exec(text) || INTENTS.translateIntoStudy?.exec(text);
  if (translateMatch) {
    const phrase = translationPhrase(translateMatch[1]);
    if (!phrase) return respond([{ type: 'md', text: pack.capabilities(lang) }]);

    /**
     * A grammar term asked about this way is still a translation request.
     *
     * This used to hand back the topic and nothing else, on the reasoning that
     * "the subjunctive" is a grammar question wearing a translation's clothes.
     * It is not: "how do you say the subjunctive" asks what the words are, and
     * "what is the subjunctive" asks what it does — the site answers that one
     * already. So the translation leads, and the topic follows it, because a
     * reader who asked about the subjunctive is not worse off for being handed
     * the note on it as well.
     *
     * The bare shape — "the subjunctive in Spanish", with nothing asking for a
     * translation — is genuinely ambiguous and still resolves to the topic.
     * That is step 5b, below.
     */
    const asTopic = pack.TOPICS
      .map((topic) => ({ topic, score: scoreTopic(pack, topic, fold(phrase)) }))
      .sort((a, b) => b.score - a.score)[0];

    askedSomethingSpecific = true;
    const from = INTENTS.intoEnglishLanguage?.test(text) ? pack.code : 'en';
    const blocks = await translationAnswer(pack, phrase, from, lang).catch(() => null);

    if (blocks) {
      // "and give a definition" is a second question, and it is about the word
      // that just came back rather than the one that was typed.
      if (WANTS_DEFINITION.test(text) && blocks.translation && from === 'en') {
        const defined = await dictionaryAnswer(pack, blocks.translation, lang).catch(() => null);
        if (defined) return respond([...blocks, ...defined], defined.context);
      }
      if (asTopic?.score >= 100) return respond([...blocks, ...topicAnswer(asTopic.topic, lang)]);
      return respond(blocks);
    }

    // The engines could not answer, but the phrase names something the site
    // explains. Better that than nothing.
    if (asTopic?.score >= 100) return respond(topicAnswer(asTopic.topic, lang));
  }

  const defineMatch = INTENTS.define.exec(text) || INTENTS.defineStudy?.exec(text);
  if (defineMatch) {
    askedSomethingSpecific = true;
    const word = defineMatch[1];
    const blocks = await dictionaryAnswer(pack, word, lang).catch(() => null);
    if (blocks) return respond(blocks);

    const asForm = formLookupAnswer(pack, word, lang);
    if (asForm) return respond(asForm);

    // Not in the dictionary, but the name of a grammar note: "て形とは", "what does keigo mean".
    const asTopic = pack.TOPICS
      .map((topic) => ({ topic, score: scoreTopic(pack, topic, fold(word)) }))
      .sort((a, b) => b.score - a.score)[0];
    if (asTopic?.score >= 6) return respond(topicAnswer(asTopic.topic, lang));

    // The dictionary is unreachable but we do know this verb — its table is a
    // better answer than nothing.
    if (pack.KNOWN_VERBS.has(fold(word))) {
      const table = conjugationAnswer(pack, word, lang);
      if (table) return respond(table);
    }
  }

  const formMatch = INTENTS.whatForm.exec(text);
  if (formMatch) {
    const blocks = formLookupAnswer(pack, formMatch[1], lang);
    if (blocks) return respond(blocks);
    // "qué es sobremesa": not a verb form, so the word itself is the question
    const meaning = await dictionaryAnswer(pack, formMatch[1], lang).catch(() => null);
    if (meaning) return respond(meaning);
  }

  const words = folded.split(' ').filter(Boolean);

  const ranked = pack.TOPICS
    .map((topic) => ({ topic, score: scoreTopic(pack, topic, folded) }))
    .sort((a, b) => b.score - a.score);

  // 4. A question that names a verb *and* asks about forms wants that verb's
  //    table, not a general essay: "how do you say tener in the past tense"
  //    used to land on the preterite-vs-imperfect topic. An exact topic match
  //    (score 100) still wins, so "cuándo se usa el subjuntivo" stays a topic.
  if (ranked[0]?.score < 100 && pack.CONJUGATION_CUE.test(folded)) {
    const named = verbNamedIn(pack, words);
    if (named) {
      const blocks = conjugationAnswer(pack, named, lang, {
        tense: findHint(folded, pack.TENSE_HINTS),
        person: findHint(accented, pack.PERSON_HINTS),
      });
      if (blocks) return respond(blocks);
    }
  }

  // 5. grammar topics
  if (!askedSomethingSpecific && ranked[0]?.score >= 6) return respond(topicAnswer(ranked[0].topic, lang));

  // 5a. a tense named with no verb and no note of its own: "tell me about the
  //     present tense". Any topic match at all still wins, so "when do I use
  //     the subjunctive" keeps its explanation.
  if (!askedSomethingSpecific && !(ranked[0]?.score >= 3) && (TENSE_WORD.test(folded) || words.length <= 3)) {
    const tense = findHint(folded, pack.TENSE_HINTS);
    if (tense && !verbNamedIn(pack, words)) {
      const blocks = tenseAnswer(pack, tense, lang);
      if (blocks) return respond(blocks);
    }
  }

  // 5b. "to say in Spanish" — a vocabulary question with the direction named
  //     but nothing asking for a translation, which is how most people put it.
  //     After the topics, so "the subjunctive in Spanish" stays a topic.
  const intoStudy = INTENTS.intoStudy?.exec(text);
  const intoEnglish = INTENTS.intoEnglish?.exec(text);
  const bareVerb = !intoStudy && !intoEnglish ? INTENTS.bareEnglishVerb?.exec(text) : null;

  if (intoStudy || bareVerb) {
    const phrase = (intoStudy ?? bareVerb)[1].trim();

    // "the subjunctive in Spanish" is a grammar question wearing this shape.
    // Scored on the phrase alone, since the trailing "in Spanish" is what makes
    // it look like a translation request in the first place.
    const asTopic = pack.TOPICS
      .map((topic) => ({ topic, score: scoreTopic(pack, topic, fold(phrase)) }))
      .sort((a, b) => b.score - a.score)[0];
    if (asTopic?.score >= 6) return respond(topicAnswer(asTopic.topic, lang));

    askedSomethingSpecific = true;

    // The conjugator's own index answers this exactly, offline, and gives the
    // whole paradigm rather than one word — so it is tried before the engines.
    const known = verbForGloss(pack, phrase);
    if (known) {
      const blocks = conjugationAnswer(pack, known, lang, {
        tense: findHint(folded, pack.TENSE_HINTS),
        person: findHint(accented, pack.PERSON_HINTS),
      });
      if (blocks) return respond(blocks);
    }

    const blocks = await translationAnswer(pack, phrase, 'en', lang).catch(() => null);
    if (blocks) return respond(blocks);
  }

  if (intoEnglish) {
    askedSomethingSpecific = true;
    const blocks = await translationAnswer(pack, intoEnglish[1].trim(), pack.code, lang).catch(() => null);
    if (blocks) return respond(blocks);
  }

  // 6. a bare word or two: a verb form, an infinitive, or a dictionary entry.
  // Every word is a candidate, not just the first long one — "ir conjugation"
  // has its verb in the two-letter word. Skipped when the question already
  // named its subject: if "qué significa sobremesa" could not reach the
  // dictionary, the answer is not "significa is a form of significar".
  if (!askedSomethingSpecific && words.length <= 3) {
    // An infinitive anywhere in the phrase wins outright — but only one we
    // know. French endings collide with ordinary English words far too often
    // to conjugate on the strength of the spelling alone.
    for (const word of words) {
      if (!pack.INFINITIVE.test(word) || !pack.KNOWN_VERBS.has(word)) continue;
      const blocks = conjugationAnswer(pack, word, lang, {
        tense: findHint(folded, pack.TENSE_HINTS),
        person: findHint(accented, pack.PERSON_HINTS),
      });
      if (blocks) return respond(blocks);
    }

    for (const word of words) {
      const asForm = formLookupAnswer(pack, word, lang);
      if (asForm) return respond(asForm);
    }

    const headword = words.find((word) => word.length > 2) || words[0];
    if (headword) {
      const blocks = await dictionaryAnswer(pack, headword, lang).catch(() => null);
      if (blocks) return respond(blocks);
    }
  }

  // 7. an explicit "traduce …" that did not name a direction
  const anyTranslate = INTENTS.translateAny.exec(text);
  if (anyTranslate) {
    const phrase = anyTranslate[1].trim();
    const from = detectLanguage(phrase, pack.code, pack.code) === 'en' ? 'en' : pack.code;
    const blocks = await translationAnswer(pack, phrase, from, lang).catch(() => null);
    if (blocks) return respond(blocks);
  }

  // 8. a lower-confidence topic match is better than nothing
  if (!askedSomethingSpecific && ranked[0]?.score >= 3) return respond(topicAnswer(ranked[0].topic, lang));

  return {
    blocks: [
      { type: 'md', text: pack.outOfScope(lang, exclaim(pack, 'bad')) },
      { type: 'suggestions', items: suggestRephrasings(pack, text, folded, lang) },
    ],
    confident: false,
    outOfScope: true,
    language: lang,
  };
}

/** Words that carry no content of their own: the question's scaffolding. */
const FILLER = new Set([
  // English
  'what', 'how', 'why', 'when', 'where', 'who', 'which', 'is', 'are', 'was', 'the', 'a', 'an', 'of',
  'to', 'in', 'on', 'for', 'and', 'or', 'do', 'does', 'did', 'you', 'i', 'me', 'my', 'it', 'can',
  'could', 'would', 'please', 'tell', 'about', 'say', 'mean', 'means', 'word', 'this', 'that',
  'with', 'there', 'some', 'any', 'give', 'explain', 'know', 'like', 'your', 'have', 'has',
  // Spanish
  'que', 'qué', 'como', 'cómo', 'por', 'para', 'el', 'la', 'los', 'las', 'un', 'una', 'de', 'del',
  'en', 'es', 'son', 'y', 'o', 'se', 'me', 'te', 'lo', 'le', 'dice', 'significa', 'puedes', 'cual',
  // French
  'quoi', 'comment', 'pourquoi', 'le', 'les', 'une', 'des', 'du', 'est', 'et', 'ou', 'je', 'tu',
  'ce', 'veut', 'dire', 'peux', 'quel', 'quelle',
  // Italian
  'cosa', 'che', 'perché', 'perche', 'il', 'lo', 'gli', 'uno', 'di', 'è', 'e', 'non', 'vuol',
  'vuole', 'puoi', 'quale', 'mi', 'ti', 'si',
  // German
  'was', 'wie', 'warum', 'wann', 'wo', 'wer', 'der', 'die', 'das', 'ein', 'eine', 'und', 'oder',
  'ist', 'sind', 'ich', 'du', 'mir', 'mich', 'bedeutet', 'heißt', 'heisst', 'sagt', 'man', 'auf',
  'kannst', 'welche', 'welcher', 'welches', 'bitte', 'wort',
  // Dutch
  'wat', 'hoe', 'waarom', 'wanneer', 'waar', 'wie', 'het', 'een', 'ik', 'je', 'jij', 'betekent',
  'zeg', 'zegt', 'kun', 'kan', 'welke', 'woord', 'alsjeblieft',
  // Portuguese
  'os', 'as', 'um', 'uma', 'porque', 'quando', 'onde', 'quem', 'do', 'da', 'em', 'é', 'diz',
  'podes', 'qual', 'palavra',
]);

/**
 * When a question cannot be answered, the ways it could be asked instead.
 *
 * Built from the reader's own words where they leave something to work with —
 * "is magari a nice word" becomes *what does magari mean* and *how do you say
 * "is magari a nice word" in Italian* — because a list of the tutor's own
 * favourite examples tells the reader what the tutor can do, but not how to
 * get *their* answer. The generic examples fill in whatever is left, so the
 * list is never empty. Each item is a question the chat asks as it stands
 * when clicked.
 */
function suggestRephrasings(pack, text, folded, lang) {
  const shapes = pack.REPHRASE?.[lang] ?? pack.REPHRASE?.en;
  if (!shapes) return [];

  const words = (text.match(/[\p{L}'’-]+/gu) ?? [])
    .filter((word) => word.length > 2 && !FILLER.has(word.toLowerCase()));
  const items = [];

  // A verb the conjugator knows is worth its table, and leads.
  const verb = words.find((word) => pack.KNOWN_VERBS.has(fold(word)));
  if (verb) items.push(shapes.conjugate(verb.toLowerCase()));

  // The longest word left is the likeliest one being asked about.
  // (A word joined to a pronoun by a hyphen, parle-moi or dis-moi, is the request, not the word being asked about.)
  const word = [...words].filter((w) => !/[-’']/.test(w)).sort((a, b) => b.length - a.length)[0];
  if (word && word.toLowerCase() !== verb?.toLowerCase()) items.push(shapes.define(word.toLowerCase()));

  // A short question may simply have been a phrase to translate.
  const phrase = text.replace(/[¿?¡!.]+/g, '').trim();
  if (phrase && phrase.split(/\s+/).length <= 6) items.push(shapes.translate(phrase));

  for (const example of freshExamples(pack.code, lang, 6)) {
    if (items.length >= 4) break;
    if (!items.includes(example)) items.push(example);
  }
  return items;
}

// fresh examples
// ---------------------------------------------------------------------------

/** Short English phrases to offer as translations, so the example is not the same phrase every time. */
const PHRASES = ['I am tired', 'see you tomorrow', 'where is the station', 'it is raining', 'I am hungry', 'what time is it',
  'I would like a coffee', 'how much does it cost', 'I do not understand', 'have a good weekend', 'I lost my keys',
  'can you help me', 'I am learning slowly', 'the train is late', 'it was a long day'];

const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

/**
 * A handful of example questions drawn afresh each time from the language's own verbs, its words of the day and its
 * grammar topics, so the same few words (madrugar, salir) are not offered every time.
 */
export function freshExamples(study, language, count = 4) {
  const pack = activePack(study);
  const shapes = pack.REPHRASE?.[language] ?? pack.REPHRASE?.en;
  if (!shapes) return [];
  const verbs = [...pack.KNOWN_VERBS];
  const words = (WORDS[pack.code] || []).map((entry) => entry.word).filter(Boolean);
  const topics = (pack.TOPICS || []).map((topic) => topic.title?.[language] ?? topic.title?.en).filter(Boolean);
  const out = new Set();
  const makers = [
    () => verbs.length && shapes.conjugate(pickOne(verbs)),
    () => words.length && shapes.define(pickOne(words)),
    () => shapes.translate(pickOne(PHRASES)),
    () => topics.length && pickOne(topics).toLowerCase(),
  ];
  // Taken in turn by attempt, not by how many are made, so a language with no verbs (Japanese) moves past that maker
  // instead of asking it again forty times.
  for (let tries = 0; out.size < count && tries < 40; tries += 1) {
    const made = makers[tries % makers.length]();
    if (made) out.add(made);
  }
  return [...out];
}

/** Exposed for the tests. */
export { getFormIndex, activePack };

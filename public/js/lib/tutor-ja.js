/**
 * The Japanese language pack for the tutor.
 *
 * The same contract as the other packs, with one part missing on purpose:
 * there is no conjugation engine. Japanese verbs do not change for person or
 * number, and the tables the site draws (persons down the side, tenses across)
 * have no Japanese shape, so the Japanese side has no conjugation page (app.js)
 * and this pack has no verbs to index. Asked to conjugate, the tutor says so
 * plainly, gives the word's dictionary entry, and points to the note on verb
 * groups (NO_CONJUGATION, read by tutor.js).
 *
 * The rest works as on every side: the dictionary, the translator, the grammar
 * notes (data/grammar-ja.js) and small talk.
 *
 * Two things differ in how questions are read. Japanese writes no spaces, so the
 * patterns that pull a word out of a question work on particles (猫って, 猫は,
 * 「猫」の) rather than on word boundaries. And the chat folds questions with
 * NFD, which splits が into か and a combining mark, so every pattern matched
 * against the folded question is normalised the same way when it is built.
 */

import { TOPICS, SMALL_TALK, EXCLAMATIONS } from '../data/grammar-ja.js';

/** A pattern for the folded (NFD) question, written in ordinary composed kana. */
const folded = (source, flags = '') => new RegExp(source.normalize('NFD'), flags);

/** Matches nothing: the parts of the contract that belong to a conjugation engine. */
const NEVER = /(?!)/;

function topicTitles(language) {
  return TOPICS.map((topic) => topic.title[language] ?? topic.title.en).join(language === 'ja' ? '、' : ', ');
}

function capabilities(language) {
  return language === 'ja'
    ? `できることはこちらです。どれもサイトのデータから答えます。

- **言葉を辞書で調べる**: **猫**ってどういう意味
- **文を翻訳する**: **I'm tired**は日本語で何と言う
- **文法を説明する**: ${topicTitles('ja')}。

日本語の活用表は、まだありません。`
    : `Here's what I can do, and all of it comes from the site's own data:

- **Look words up** in the dictionary: *what does 猫 mean* (romaji works too: *what does neko mean*)
- **Translate** phrases: *how do you say* **I'm tired** *in Japanese*
- **Explain grammar**: ${topicTitles('en')}.

There are no conjugation tables for Japanese yet.`;
}

export const PACK = {
  code: 'ja',
  // No engine: see the note at the top. conjugate() always declines, so every path that would draw a table falls
  // through, and the lists an engine would fill are empty.
  conjugate: () => ({ ok: false }),
  PERSONS: [],
  PERSON_LABELS: {},
  TOPICS,
  SMALL_TALK,
  EXCLAMATIONS,
  GLOSSES: new Map(),
  KNOWN_VERBS: new Set(),
  INFINITIVE: NEVER,
  TENSE_LABELS: {},
  INDEX_TENSES: [],
  FORM_LABELS: {
    imperative: { ja: '命令形', en: 'imperative' },
    gerund: { ja: 'て形', en: 'te form' },
    participle: { ja: 'た形', en: 'ta form' },
  },
  shape: {
    moods: [], imperative: '', affirmative: '', nonFinite: '', gerund: '', participle: '',
  },
  CONJUGATION_CUE: NEVER,
  TENSE_HINTS: [],
  PERSON_HINTS: [],
  DEFAULT_TENSES: [],
  MODEL_VERBS: [],

  /** What the tutor says when asked for a conjugation table, before the word's dictionary entry. */
  NO_CONJUGATION: {
    ja: '日本語の活用表は、まだありません。動詞の形は、**動詞のグループ**、**ます形と辞書形**、**て形**のノートで説明しています。この言葉の辞書の説明はこちらです。',
    en: 'There are no conjugation tables for Japanese yet. For how verbs change, ask about **verb groups**, **the masu form** or **the te form**. Here is the word in the dictionary.',
  },

  /**
   * Counted on the lowercased question. Japanese is counted in runs of kana and
   * kanji, not in characters, so "what does 一期一会 mean" is still an English
   * question: four characters, one run.
   */
  MARKERS: {
    study: /[぀-ヿ㐀-鿿々]+/g,
    english: /\b(what|whats|how|when|why|which|does|do|is|are|the|mean|means|meaning|say|difference|between|and|or|tell|explain|help|word|in japanese|japanese|translate|define)\b/g,
    diacritics: /[぀-ヿ㐀-鿿]/,
  },

  INTENTS: {
    conjugate: /(?:conjugate|conjugation\s+(?:of|for))\s+(?:the\s+)?(?:verb\s+)?["«'“「]?([^\s"»'”」?？]+)/i,
    // 食べるの活用, 「行く」の活用形を教えて
    conjugateTrailing: /^\s*[「『"]?([^\s「」『』"]+?)[」』"]?\s*(?:の|を)?\s*活用/,
    verbMarker: NEVER,
    define: /(?:what does|what is the meaning of|the meaning of|meaning of|define|definition of)\s+["«'“「]?\s*([^\s"»'”」?？]+)\s*["»'”」]?/i,
    // 猫ってどういう意味, 猫はどういう意味ですか, 「猫」の意味は, 猫とは, 猫って何, 猫は何ですか
    defineStudy: /^\s*[「『"]?(.+?)[」』"]?\s*(?:って|は|とは|の)?\s*(?:どういう意味|どんな意味|何という意味|なんという意味|意味は|意味を教えて|の意味|意味|とは何|とはなに|ってなに|って何|ってなん|とは|は何|はなに|はなん)/,
    translateInto: /(?:how do you say|how do i say|how to say|how would you say|how do u say|how say|translate)\s+["«'“「]?(.+?)["»'”」]?\s*(?:in japanese|in english|into japanese|into english)?\s*[.?!？]*$/i,
    // 「I'm tired」は日本語で何と言いますか, 日本語で「I'm tired」は何て言う, 「疲れた」を英語に訳して
    translateIntoStudy: /^\s*(?:日本語で|英語で)?\s*[「『"]?(.+?)[」』"]?\s*(?:(?:は|って)\s*(?:日本語|英語)?\s*で?\s*(?:何|なん|なに)\s*(?:と|て)\s*(?:言|い)|を\s*(?:日本語|英語)?\s*に?\s*(?:訳|翻訳))/,
    translateAny: /^(?:translate)\s+["«'“「]?(.+?)["»'”」]?\s*$/i,
    whatForm: NEVER,
    intoStudy: /^\s*["«'“「]?(.+?)["»'”」]?\s+(?:in|into)\s+japanese\s*[.?!？]*$/i,
    intoEnglish: /^\s*["«'“「]?(.+?)["»'”」]?\s+(?:in|into)\s+english\s*[.?!？]*$/i,
    bareEnglishVerb: /^\s*to\s+([a-z]+(?:\s+[a-z]+){0,2})\s*[.?!]*$/i,
    intoStudyLanguage: /(?:in japanese|into japanese|日本語で|日本語に)/i,
    /** Only an explicit "in English" sends a "how do you say" the other way. */
    intoEnglishLanguage: /(?:in english|into english|英語で|英語に)/i,
  },

  LEADING_ARTICLE: /^(?:(?:the|a)\s+)/,

  HELP: folded('\\b(?:help|what can you do)\\b|^(?:ヘルプ|何ができる|なにができる|何ができますか|使い方)'),

  describeFlags: () => '',
  verbHeadline: () => '',
  isHairy: () => false,

  capabilities,

  CAPABILITIES: {
    ja: [{ type: 'md', text: capabilities('ja') }],
    en: [{ type: 'md', text: capabilities('en') }],
  },

  outOfScope(language, exclaim) {
    return language === 'ja'
      ? `${exclaim}その質問には答えられません。サイトのデータ（辞書と翻訳と文法ノート）からしか答えないので、作り話をするより何も言わないことにしています。

聞き方を変えれば答えられるかもしれません。次のどれかを試すか、**ヘルプ**と入力すると一覧が出ます。`
      : `${exclaim}That one's outside what I cover. I answer from the site's own data (the dictionary, the translator and a set of grammar explanations), so I'd rather say nothing than invent an answer.

Asked another way, I might be able to. Try one of these, or type **help** for the full list:`;
  },

  /** The shapes a question can be put in so the tutor can answer it. See tutor.js. */
  REPHRASE: {
    ja: {
      define: (word) => `«${word}»ってどういう意味`,
      conjugate: (verb) => `«${verb}»ってどういう意味`,
      translate: (phrase) => `«${phrase}»は日本語で何と言う`,
      examples: ['はとがの違い', '«猫»ってどういう意味', '«I\'m tired»は日本語で何と言う', 'て形'],
    },
    en: {
      define: (word) => `what does ${word} mean`,
      conjugate: (verb) => `what does ${verb} mean`,
      translate: (phrase) => `how do you say «${phrase}» in Japanese`,
      examples: ['wa or ga', 'what does 猫 mean', 'how do you say «I\'m tired» in Japanese', 'the te form'],
    },
  },

  labels: {
    fullTable: { ja: '活用表', en: 'Full table' },
    fullEntry: { ja: '辞書の項目', en: 'Full entry' },
    conjugation: { ja: '活用', en: 'Conjugation' },
    synonyms: { ja: '**類義語:** ', en: '**Synonyms:** ' },
    person: { ja: '人称', en: 'person' },
    form: { ja: '形', en: 'form' },
    conjugatedForm: { ja: '活用した形です:', en: "That's a conjugated form:" },
    otherTenses: { ja: '', en: '' },
    of: { ja: 'の', en: 'of' },
    translatedWith: { ja: '翻訳:', en: 'translated with' },
  },
};

export { folded };

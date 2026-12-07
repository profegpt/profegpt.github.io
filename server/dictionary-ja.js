/**
 * The Japanese dictionary.
 *
 * As with the other languages after Spanish, there is no queryable authority:
 * the dictionaries a Japanese speaker would name (Kōjien, Daijirin, Meikai)
 * publish no API and do not license their text for reuse.
 *
 * So definitions come from the Japanese Wiktionary (ウィクショナリー日本語版),
 * read as wikitext and normalised into the shape every other lookup returns, so
 * the page and the tutor never learn which dictionary answered.
 *
 * Its markup differs from the European wikis in three ways that matter here:
 *
 * - A word written in kanji is often only a pointer. 食べる says "see たべる"
 *   (`{{wagokanji of|たべる}}`), 木漏れ日 says "'''[[こもれび]]'''を参照", and the
 *   entry itself lives on the page spelled in kana. One hop is followed, and the
 *   word is shown as it was typed, with its reading beside it.
 * - A kana page can hold several words that sound alike: は is 歯 (tooth), 葉
 *   (leaf) and the particle. The heading says which (`==={{noun}}：歯===`), and
 *   that is kept as a label on its senses, so 歯 and 葉 are not one word.
 * - Japanese has no spaces, so nothing here splits on them.
 *
 * Someone without a Japanese keyboard types romaji: neko, taberu, arigatou.
 * A word typed in plain Latin letters is read as Hepburn romaji and looked up in
 * hiragana, and the entry says which spelling answered.
 */

import { throttle, USER_AGENT } from './throttle.js';

const WIKTIONARY_JA = 'https://ja.wiktionary.org/w/api.php';

/**
 * Part-of-speech headings → the categories the dictionary page knows. A heading
 * is a template (`==={{noun}}===`) or the plain Japanese name (`===名詞===`),
 * and both are listed. Na-adjectives (形容動詞) are adjectives to a learner.
 */
const PARTS_OF_SPEECH = {
  noun: 'noun', 名詞: 'noun',
  name: 'proper noun', propernoun: 'proper noun', 'proper noun': 'proper noun', 固有名詞: 'proper noun',
  verb: 'verb', 動詞: 'verb',
  adjective: 'adjective', adj: 'adjective', 形容詞: 'adjective',
  adjectivenoun: 'adjective', 'adjectival noun': 'adjective', 形容動詞: 'adjective',
  adverb: 'adverb', adv: 'adverb', 副詞: 'adverb',
  pronoun: 'pronoun', 代名詞: 'pronoun',
  conjunction: 'conjunction', conj: 'conjunction', 接続詞: 'conjunction',
  interjection: 'interjection', interj: 'interjection', 感動詞: 'interjection', 間投詞: 'interjection',
  particle: 'particle', 助詞: 'particle',
  prenoun: 'prenominal', 連体詞: 'prenominal',
  numeral: 'numeral', num: 'numeral', 数詞: 'numeral',
  counter: 'counter', 助数詞: 'counter',
  auxverb: 'auxiliary', 助動詞: 'auxiliary',
  idiom: 'expression', phrase: 'expression', 成句: 'expression', 慣用句: 'expression', 連語: 'expression',
  ことわざ: 'expression', 諺: 'expression', 四字熟語: 'expression',
};

/** Synonym and antonym headings, as template or as name. */
const SYNONYMS = new Set(['synonym', 'syn', '類義語', '同義語']);
const ANTONYMS = new Set(['antonym', 'ant', '対義語', '反意語', '反対語']);
const ETYMOLOGY = new Set(['etym', '語源', '由来']);

/**
 * The English labels of `{{context|…}}`, in Japanese. Labels the list does not
 * know are dropped rather than printed in English on a Japanese entry.
 */
const CONTEXT = {
  colloquial: '口語', informal: '口語', slang: '俗語', vulgar: '卑語', derogatory: '軽蔑的',
  honorific: '尊敬語', humble: '謙譲語', polite: '丁寧語', formal: '改まった言い方', literary: '文語',
  archaic: '古語', dated: '古風', obsolete: '廃語', rare: 'まれ', dialectal: '方言', dialect: '方言',
  figurative: '比喩', greeting: '挨拶', abbreviation: '略語', onomatopoeia: '擬音語', 'internet slang': 'ネット用語',
  childish: '幼児語', euphemistic: '婉曲', humorous: 'おどけて', poetic: '雅語', buddhism: '仏教',
};

// ---------------------------------------------------------------------------
// wikitext
// ---------------------------------------------------------------------------

/** Comments, references and tables, which carry nothing a definition needs. */
function stripBlocks(text) {
  return String(text)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ref[^>/]*\/>/gi, '')
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
    .replace(/<(gallery|math|timeline|score)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/^\{\|[\s\S]*?^\|\}/gm, '');
}

/** Images and categories, removed whole (a caption has links of its own, so brackets are counted). */
function stripFiles(text) {
  let out = String(text);
  const opener = /\[\[\s*(?:File|Image|ファイル|画像|Category|カテゴリ)\s*:/i;
  for (let match = opener.exec(out); match; match = opener.exec(out)) {
    let depth = 0;
    let end = out.length;
    for (let i = match.index; i < out.length - 1; i += 1) {
      const two = out.slice(i, i + 2);
      if (two === '[[') { depth += 1; i += 1; continue; }
      if (two === ']]') {
        depth -= 1; i += 1;
        if (depth === 0) { end = i + 1; break; }
      }
    }
    out = out.slice(0, match.index) + out.slice(end);
  }
  return out;
}

/** `[[target|text]]` → text, `[[word]]` → word, `[http://… text]` → text, and no bold or italic marks. */
function unlink(text) {
  return String(text)
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]#]+)(?:#[^\]]*)?\]\]/g, '$1')
    .replace(/\[\[|\]\]/g, '')
    .replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, '$1')
    .replace(/\[https?:\/\/[^\]\s]*\]/g, '')
    .replace(/'{2,}/g, '');
}

/** Split a template's arguments, respecting the templates and links nested inside it. */
function splitArgs(body) {
  const parts = [];
  let depth = 0;
  let current = '';
  for (let i = 0; i < body.length; i += 1) {
    const two = body.slice(i, i + 2);
    if (two === '{{' || two === '[[') { depth += 1; current += two; i += 1; continue; }
    if (two === '}}' || two === ']]') { depth -= 1; current += two; i += 1; continue; }
    if (body[i] === '|' && depth === 0) { parts.push(current); current = ''; continue; }
    current += body[i];
  }
  parts.push(current);
  return parts.map((part) => part.trim());
}

/** The arguments that are not `key=value`, and the ones that are. */
function sortArgs(args) {
  const positional = [];
  const named = {};
  for (const arg of args) {
    const pair = /^([\p{L}\p{N}_ -]+?)\s*=([\s\S]*)$/u.exec(arg);
    if (pair) named[pair[1].trim()] = pair[2].trim();
    else positional.push(arg);
  }
  return { positional, named };
}

/** Replace the innermost `{{…}}` repeatedly, so nested templates unwind from the inside out. */
function expandTemplates(text, render) {
  let out = String(text);
  for (let pass = 0; pass < 8; pass += 1) {
    const next = out.replace(/\{\{([^{}]*)\}\}/g, (_match, body) => {
      const args = splitArgs(body);
      return render(args[0].trim(), args.slice(1)) ?? '';
    });
    if (next === out) break;
    out = next;
  }
  return out.replace(/\{\{|\}\}/g, '');
}

/** Whitespace, and the stray punctuation a removed template leaves behind. */
function tidy(text) {
  return String(text)
    .replace(/<br\s*\/?>/gi, '、')
    .replace(/<[^>]+>/g, '')
    .replace(/&(?:nbsp|ensp|emsp|thinsp);/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/（\s*）|\(\s*\)/g, '')
    .replace(/、\s*(?=[。、])/g, '')
    .replace(/^[\s、。：:]+/, '')
    .trim();
}

/**
 * One definition line: its text, and the labels its templates carry
 * (`{{context|colloquial|…}}`, `{{タグ|ja|略語}}`), which go to the sense's usage
 * rather than into the definition.
 */
function readDefinition(line) {
  const labels = [];
  const render = (name, args) => {
    const key = name.toLowerCase();
    const { positional, named } = sortArgs(args);
    switch (key) {
      case 'context':
      case 'label':
      case 'lb':
        for (const label of positional) {
          if (/^(?:ja|lang)$/i.test(label)) continue;
          const japanese = CONTEXT[label.toLowerCase()];
          if (japanese && !labels.includes(japanese)) labels.push(japanese);
        }
        return '';
      case 'タグ':
        if (named.label === 'no') return '';
        for (const label of positional.slice(1)) if (label && !labels.includes(label)) labels.push(label);
        return '';
      // {{ふりがな|我が儘|わがまま}} and {{ruby|苗|ミョウ}}: the word, without its reading
      case 'ふりがな':
      case 'ruby':
        return positional[0] ?? '';
      // {{おくりがな|食|う|くう}}: the stem and its kana ending, 食う
      case 'おくりがな':
        return `${positional[0] ?? ''}${positional[1] ?? ''}`;
      case 'w':
      case 'l':
      case 'lang':
        return positional[positional.length - 1] ?? '';
      // {{wp|枕草子}} is a small link to Wikipedia set after the word itself, so it prints nothing
      case '学名は':
        return positional[0] ? `学名は${positional[0]}` : '';
      default:
        return '';
    }
  };
  const description = tidy(unlink(expandTemplates(line, render)));
  return { description, usage: labels.join('、') };
}

/**
 * The Japanese section of a page, or null. Its heading is `=={{L|ja}}==`,
 * `=={{ja}}==` or `==日本語==`; it runs to the next level-two heading. A page
 * with no level-two heading at all is taken whole: a few short entries skip it.
 */
function japaneseSection(wikitext) {
  const text = stripBlocks(String(wikitext ?? ''));
  const head = /^==\s*(?:\{\{\s*L\s*\|\s*ja\s*\}\}|\{\{\s*ja\s*\}\}|日本語)\s*==\s*$/m.exec(text);
  if (!head) return /^==[^=]/m.test(text) ? null : text;
  const rest = text.slice(head.index + head[0].length);
  const next = /^==[^=].*==\s*$/m.exec(rest);
  return next ? rest.slice(0, next.index) : rest;
}

/** The section's headed blocks: each heading's name (template or text) and the label after a ：, and its body. */
function blocks(section) {
  const out = [];
  const lines = section.split('\n');
  let current = { name: '', label: '', body: [] };
  for (const line of lines) {
    const heading = /^(={3,})\s*(.+?)\s*\1\s*$/.exec(line);
    if (heading) {
      out.push(current);
      const [rawName, label = ''] = heading[2].split(/[：:]/);
      const template = /^\{\{\s*([^{}|]+?)\s*(?:\|[^{}]*)?\}\}$/.exec(rawName.trim());
      current = { name: (template ? template[1] : rawName).trim().toLowerCase(), label: label.trim(), body: [] };
      continue;
    }
    current.body.push(line);
  }
  out.push(current);
  return out;
}

/** The other way a headword is written: from `{{ja-noun|猫}}` or `{{ja-adj}}【[[大]]きい】`, without links. */
function readSpellings(body) {
  for (const line of body) {
    const template = /^\{\{\s*ja-[a-z ]+\|([^{}]*(?:\{\{[^{}]*\}\}[^{}]*)*)\}\}/i.exec(line.trim());
    if (template) {
      const { positional } = sortArgs(splitArgs(template[1]));
      const forms = positional.map((form) => unlink(form).trim()).filter((form) => form && !/[=<>]/.test(form));
      if (forms.length) return forms;
    }
    const bracketed = /【([^】]+)】/.exec(line);
    if (/^\{\{\s*ja-/i.test(line.trim()) && bracketed) {
      return unlink(bracketed[1]).split(/[・、]/).map((form) => form.trim()).filter(Boolean);
    }
  }
  return [];
}

/** The page another spelling sends the reader to: `{{wagokanji of|たべる}}` or `'''[[こもれび]]'''を参照`. */
function readPointer(section) {
  const wago = /\{\{\s*wagokanji of\s*\|\s*([^{}|]+?)\s*[|}]/i.exec(section);
  if (wago) return unlink(wago[1]).trim();
  const see = /^#\s*'''\s*\[\[([^\]|]+)(?:\|[^\]]*)?\]\]\s*'''\s*(?:を)?参照/m.exec(section);
  return see ? see[1].trim() : null;
}

/**
 * The reading in kana: `{{ja-pron|ねこ|…}}`, else the sort key a page files itself under. ja-pron sometimes spells
 * the sound rather than the word (おーきい for おおきい), so a hiragana reading with a long-vowel bar is not taken.
 */
function readReading(section, page = section) {
  const spelled = (text) => /^[぀-ゟ]+$/.test(text) || /^[゠-ヿー]+$/.test(text);
  const pron = /\{\{\s*ja-pron\s*\|([^{}]*)\}\}/.exec(section);
  if (pron) {
    const first = sortArgs(splitArgs(pron[1])).positional[0];
    if (first && spelled(first)) return first;
  }
  // the sort key is set for the whole page, usually above the Japanese heading
  const sort = /\{\{\s*(?:kana-)?DEFAULTSORT\s*[:|]\s*([^{}|]+)\}\}/.exec(page);
  if (sort && spelled(sort[1].trim())) return sort[1].trim();
  return null;
}

/** Words from a `* [[word]]` list, one or several per line. */
function readList(body) {
  const words = [];
  for (const line of body) {
    if (!/^\*/.test(line.trim())) continue;
    const text = unlink(expandTemplates(line.replace(/^\*+/, ''), (name, args) => (name === 'ふりがな' ? args[0] : '')))
      // a note in brackets (when each word is used) is not a word, and may hold commas of its own
      .replace(/[（(][^）)]*[）)]/g, '');
    for (const word of text.split(/[、,，]/)) {
      const clean = word.trim();
      if (clean && clean.length <= 20 && !words.includes(clean)) words.push(clean);
    }
  }
  return words;
}

/** The senses under one part-of-speech heading. A line that is only a reading in brackets labels the lines below it. */
function readSenses(body, category, homonym, startAt) {
  const senses = [];
  let number = startAt;
  let reading = '';
  for (const raw of body) {
    const line = raw.trim();
    if (!line.startsWith('#')) continue;
    const depth = /^#+/.exec(line)[0].length;
    const text = line.slice(depth);
    // `#*` and `#:` are examples and quotations under a sense.
    if (/^[:*]/.test(text)) continue;
    const sense = readDefinition(text);
    const onlyReading = /^[（(]([^）)]+)[）)]$/.exec(sense.description);
    if (depth === 1 && onlyReading) { reading = onlyReading[1]; continue; }
    if (depth === 1 && !onlyReading) reading = '';
    if (!sense.description || sense.description.length < 2) continue;
    number += 1;
    senses.push({
      number,
      category,
      verbCategory: '',
      gender: '',
      usage: [homonym, depth > 1 ? reading : '', sense.usage].filter(Boolean).join('、'),
      description: sense.description,
      usageNotes: [],
      synonyms: [],
      antonyms: [],
    });
  }
  return senses;
}

/** The first plain paragraph of an etymology block. */
function readEtymology(body) {
  for (const raw of body) {
    const line = raw.replace(/^[#*:]+/, '').trim();
    if (!line || /^\{\{[^{}]*\}\}$/.test(line)) continue;
    const { description } = readDefinition(line);
    if (description.length > 1) return description.length > 240 ? `${description.slice(0, 239)}…` : description;
  }
  return '';
}

/**
 * The Japanese entries of a page: the etymology, one entry per part of speech
 * with its senses, the reading and the other spellings, and the page it points
 * to if it is only a pointer. Null if the page has no Japanese in it.
 *
 * Exported for the tests, which feed it wikitext rather than the network.
 */
export function readJapaneseEntry(wikitext) {
  const page = stripFiles(String(wikitext ?? ''));
  const found = japaneseSection(page);
  if (found === null) return null;

  const entries = [];
  let origin = '';
  let number = 0;
  let spellings = [];
  // The words a kana page holds (歯 and 葉 under は): with more than one, no single other spelling is the headword's.
  const homonyms = new Set();

  for (const block of blocks(found)) {
    const category = Object.hasOwn(PARTS_OF_SPEECH, block.name) ? PARTS_OF_SPEECH[block.name] : undefined;
    if (category !== undefined) {
      const senses = readSenses(block.body, category, block.label, number);
      number += senses.length;
      homonyms.add(block.label);
      if (!spellings.length) spellings = readSpellings(block.body);
      if (senses.length) entries.push({ category, gender: '', senses });
      continue;
    }
    const latest = entries[entries.length - 1]?.senses[0];
    if (ETYMOLOGY.has(block.name) && !origin) origin = readEtymology(block.body);
    if (SYNONYMS.has(block.name) && latest && !latest.synonyms.length) latest.synonyms = readList(block.body);
    if (ANTONYMS.has(block.name) && latest && !latest.antonyms.length) latest.antonyms = readList(block.body);
  }

  return {
    origin,
    entries,
    reading: readReading(found, page),
    spellings: homonyms.size > 1 ? [] : spellings,
    pointer: entries.length ? null : readPointer(found),
  };
}

// ---------------------------------------------------------------------------
// romaji
// ---------------------------------------------------------------------------

const KANA = {
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ', ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  sa: 'さ', shi: 'し', si: 'し', su: 'す', se: 'せ', so: 'そ', za: 'ざ', ji: 'じ', zi: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  ta: 'た', chi: 'ち', ti: 'ち', tsu: 'つ', tu: 'つ', te: 'て', to: 'と', da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', fu: 'ふ', hu: 'ふ', he: 'へ', ho: 'ほ', ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
  pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も', ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ', wa: 'わ', wo: 'を',
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ', gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  sha: 'しゃ', shu: 'しゅ', sho: 'しょ', sya: 'しゃ', syu: 'しゅ', syo: 'しょ', she: 'しぇ',
  ja: 'じゃ', ju: 'じゅ', jo: 'じょ', jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ', je: 'じぇ',
  cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ', tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ', che: 'ちぇ',
  nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ', hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ', bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
  pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ', mya: 'みゃ', myu: 'みゅ', myo: 'みょ', rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
  fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ',
};

const MACRONS = { ā: 'aa', ī: 'ii', ū: 'uu', ē: 'ei', ō: 'ou', â: 'aa', î: 'ii', û: 'uu', ê: 'ei', ô: 'ou' };

/**
 * Hepburn romaji (and the common Kunrei spellings) in hiragana, or null if any
 * of it is not romaji. A doubled consonant is a small っ; n before a consonant,
 * an apostrophe or the end is ん; macrons are long vowels.
 */
export function kanaFromRomaji(text) {
  let rest = String(text ?? '').trim().toLowerCase().replace(/[āīūēōâîûêô]/g, (c) => MACRONS[c]).replace(/[\s-]+/g, '');
  if (!rest || !/^[a-z']+$/.test(rest)) return null;
  let out = '';
  while (rest) {
    if (rest[0] === "'") { rest = rest.slice(1); continue; }
    // ん: n' , nn before a consonant or the end, n before a consonant (not y) or the end
    if (rest[0] === 'n' && (rest.length === 1 || rest[1] === "'" || !/[aiueoy]/.test(rest[1]))) {
      out += 'ん';
      rest = rest.slice(rest[1] === 'n' && !/[aiueoy]/.test(rest[2] ?? '') ? 2 : 1);
      continue;
    }
    // っ: a doubled consonant, and the t of tch
    if ((rest[0] === rest[1] && !/[aiueon]/.test(rest[0])) || rest.startsWith('tch')) {
      out += 'っ';
      rest = rest.slice(1);
      continue;
    }
    const syllable = [3, 2, 1].map((size) => rest.slice(0, size)).find((piece) => KANA[piece]);
    if (!syllable) return null;
    out += KANA[syllable];
    rest = rest.slice(syllable.length);
  }
  return out;
}

// ---------------------------------------------------------------------------
// lookup
// ---------------------------------------------------------------------------

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

async function wiki(params, attempt = 0) {
  const url = new URL(WIKTIONARY_JA);
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  url.searchParams.set('origin', '*');
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);

  // The same queue as the other Wiktionaries and the corpus: Wikimedia limits by address across all its wikis.
  const response = await throttle('wikimedia', 180, () => fetch(url, {
    headers: { accept: 'application/json', 'user-agent': USER_AGENT },
    signal: AbortSignal.timeout(15000),
  }));

  if (response.status === 429 || response.status >= 500) {
    if (attempt < 2) {
      await wait(700 * (attempt + 1));
      return wiki(params, attempt + 1);
    }
    if (response.status === 429) {
      const error = new Error('辞書への問い合わせが多すぎます。少ししてから、もう一度お試しください。');
      error.status = 429;
      throw error;
    }
  }

  if (!response.ok) throw new Error(`ウィクショナリーの応答: ${response.status}`);
  return response.json();
}

/** The Japanese entry of one page (redirects followed), or null. */
async function readPage(title) {
  const body = await wiki({
    action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', titles: title,
  });
  if (body.error) throw new Error(body.error.info || 'ウィクショナリーが要求を断りました。');
  const page = body.query?.pages?.[0];
  const wikitext = page?.revisions?.[0]?.slots?.main?.content;
  if (!wikitext) return null;
  const entry = readJapaneseEntry(wikitext);
  return entry ? { title: page.title, ...entry } : null;
}

/** Words to offer when the one asked for is not there. */
async function suggestions(word) {
  try {
    const body = await wiki({ action: 'opensearch', search: word, limit: '6', namespace: '0' });
    return (body?.[1] || []).filter((item) => item !== word).slice(0, 5);
  } catch {
    return [];
  }
}

/**
 * The entry for a page, following one pointer (食べる → たべる). The word keeps
 * the spelling that was asked for; `alt` is the other way it is written: the
 * reading under a kanji headword, the kanji under a kana one.
 */
async function entryFor(title) {
  let page = await readPage(title);
  if (!page) return null;
  let reading = page.reading;
  if (!page.entries.length && page.pointer && page.pointer !== title) {
    const target = await readPage(page.pointer);
    if (!target?.entries.length) return null;
    reading = page.pointer;
    page = { ...target, title: page.title };
  }
  if (!page.entries.length) return null;

  const kana = /^[぀-ヿー]+$/.test(page.title);
  const alt = kana
    ? page.spellings.filter((form) => form !== page.title).join('、')
    : (reading && reading !== page.title ? reading : '');
  return {
    word: page.title,
    origin: page.origin,
    entries: page.entries,
    alt,
  };
}

/**
 * Look a Japanese word up.
 * @returns {Promise<{found: boolean, word?: string, entries?: Array, origin?: string, alt?: string, suggestions?: string[], corrected?: {from: string, to: string}}>}
 */
export async function fetchJapanese(word) {
  const direct = await entryFor(word);
  if (direct) return { found: true, ...direct };

  // Romaji: neko is ねこ.
  const kana = kanaFromRomaji(word);
  if (kana && kana !== word) {
    const spelled = await entryFor(kana);
    if (spelled) return { found: true, ...spelled, corrected: { from: word, to: kana } };
  }

  return { found: false, suggestions: await suggestions(kana || word) };
}

export const WIKTIONARY_JA_CREDIT = {
  name: 'ウィクショナリー日本語版',
  url: 'https://ja.wiktionary.org',
  licence: 'CC BY-SA',
};

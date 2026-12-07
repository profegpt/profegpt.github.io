/**
 * Intent routing, Japanese side.
 *
 * The routing is shared with the other tutors; these checks prove the Japanese
 * pack drives it correctly: questions with no spaces in them, patterns matched
 * on the NFD-folded question, grammar keywords found inside a sentence, and no
 * conjugation engine behind it. The network is replaced by a recorder, so the
 * dictionary and the translator answer with whatever they were asked.
 */

// lib/study.js reads the page's location when it loads, and the tests run in Node.
globalThis.window ??= { location: { pathname: '/ja' } };
globalThis.document ??= { documentElement: { dataset: {} } };

const calls = [];
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  calls.push({ url: u, body: init.body ? String(init.body) : '' });
  if (u.includes('/api/dictionary')) {
    const word = new URL(u, 'http://x').searchParams.get('word').normalize('NFC');
    return {
      ok: true,
      status: 200,
      json: async () => ({ word, entries: [{ origin: '', senses: [{ number: 1, category: 'noun', description: `${word}の意味`, synonyms: [] }] }], examples: {} }),
    };
  }
  if (u.includes('/api/translate')) return { ok: true, status: 200, json: async () => ({ translation: '疲れた', engine: 'DeepL' }) };
  return { ok: true, status: 200, json: async () => ({}) };
};

const { answer, detectLanguage, getFormIndex, activePack, freshExamples } = await import('../public/js/lib/tutor.js');
const { PACK } = await import('../public/js/lib/tutor-ja.js');
const { TOPICS } = await import('../public/js/data/grammar-ja.js');

let checked = 0;
const failures = [];
function ok(name, condition, detail = '') {
  checked += 1;
  if (!condition) failures.push(`${name}${detail ? `\n    ${detail}` : ''}`);
}

const text = (blocks) => blocks.map((block) => (block.type === 'md' ? block.text : JSON.stringify(block))).join('\n');
const ja = async (question, options = {}) => {
  calls.length = 0;
  const result = await answer(question, { study: 'ja', ...options });
  const dict = calls.find((call) => call.url.includes('/api/dictionary'));
  const trans = calls.find((call) => call.url.includes('/api/translate'));
  return {
    ...result,
    looked: dict ? new URL(dict.url, 'http://x').searchParams.get('word').normalize('NFC') : null,
    sent: trans ? JSON.parse(trans.body) : null,
  };
};
const titleOf = (result) => (/^### (.+)$/m.exec(text(result.blocks)) || [])[1] ?? null;

// --- the pack is wired ------------------------------------------------------------------------------------------
ok('the router holds the Japanese pack', activePack('ja') === PACK && PACK.code === 'ja');
ok('there is no conjugation engine', PACK.conjugate('食べる').ok === false && PACK.KNOWN_VERBS.size === 0);
ok('the form index is empty', getFormIndex('ja').size === 0);
ok('every topic has both languages', TOPICS.every((topic) => topic.title.ja && topic.title.en && topic.body.ja && topic.body.en));
ok('no em dash or middle dot in any topic', TOPICS.every((topic) => !/[—·]/.test(JSON.stringify(topic))));

// --- language detection ---------------------------------------------------------------------------------------
ok('detects Japanese', detectLanguage('猫ってどういう意味', null, 'ja') === 'ja');
ok('detects English around a Japanese word', detectLanguage('what does 一期一会 mean', null, 'ja') === 'en');
ok('detects English', detectLanguage('how do you say I am tired in Japanese', null, 'ja') === 'en');
ok('detects Japanese around an English phrase', detectLanguage('「I\'m tired」は日本語で何と言いますか', null, 'ja') === 'ja');

// --- the dictionary -----------------------------------------------------------------------------------------------
for (const question of ['猫ってどういう意味', '猫はどういう意味ですか', '「猫」の意味は', '猫の意味', '猫とは', '猫って何', '猫は何ですか',
  'what does 猫 mean', 'meaning of 猫', 'define 猫', '猫']) {
  const result = await ja(question);
  ok(`"${question}" looks up 猫`, result.looked === '猫', `${result.looked}`);
}
const romaji = await ja('what does neko mean');
ok('romaji goes to the dictionary as typed (the server reads it)', romaji.looked === 'neko', romaji.looked);
const voiced = await ja('だるま');
// The chat folds with NFD, which splits だ in two; the dictionary route composes the word again before looking it up.
ok('a word with voiced kana reaches the dictionary', voiced.looked === 'だるま', voiced.looked);

// --- the translator -----------------------------------------------------------------------------------------------
for (const [question, phrase, from] of [
  ['「I\'m tired」は日本語で何と言いますか', 'I\'m tired', 'en'],
  ['I\'m tiredは日本語で何と言う', 'I\'m tired', 'en'],
  ['日本語で「I\'m tired」は何て言う', 'I\'m tired', 'en'],
  ['「疲れた」は英語で何と言う', '疲れた', 'ja'],
  ['疲れたを英語に訳して', '疲れた', 'ja'],
  ['how do you say I\'m tired in Japanese', 'I\'m tired', 'en'],
  ['how do you say «I\'m tired» in Japanese', 'I\'m tired', 'en'],
  ['I\'m tired in Japanese', 'I\'m tired', 'en'],
  ['how do you say 疲れた in English', '疲れた', 'ja'],
]) {
  const result = await ja(question);
  ok(`"${question}" translates ${phrase} from ${from}`, result.sent?.text === phrase && result.sent?.from === from, JSON.stringify(result.sent));
}

// --- grammar topics -----------------------------------------------------------------------------------------------
for (const [question, title] of [
  ['はとがの違い', 'はとがの違い'], ['は', 'はとがの違い'], ['wa vs ga', 'Wa vs. ga'], ['て形', 'て形'], ['て形の作り方', 'て形'],
  ['the te form', 'The te form'], ['敬語について教えてください', '敬語'], ['keigo', 'Keigo: honorific and humble speech'],
  ['counters', 'Counters'], ['助数詞', '助数詞'], ['ひらがなとカタカナ', 'ひらがな、カタカナ、漢字'], ['verb groups', 'Verb groups'],
  ['い形容詞とな形容詞', 'い形容詞とな形容詞'], ['word order', 'Word order'], ['こそあど', 'こそあど'], ['いるとある', 'いるとあるの違い'],
]) {
  const result = await ja(question);
  ok(`"${question}" is the note ${title}`, titleOf(result) === title, `${titleOf(result)}`);
}
// A short run of kana inside a sentence does not summon a note: です is in every polite question.
const plain = await ja('猫は好きですか');
ok('です inside a question is not the note on polite forms', titleOf(plain) !== 'ます形と辞書形', `${titleOf(plain)}`);

// --- what the side does not have ----------------------------------------------------------------------------------
for (const question of ['conjugate 食べる', '食べるの活用', '「行く」の活用形']) {
  const result = await ja(question);
  ok(`"${question}" says there are no tables, and gives the dictionary entry`,
    /活用表は、まだありません|no conjugation tables/.test(text(result.blocks)) && Boolean(result.looked) && !result.blocks.some((b) => b.type === 'table'),
    text(result.blocks).slice(0, 120));
}

// --- small talk, help, more senses --------------------------------------------------------------------------------
ok('こんにちは is a greeting', /何から始めましょうか/.test(text((await ja('こんにちは')).blocks)));
ok('ありがとう is thanked', /どういたしまして/.test(text((await ja('ありがとう')).blocks)));
ok('ヘルプ lists what Profe can do', /できることはこちらです/.test(text((await ja('ヘルプ')).blocks)));
ok('help in English too', /Here's what I can do/.test(text((await ja('help')).blocks)));
const more = await ja('ほかの意味を教えて', { context: { kind: 'dictionary', word: '猫', shown: 0 } });
ok('ほかの意味を教えて carries on with the last word', more.looked === '猫', more.looked);
const which = await ja('ほかの意味を教えて');
ok('with no word yet, it asks which', /どの言葉ですか/.test(text(which.blocks)));

// --- fresh examples -----------------------------------------------------------------------------------------------
const examples = freshExamples('ja', 'ja', 4);
ok('fresh examples for a side with no verbs', examples.length === 4, JSON.stringify(examples));
ok('and in English', freshExamples('ja', 'en', 4).length === 4);
ok('no quotation marks in them', examples.every((example) => !/["“”「」]/.test(example)), JSON.stringify(examples));

if (failures.length) {
  console.error(`\n✗ ${failures.length} of ${checked} Japanese tutor checks failed:\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`✓ all ${checked} Japanese tutor checks passed`);

/**
 * Every way of asking: the same few questions put in as many shapes as people use, in the language studied and in
 * English, each checked for what the tutor reached for (a conjugation table, the dictionary, the translator, a
 * grammar topic) and for which word it took. The network is replaced by a recorder.
 *
 *   node test/phrasings.test.js
 */
import { answer } from '../public/js/lib/tutor.js';

const calls = [];
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  calls.push({ url: u, body: init.body ? String(init.body) : '' });
  if (u.includes('/api/dictionary')) {
    const word = new URL(u, 'http://x').searchParams.get('word');
    return { ok: true, status: 200, json: async () => ({ word, entries: [{ senses: [{ definition: `meaning of ${word}` }] }], examples: {} }) };
  }
  if (u.includes('/api/translate')) {
    return { ok: true, status: 200, json: async () => ({ translation: 'TRADUCCIÓN', engine: 'X' }) };
  }
  return { ok: true, status: 200, json: async () => ({}) };
};

const text = (blocks) => JSON.stringify(blocks);
async function kind(question, study, language) {
  calls.length = 0;
  const result = await answer(question, { study, language, force: true });
  const blocks = result.blocks || [];
  const dict = calls.find((c) => c.url.includes('/api/dictionary'));
  const trans = calls.find((c) => c.url.includes('/api/translate'));
  const table = blocks.some((b) => b.type === 'table' || b.type === 'conjugation' || b.type === 'forms');
  return {
    table, dict: dict ? new URL(dict.url, 'http://x').searchParams.get('word') : null,
    trans: trans ? JSON.parse(trans.body || '{}').text : null,
    topic: blocks.some((b) => b.type === 'topic' || b.type === 'grammar') || /"type":"md"/.test(text(blocks)) && !table && !dict && !trans,
    miss: /suggestions/.test(text(blocks)) && !table && !dict && !trans,
    raw: text(blocks).slice(0, 140),
  };
}

const cases = [];
const add = (study, language, expect, target, list) => list.forEach((q) => cases.push({ study, language, expect, target, q }));

// --- Spanish, asked in Spanish and in English ---------------------------------------------------------------------
const V = 'hablar';
add('es', 'es', 'table', V, [
  `conjuga ${V}`, `conjugar ${V}`, `conjugación de ${V}`, `la conjugación de ${V}`, `cómo se conjuga ${V}`, `como se conjuga ${V}`,
  `conjuga el verbo ${V}`, `el verbo ${V}`, `${V} conjugado`, `${V} en presente`, `${V} en subjuntivo`, `${V} en pretérito`,
  `formas de ${V}`, `tabla de ${V}`, `dame la conjugación de ${V}`, `quiero conjugar ${V}`, `me ayudas a conjugar ${V}`,
  `puedes conjugar ${V}`, `conjúgame ${V}`, `conjugame ${V}`, `${V} conjugación`, `presente de ${V}`, `subjuntivo de ${V}`,
  `¿cómo se conjuga ${V}?`, `Conjuga ${V}.`, `CONJUGA ${V.toUpperCase()}`,
]);
add('es', 'en', 'table', V, [
  `conjugate ${V}`, `how do you conjugate ${V}`, `how do I conjugate ${V}`, `${V} conjugation`, `conjugation of ${V}`,
  `conjugations of ${V}`, `the verb ${V}`, `${V} in the preterite`, `${V} in the present`, `${V} in the subjunctive`,
  `can you conjugate ${V}`, `please conjugate ${V}`, `conjugate the verb ${V}`, `${V} forms`, `forms of ${V}`,
]);
const W = 'sobremesa';
add('es', 'es', 'dict', W, [
  `qué significa ${W}`, `que significa ${W}`, `¿qué significa ${W}?`, `qué quiere decir ${W}`, `significado de ${W}`,
  `el significado de ${W}`, `definición de ${W}`, `define ${W}`, `${W} significado`, `qué es ${W}`, `qué es una ${W}`,
  `explícame ${W}`, `explica ${W}`, `ayúdame a comprender ${W}`, `ayudame a entender ${W}`, `háblame de ${W}`,
  `dime qué significa ${W}`, `no entiendo ${W}`, `busca ${W}`, `busca ${W} en el diccionario`, `${W}?`, `${W}`,
]);
add('es', 'en', 'dict', W, [
  `what does ${W} mean`, `what does "${W}" mean`, `meaning of ${W}`, `define ${W}`, `definition of ${W}`, `${W} meaning`,
  `what is ${W}`, `what's ${W}`, `explain ${W}`, `help me understand ${W}`, `tell me about ${W}`, `I don't understand ${W}`,
  `look up ${W}`, `what is the meaning of ${W}`,
]);
add('es', 'es', 'dict', 'hablar', [`ayúdame a comprender hablar`, `ayudame a comprender hablar`, `ayúdame a entender el verbo hablar`]);
const P = 'I am tired';
add('es', 'es', 'trans', P, [
  `cómo se dice "${P}"`, `cómo se dice ${P}`, `cómo se dice "${P}" en español`, `como se dice ${P} en español`,
  `traduce "${P}"`, `traduce ${P}`, `traducción de "${P}"`, `cómo digo "${P}"`,
]);
add('es', 'en', 'trans', P, [
  `how do you say "${P}"`, `how do you say ${P} in Spanish`, `how do I say "${P}" in Spanish`, `translate "${P}"`,
  `translate ${P}`, `"${P}" in Spanish`, `what is "${P}" in Spanish`, `how would you say ${P}`, `say ${P} in Spanish`,
]);
add('es', 'es', 'topic', null, [
  'ser y estar', 'ser o estar', 'diferencia entre ser y estar', 'cuándo uso ser y cuándo estar', 'por y para', 'por o para',
  'el subjuntivo', 'cuándo se usa el subjuntivo', 'pretérito e imperfecto', 'gustar', 'cómo funciona gustar',
]);
add('es', 'en', 'topic', null, [
  'ser vs estar', 'when do I use ser or estar', 'por vs para', 'when do I use por or para', 'the subjunctive',
  'when is the subjunctive used', 'preterite vs imperfect', 'how does gustar work',
]);


// --- the other languages, asked in their own words and in English --------------------------------------------------
const OTHER = {
  fr: { verb: 'parler', word: 'flâner', lang: 'french',
    table: ['conjugue parler', 'conjugaison de parler', 'conjuguer parler', 'comment conjuguer parler', 'parler au présent', 'le verbe parler'],
    dict: ['que veut dire flâner', 'que signifie flâner', 'qu\'est-ce que veut dire flâner', 'explique-moi flâner', 'parle-moi de flâner', 'je ne comprends pas flâner', 'cherche flâner', 'flâner signification'],
    trans: ['comment dit-on "I am tired"', 'comment dire "I am tired"', 'traduis "I am tired"'] },
  it: { verb: 'parlare', word: 'magari', lang: 'italian',
    table: ['coniuga parlare', 'coniugazione di parlare', 'coniugare parlare', 'parlare al presente', 'il verbo parlare'],
    dict: ['cosa significa magari', 'che cosa significa magari', 'cosa vuol dire magari', 'spiegami magari', 'parlami di magari', 'non capisco magari', 'cerca magari', 'magari significato'],
    trans: ['come si dice "I am tired"', 'come dico "I am tired"', 'traduci "I am tired"'] },
  pt: { verb: 'falar', word: 'saudade', lang: 'portuguese',
    table: ['conjuga falar', 'conjugação de falar', 'conjugar falar', 'falar no presente', 'o verbo falar'],
    dict: ['o que significa saudade', 'o que quer dizer saudade', 'explica-me saudade', 'fala-me de saudade', 'não entendo saudade', 'procura saudade', 'saudade significado'],
    trans: ['como se diz "I am tired"', 'como digo "I am tired"', 'traduza "I am tired"'] },
  de: { verb: 'sprechen', word: 'Fernweh', lang: 'german',
    table: ['konjugiere sprechen', 'konjugation von sprechen', 'sprechen im präsens', 'das verb sprechen'],
    dict: ['was bedeutet Fernweh', 'was heißt Fernweh', 'erklär mir Fernweh', 'erzähl mir von Fernweh', 'ich verstehe nicht Fernweh', 'suche Fernweh', 'Fernweh Bedeutung'],
    trans: ['wie sagt man "I am tired"', 'wie sage ich "I am tired"', 'übersetze "I am tired"'] },
  nl: { verb: 'praten', word: 'gezellig', lang: 'dutch',
    table: ['vervoeg praten', 'vervoeging van praten', 'praten in de tegenwoordige tijd', 'het werkwoord praten'],
    dict: ['wat betekent gezellig', 'wat wil zeggen gezellig', 'leg uit gezellig', 'vertel me over gezellig', 'ik begrijp niet gezellig', 'zoek gezellig', 'gezellig betekenis'],
    trans: ['hoe zeg je "I am tired"', 'hoe zeg ik "I am tired"', 'vertaal "I am tired"'] },
};
for (const [study, o] of Object.entries(OTHER)) {
  add(study, study, 'table', o.verb, o.table);
  add(study, study, 'dict', o.word, o.dict);
  add(study, study, 'trans', 'I am tired', o.trans);
  add(study, 'en', 'table', o.verb, [`conjugate ${o.verb}`, `how do you conjugate ${o.verb}`, `${o.verb} conjugation`, `the verb ${o.verb}`]);
  add(study, 'en', 'dict', o.word, [`what does ${o.word} mean`, `meaning of ${o.word}`, `what is ${o.word}`, `what's ${o.word}`, `explain ${o.word}`, `tell me about ${o.word}`, `look up ${o.word}`, `help me understand ${o.word}`]);
  add(study, 'en', 'trans', 'I am tired', [`how do you say "I am tired" in ${o.lang}`, `translate "I am tired"`, `what is "I am tired" in ${o.lang}`]);
}

// --- Japanese: no conjugation tables, and questions with no spaces in them -----------------------------------------
add('ja', 'ja', 'dict', '猫', ['猫ってどういう意味', '猫はどういう意味ですか', '「猫」の意味は', '猫の意味', '猫とは', '猫って何', '猫は何ですか', '猫']);
add('ja', 'en', 'dict', '猫', ['what does 猫 mean', 'meaning of 猫', 'define 猫', 'help me understand 猫', 'look up 猫']);
add('ja', 'ja', 'trans', 'I am tired', ['「I am tired」は日本語で何と言いますか', 'I am tiredは日本語で何と言う', '日本語で「I am tired」は何て言う', '「I am tired」を日本語に訳して']);
add('ja', 'en', 'trans', 'I am tired', ['how do you say "I am tired" in Japanese', 'translate "I am tired"', 'what is "I am tired" in Japanese', '"I am tired" in Japanese']);
add('ja', 'ja', 'topic', null, ['はとがの違い', 'て形', 'て形の作り方', '敬語について教えてください', '助数詞', 'こそあど']);
add('ja', 'en', 'topic', null, ['wa vs ga', 'the te form', 'keigo', 'counters', 'verb groups', 'word order']);

const failures = [];
for (const c of cases) {
  const k = await kind(c.q, c.study, c.language);
  const fold = (s) => String(s ?? '').toLowerCase();
  let ok;
  if (c.expect === 'table') ok = k.table;
  else if (c.expect === 'dict') ok = fold(k.dict) === fold(c.target);
  else if (c.expect === 'trans') ok = fold(k.trans).replace(/["“”]/g, '') === fold(c.target);
  else ok = !k.miss && !k.table && !k.dict && !k.trans;
  if (!ok) failures.push(`[${c.study}/${c.language}] ${c.expect.padEnd(5)} "${c.q}"  -> table:${k.table} dict:${k.dict} trans:${k.trans} miss:${k.miss}`);
}
console.log(`${cases.length - failures.length}/${cases.length} phrasings understood`);
if (failures.length) { console.log(failures.join('\n')); process.exit(1); }

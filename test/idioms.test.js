/**
 * Idioms are paired with their equivalents, not flattened into plain language.
 */
const {
  findIdioms, IDIOM_COUNT, IDIOM_COUNTS, alreadyIdiomatic, idiomSignature, wantsProgressive,
} = await import('../server/idioms.js');

let checked = 0;
const failures = [];
function ok(name, condition, detail = '') {
  checked += 1;
  if (!condition) failures.push(`${name}${detail ? `\n    ${detail}` : ''}`);
}

ok('there is a table to search', IDIOM_COUNT >= 20, `${IDIOM_COUNT} entries`);

// --- an idiom maps to an idiom, not to a paraphrase -----------------------
let found = findIdioms('it cost me an arm and a leg', 'en', 'es');
ok('the English idiom is recognised', found.length === 1, JSON.stringify(found));
ok('and pairs with the Spanish idiom', found[0].say === 'costó un ojo de la cara', found[0]?.say);
ok('not with a flat paraphrase', !/mucho dinero|muy caro$/.test(found[0].say), found[0]?.say);
ok('and carries the plain meaning as a note',
  /expensive/.test(found[0].meaning.en), JSON.stringify(found[0]?.meaning));

// --- found inside a sentence ----------------------------------------------
found = findIdioms('the tickets cost an arm and a leg, sadly', 'en', 'es');
ok('an idiom inside a sentence is found', found.length === 1, JSON.stringify(found));

// --- the longest phrasing wins --------------------------------------------
found = findIdioms('she was pulling my leg the whole time', 'en', 'es');
ok('a phrasing variant is matched', found[0]?.say === 'tomar el pelo a alguien', found[0]?.say);

// --- Spanish source --------------------------------------------------------
found = findIdioms('me costó un ojo de la cara', 'es', 'en');
ok('a Spanish idiom is recognised', found.length === 1, JSON.stringify(found));
ok('and pairs with the English idiom',
  found[0].say === 'it cost an arm and a leg', found[0]?.say);

found = findIdioms('vamos a estirar la pata algún día', 'es', 'en');
ok('another Spanish idiom is found', found[0]?.say === 'to kick the bucket', found[0]?.say);

// --- accents and case are not required ------------------------------------
ok('matching ignores accents', findIdioms('llover a cantaros', 'es', 'en').length === 1);
ok('matching ignores case', findIdioms('IT COST AN ARM AND A LEG', 'en', 'es').length === 1);

// --- ordinary text matches nothing ----------------------------------------
ok('plain text has no idioms', findIdioms('the dog sleeps in the garden', 'en', 'es').length === 0);
ok('and neither does plain Spanish', findIdioms('el perro duerme en el jardín', 'es', 'en').length === 0);

// --- direction matters -----------------------------------------------------
ok('an English phrasing is not matched when reading Spanish',
  findIdioms('it cost an arm and a leg', 'es', 'en').length === 0);

// --- no more than two per translation -------------------------------------
const many = findIdioms('it was a piece of cake and it cost an arm and a leg and we killed two birds with one stone', 'en', 'es');
ok('at most two idioms are annotated', many.length <= 2, `${many.length}`);

// --- every entry is complete ----------------------------------------------
const table = findIdioms('', 'en', 'es');
ok('an empty string finds nothing', table.length === 0);

// --- an idiom the engine already got right is left alone -------------------
// The stored form is a citation — *llueve a cántaros*, third person present. An
// engine that produced the idiom in some other inflection has got it right, and
// pasting the citation form over it yields "está llueve a cántaros", which is
// worse than the literal rendering the feature exists to repair.
for (const [translated, say, expected, why] of [
  ['está lloviendo a cántaros', 'llueve a cántaros', true, 'same idiom, different inflection'],
  ['llueve a cántaros', 'llueve a cántaros', true, 'exactly the stored form'],
  ['Está lloviendo gatos y perros', 'llueve a cántaros', false, 'word for word — needs repair'],
  ['costó un brazo y una pierna', 'costó un ojo de la cara', false, 'word for word'],
  ['me costó un ojo de la cara', 'costó un ojo de la cara', true, 'idiom present, extra pronoun'],
  ['es pan comido', 'pan comido', true, 'a two-word idiom keeps both words'],
  ['fue muy fácil', 'pan comido', false, 'a paraphrase is not the idiom'],
  // French citation forms open with a pronoun, so dropping one word still
  // leaves an inflected verb — the tail has to be checked as well.
  ['coûtait les yeux de la tête', 'ça a coûté les yeux de la tête', true, 'French, imperfect'],
  ['ça a coûté un bras et une jambe', 'ça a coûté les yeux de la tête', false, 'French, word for word'],
  ['il a cassé sa pipe', 'casser sa pipe', true, 'French, conjugated'],
  ['il a donné un coup de pied dans le seau', 'casser sa pipe', false, 'French, word for word'],
]) {
  ok(`"${translated}" ${expected ? 'is' : 'is not'} already idiomatic (${why})`,
    alreadyIdiomatic(translated, say) === expected);
}

ok('a signature drops the verb where the verb leads', idiomSignature('llueve a cántaros').includes('a cantaros'));
ok('and keeps both words of a two-word idiom', idiomSignature('pan comido').includes('pan comido'));
ok('a signature ignores accents', alreadyIdiomatic('LLUEVE A CANTAROS', 'llueve a cántaros'));

// --- Italian ---------------------------------------------------------------
ok('there is an Italian table', IDIOM_COUNTS.it >= 20, `${IDIOM_COUNTS.it} entries`);

// --- Japanese: no word boundaries, and kana and kanji survive folding -------------------------------------------
ok('there is a Japanese table', IDIOM_COUNTS.ja >= 20, `${IDIOM_COUNTS.ja} entries`);
found = findIdioms('That test was a piece of cake.', 'en', 'ja');
ok('an English idiom pairs with the Japanese one', found[0]?.say === '朝飯前', found[0]?.say);
found = findIdioms('あの試験は朝飯前だった。', 'ja', 'en');
ok('a Japanese idiom is found inside a sentence with no spaces', found[0]?.say === 'a piece of cake', JSON.stringify(found));
ok('plain Japanese has no idioms', findIdioms('今日はいい天気ですね。', 'ja', 'en').length === 0);
ok('a Japanese idiom with voiced kana is found', findIdioms('それは豚に真珠だ', 'ja', 'en')[0]?.say === 'pearls before swine');
ok('Japanese already idiomatic is left alone', alreadyIdiomatic('あの試験は朝飯前でした。', '朝飯前'));
ok('Japanese without the idiom is not', !alreadyIdiomatic('あの試験はとても簡単でした。', '朝飯前'));

found = findIdioms('it cost me an arm and a leg', 'en', 'it');
ok('an English idiom pairs with the Italian idiom',
  found[0]?.say === 'è costato un occhio della testa', found[0]?.say);
ok('and carries the meaning in Italian too', /carissimo/.test(found[0]?.meaning.it), JSON.stringify(found[0]?.meaning));

found = findIdioms('break a leg tonight!', 'en', 'it');
ok('break a leg is in bocca al lupo', found[0]?.say === 'in bocca al lupo!', found[0]?.say);

found = findIdioms('così ho fatto: prendere due piccioni con una fava', 'it', 'en');
ok('an Italian idiom is recognised', found[0]?.say === 'kill two birds with one stone', found[0]?.say);
found = findIdioms('lo vedo ogni morte di papa', 'it', 'en');
ok('another Italian idiom is found', found[0]?.say === 'once in a blue moon', found[0]?.say);

ok('Italian matching ignores accents', findIdioms('per me e arabo', 'it', 'en').length === 1);
ok('plain Italian has no idioms', findIdioms('il cane dorme in giardino', 'it', 'en').length === 0);
ok('an English phrasing is not matched when reading Italian',
  findIdioms('it cost an arm and a leg', 'it', 'en').length === 0);
ok('the Spanish table is not used for Italian',
  findIdioms('llover a cántaros', 'it', 'en').length === 0);

found = findIdioms("it's raining cats and dogs", 'en', 'it');
ok('the rain idiom has an Italian progressive form', found[0]?.progressive === 'piovendo a catinelle', found[0]?.progressive);

for (const [before, expected, why] of [
  ['sta', true, 'stare, third person'],
  ['Stava', true, 'imperfect, any case'],
  ['mi stai', true, 'with a clitic in front'],
  ['questa', false, '"sta" inside another word'],
  ['è', false, 'essere is not the progressive auxiliary'],
]) {
  ok(`"${before}" ${expected ? 'wants' : 'does not want'} the Italian progressive (${why})`,
    wantsProgressive(before, 'it') === expected);
}

for (const [translated, say, expected, why] of [
  ['sta piovendo a catinelle', 'piove a catinelle', true, 'Italian, progressive'],
  ['piovono cani e gatti', 'piove a catinelle', false, 'Italian, word for word'],
  ['costava un occhio della testa', 'è costato un occhio della testa', true, 'Italian, imperfect'],
  ['è costato un braccio e una gamba', 'è costato un occhio della testa', false, 'Italian, word for word'],
  ['ha tirato le cuoia', 'tirare le cuoia', true, 'Italian, conjugated'],
  ['ha preso a calci il secchio', 'tirare le cuoia', false, 'Italian, word for word'],
]) {
  ok(`"${translated}" ${expected ? 'is' : 'is not'} already idiomatic (${why})`,
    alreadyIdiomatic(translated, say) === expected);
}

// --- German -----------------------------------------------------------------
found = findIdioms('the tickets cost an arm and a leg', 'en', 'de');
ok('an English idiom pairs with the German one', found[0]?.say === 'es hat ein Vermögen gekostet', found[0]?.say);
ok('and carries its core, the words that never move', found[0]?.core === 'ein vermögen', found[0]?.core);
found = findIdioms('ich verstehe nur Bahnhof', 'de', 'en');
ok('a German idiom is recognised', found[0]?.say === "it's all Greek to me", found[0]?.say);
ok('German matching ignores umlauts', findIdioms('Es regnet in Stromen', 'de', 'en').length === 1);
ok('plain German has no idioms', findIdioms('der Hund schläft im Garten', 'de', 'en').length === 0);
ok('the Spanish table is not used for German', findIdioms('llover a cántaros', 'de', 'en').length === 0);
found = findIdioms('dat kost een rib uit mijn lijf', 'de', 'en');
ok('nor the Dutch one', found.length === 0);
ok('ß folds to ss', alreadyIdiomatic('er heisst Max', 'er heißt Max'));

for (const [translated, say, core, expected, why] of [
  ['Das kostete ein Vermögen.', 'es hat ein Vermögen gekostet', 'ein vermögen', true, 'German, main clause, other tense'],
  ['weil es ein Vermögen kostet', 'es hat ein Vermögen gekostet', 'ein vermögen', true, 'German, verb last'],
  ['Es kostete einen Arm und ein Bein.', 'es hat ein Vermögen gekostet', 'ein vermögen', false, 'German, word for word'],
  ['Du hast den Nagel auf den Kopf getroffen.', 'den Nagel auf den Kopf treffen', 'nagel auf den kopf', true, 'German, participle at the end'],
  ['Er hat den Eimer getreten.', 'den Löffel abgeben', 'den löffel', false, 'German, word for word'],
  ['Das Schaf steht im Garten.', 'nun kommt der Aap aus dem Ärmel', 'aap', false, 'the core is matched on word boundaries'],
]) {
  ok(`"${translated}" ${expected ? 'is' : 'is not'} already idiomatic (${why})`,
    alreadyIdiomatic(translated, say, core) === expected);
}

// --- Portuguese -------------------------------------------------------------
found = findIdioms('it cost me an arm and a leg', 'en', 'pt');
ok('an English idiom pairs with the Portuguese one', found[0]?.say === 'custou os olhos da cara', found[0]?.say);
ok('and carries its meaning in Portuguese', /caríssimo/.test(found[0]?.meaning?.pt ?? ''));
found = findIdioms("it's raining cats and dogs", 'en', 'pt');
ok('the rain idiom has a Portuguese progressive form, with its a', found[0]?.progressive === 'a chover a potes', found[0]?.progressive);
found = findIdioms('ela fala pelos cotovelos', 'pt', 'en');
ok('a Portuguese idiom is recognised', found[0]?.say === 'nineteen to the dozen', found[0]?.say);
ok('Portuguese matching ignores accents', findIdioms('esta a chover a potes', 'pt', 'en').length === 1);
ok('plain Portuguese has no idioms', findIdioms('o cão dorme no jardim', 'pt', 'en').length === 0);
ok('chicken soup is not the idiom', findIdioms('comi canja de galinha', 'pt', 'en').length === 0);
ok('the Italian table is not used for Portuguese', findIdioms('piove a catinelle', 'pt', 'en').length === 0);

for (const [before, expected, why] of [
  ['está', true, 'estar, third person'],
  ['está a', true, 'with the European a already written'],
  ['Estava', true, 'imperfect, any case'],
  ['esta', false, 'the demonstrative, no accent'],
  ['nesta', false, '"esta" inside another word'],
  ['é', false, 'ser is not the progressive auxiliary'],
]) {
  ok(`"${before}" ${expected ? 'wants' : 'does not want'} the Portuguese progressive (${why})`,
    wantsProgressive(before, 'pt') === expected);
}

for (const [translated, say, expected, why] of [
  ['Está a chover a potes', 'chove a potes', true, 'Portuguese, progressive'],
  ['Está a chover cães e gatos', 'chove a potes', false, 'Portuguese, word for word'],
  ['Custou-me os olhos da cara', 'custou os olhos da cara', true, 'Portuguese, with a clitic'],
  ['Ela não tem papas na língua', 'não ter papas na língua', true, 'Portuguese, conjugated'],
  ['Ela está de mau humor', 'com os azeites', false, 'Portuguese, word for word'],
]) {
  ok(`"${translated}" ${expected ? 'is' : 'is not'} already idiomatic (${why})`,
    alreadyIdiomatic(translated, say) === expected);
}

if (failures.length) {
  console.error(`\n✗ ${failures.length} of ${checked} idiom checks failed:\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`✓ all ${checked} idiom checks passed`);

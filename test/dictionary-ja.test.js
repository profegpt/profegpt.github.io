/**
 * The Japanese Wiktionary's markup is read into the same shape as the other entries, and romaji is read as kana.
 * Fixtures are trimmed copies of real pages; nothing here touches the network.
 */
const { readJapaneseEntry, kanaFromRomaji } = await import('../server/dictionary-ja.js');

let checked = 0;
const failures = [];
function ok(name, condition, detail = '') {
  checked += 1;
  if (!condition) failures.push(`${name}${detail ? `\n    ${detail}` : ''}`);
}

const LEFTOVER = /\[\[|\]\]|\{\{|\}\}|''|File:|thumb|<ref|&nbsp;/;
const senses = (entry) => entry.entries.flatMap((item) => item.senses);
const everyText = (entry) => senses(entry)
  .flatMap((sense) => [sense.description, sense.usage, ...sense.synonyms, ...sense.antonyms])
  .concat(entry.origin);

// --- たべる: a kana page, the verb, its kanji in {{ja-verb}}, an etymology, a tagged sense, examples to skip -------
const TABERU = `{{kana-DEFAULTSORT}}
=={{L|ja}}==
==={{etym}}===
「[[あたえる]]」の尊敬語「[[たまふ]]」の異形「[[たぶ]]」に受身の助動詞「[[る]]」を付加した「'''たばる'''」より。
==={{pron}}===
{{ja-pron|acc=2|acc_ref=DJR4}}
==={{verb}}===
{{ja-verb|[[食]]べる}}
# 何かを、[[くち|口]]から[[かむ|嚙ん]]で[[のみこむ|飲み込む]]。'''{{おくりがな|食|う|くう}}'''の[[丁寧語]]
#* 今朝は食パンを2枚'''食べ'''た。
# [[生計]]を立てる。[[くらす]]。[[めし|飯]]を食う。
#* 今の仕事では、'''食べ'''ていけない。
#{{タグ|ja|俗語}}だます。
===={{conjug}}====
{{日本語下一段活用}}
===={{related}}====
* [[のむ]]
===={{trans}}====
{{trans-top|口から嚙んで飲み込む}}
*{{T|en}}: {{t|en|eat}}
{{trans-bottom}}
=={{L|ko}}==
==={{noun}}===
# 韓国語の何か。`;

const taberu = readJapaneseEntry(TABERU);
ok('たべる: read', taberu !== null);
ok('たべる: one verb entry', taberu.entries.length === 1 && taberu.entries[0].category === 'verb', JSON.stringify(taberu.entries.map((e) => e.category)));
ok('たべる: three senses, the examples skipped', senses(taberu).length === 3, JSON.stringify(senses(taberu).map((s) => s.description)));
ok('たべる: links read as their text', senses(taberu)[0].description === '何かを、口から嚙んで飲み込む。食うの丁寧語', senses(taberu)[0].description);
ok('たべる: a tag is a usage label, not part of the definition', senses(taberu)[2].usage === '俗語' && senses(taberu)[2].description === 'だます。', JSON.stringify(senses(taberu)[2]));
ok('たべる: the etymology is kept', /^「あたえる」の尊敬語/.test(taberu.origin), taberu.origin);
ok('たべる: the kanji spelling is read from {{ja-verb}}', taberu.spellings.join() === '食べる', JSON.stringify(taberu.spellings));
ok('たべる: no pointer', taberu.pointer === null);
ok('たべる: the Korean section is not read', !senses(taberu).some((s) => /韓国語/.test(s.description)));
ok('たべる: no markup left', everyText(taberu).every((text) => !LEFTOVER.test(text)), everyText(taberu).find((text) => LEFTOVER.test(text)));

// --- 食べる and 木漏れ日: pages that only point at the kana page --------------------------------------------------
const pointer = readJapaneseEntry(`{{kana-DEFAULTSORT|たべる}}
=={{L|ja}}==
==={{wago}}===
{{ja-wagokanji|たべる}}
#{{wagokanji of|たべる}}`);
ok('食べる: no senses of its own', pointer.entries.length === 0);
ok('食べる: points at たべる', pointer.pointer === 'たべる', pointer.pointer);
ok('食べる: its reading comes from the sort key', pointer.reading === 'たべる', pointer.reading);

const komorebi = readJapaneseEntry(`{{DEFAULTSORT:こもれひ こもれび}}
=={{ja}}==
[[Category:{{ja}}]]

===和語の漢字表記===
[[Category:{{ja}} 和語の漢字表記]]
'''{{l|ja|木}}{{l|ja|漏}}れ{{l|ja|日}}'''

# '''[[こもれび]]'''を参照。`);
ok('木漏れ日: "see こもれび" is a pointer', komorebi.pointer === 'こもれび', komorebi.pointer);
ok('木漏れ日: and not a sense', komorebi.entries.length === 0);

// --- 東京: a proper noun, readings that label the sub-senses below them, the reading from ja-pron ----------------
const tokyo = readJapaneseEntry(`{{kana-DEFAULTSORT|とうきょう}}
=={{L|ja}}==
[[Category:{{ja}}_都市名]]
{{wikipedia|東京}}
==={{pron}}===
{{ja-pron|とうきょう|acc=0|acc_ref=NHK}}
==={{name}}===
{{ja-name|[[とうきょう]]|とうけい|とんきん}}
#（とうきょう）[[日本]]の[[事実上]]の[[首都]]。
##[[東京都]]。47[[都道府県]]の一つ。
##{{w|東京駅}}。
#（とうけい）
##[[明治|明治期]]における首都東京の読みのひとつ。
===={{etym}}====
*[[京都]]に対して[[東]]にある[[京]]（[[都]]）であることから
===={{related}}====
*[[東京都]]`);
ok('東京: a proper noun', tokyo.entries[0]?.category === 'proper noun');
ok('東京: the reading from ja-pron', tokyo.reading === 'とうきょう', tokyo.reading);
ok('東京: a line that is only a reading is not a sense', !senses(tokyo).some((s) => s.description === '（とうけい）'));
ok('東京: it labels the senses under it', senses(tokyo).find((s) => /明治期/.test(s.description))?.usage === 'とうけい',
  JSON.stringify(senses(tokyo).map((s) => [s.usage, s.description])));
ok('東京: {{w|…}} keeps its text', senses(tokyo).some((s) => s.description === '東京駅。'));
ok('東京: the etymology from a list line', /^京都に対して東にある京/.test(tokyo.origin), tokyo.origin);
ok('東京: senses numbered down the entry', senses(tokyo).map((s) => s.number).join() === '1,2,3,4', senses(tokyo).map((s) => s.number).join());

// --- は: one kana page, several words; the heading's label tells them apart, and no single kanji is the spelling ---
const ha = readJapaneseEntry(`=={{L|ja}}==
==={{noun}}：歯===
{{ja-noun|歯}}
# 動物の[[口腔]]内にある[[咀嚼]]するための硬い[[器官]]。
=== {{noun}}：葉 ===
{{ja-noun|葉}}
#[[植物]]を[[構成]]する主要な[[器官]]の一つ。
==={{particle}}===
# 主題を表す。
===={{synonym}}====
* [[が]]（主格）、[[も]]`);
ok('は: three entries', ha.entries.length === 3, JSON.stringify(ha.entries.map((e) => e.category)));
ok('は: 歯 and 葉 are labelled', senses(ha)[0].usage === '歯' && senses(ha)[1].usage === '葉', JSON.stringify(senses(ha).map((s) => s.usage)));
ok('は: a particle', ha.entries[2].category === 'particle');
ok('は: no single other spelling', ha.spellings.length === 0, JSON.stringify(ha.spellings));
ok('は: synonyms go to the entry above, notes in brackets dropped', senses(ha)[2].synonyms.join() === 'が,も', JSON.stringify(senses(ha)[2].synonyms));

// --- a page with no Japanese, and a context template -------------------------------------------------------------
ok('a page with only another language is null', readJapaneseEntry('=={{L|en}}==\n==={{noun}}===\n# a thing') === null);
const arigatou = readJapaneseEntry(`=={{L|ja}}==
===感動詞===
{{ja-interj|有り難う|有難う}}
#{{context|colloquial|greeting|lang=ja}} [[感謝]]の意を表すときに用いる。`);
ok('ありがとう: a plain Japanese heading is a part of speech', arigatou.entries[0]?.category === 'interjection');
ok('ありがとう: English context labels in Japanese', senses(arigatou)[0]?.usage === '口語、挨拶', senses(arigatou)[0]?.usage);
ok('ありがとう: both spellings', arigatou.spellings.join() === '有り難う,有難う', JSON.stringify(arigatou.spellings));

// --- romaji -------------------------------------------------------------------------------------------------------
for (const [romaji, kana] of [
  ['neko', 'ねこ'], ['taberu', 'たべる'], ['arigatou', 'ありがとう'], ['kitte', 'きって'], ['matcha', 'まっちゃ'],
  ['shinbun', 'しんぶん'], ['onna', 'おんな'], ["kin'en", 'きんえん'], ['tōkyō', 'とうきょう'], ['kyou', 'きょう'],
  ['Sushi', 'すし'], ['tsunami', 'つなみ'], ['fuji san', 'ふじさん'],
]) {
  ok(`romaji ${romaji} is ${kana}`, kanaFromRomaji(romaji) === kana, String(kanaFromRomaji(romaji)));
}
for (const notRomaji of ['hello world!', 'café', '猫', 'xq', '']) {
  ok(`"${notRomaji}" is not romaji`, kanaFromRomaji(notRomaji) === null, String(kanaFromRomaji(notRomaji)));
}

if (failures.length) {
  console.error(`\n✗ ${failures.length} of ${checked} Japanese Wiktionary checks failed:\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`✓ all ${checked} Japanese Wiktionary checks passed`);

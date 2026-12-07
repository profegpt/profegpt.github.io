/**
 * Curated grammar explanations for the tutor, Japanese side.
 *
 * The same contract as the other grammar sets: each topic carries the words that
 * should summon it and a short explanation in both languages, so the tutor can
 * answer in whichever one it was asked. Bodies are markdown. Japanese examples
 * are in bold rather than in italics, which Japanese type does not have.
 *
 * Keywords are matched against the folded question. A Japanese keyword is found
 * anywhere in the question (there are no spaces to find it between), so the ones
 * that would turn up inside ordinary sentences (です, ない, これ) only match a
 * question that is nothing else: see keywordPattern in lib/tutor.js. Keywords
 * with kanji (敬語, て形, 助数詞) are specific enough to be found anywhere.
 *
 * Hand-written rather than generated, for the same reason as the other sets:
 * everything the tutor says about Japanese should be something a teacher would
 * sign off on.
 */

export const TOPICS = [
  {
    id: 'wa-ga',
    keywords: ['wa vs ga', 'wa or ga', 'wa and ga', 'ga vs wa', 'ga or wa', 'difference between wa and ga', 'topic marker',
      'subject marker', 'topic particle', 'subject particle', 'particle wa', 'particle ga', 'はとが', 'はとがの違い', 'は と が',
      'がとは', 'は vs が', 'は or が', 'は', 'が', '主題', '主語'],
    title: { ja: 'はとがの違い', en: 'Wa vs. ga' },
    body: {
      en: `**は** (written with the kana *ha*, said *wa*) marks the **topic**: what the sentence is about. **が** (*ga*) marks the **subject**: who or what does the action, picked out from everything else.

| sentence | feel |
| --- | --- |
| **私は**学生です。 | As for me, I'm a student. |
| **私が**行きます。 | I'm the one who will go. |

Rules of thumb:
- **New information takes が, known information takes は.** A question word is always new: **誰が**来ましたか。 (Who came?) The answer is new too: **田中さんが**来ました。 (Tanaka came.)
- **は sets up a topic and then says something about it:** 象**は**鼻**が**長い。 (Elephants have long trunks: as for elephants, the trunk is long.)
- **は contrasts:** 肉**は**食べますが、魚**は**食べません。 (Meat I eat, but fish I don't.)
- **Inside a clause that describes a noun, the subject takes が:** 私**が**作ったケーキ (the cake I made).
- **A few words take が for what English treats as the object:** 好き, 嫌い, 上手, 分かる, できる, ほしい: 猫**が**好きです。 (I like cats.)`,
      ja: `**主題**（何について話すか）を表すのが助詞**は**、**主語**（だれが、何が）を表すのが助詞**が**です。

| 例 | ニュアンス |
| --- | --- |
| **私は**学生です。 | 私について言えば、学生です。 |
| **私が**行きます。 | ほかの人ではなく、私が行きます。 |

目安:
- **新しい情報には助詞が、すでに分かっている情報には助詞はを使います。** 疑問詞はいつも新しい情報です: **誰が**来ましたか。答えも新しい情報です: **田中さんが**来ました。
- **話題を示してから、それについて説明します:** 象**は**鼻**が**長い。
- **対比を表すこともあります:** 肉**は**食べますが、魚**は**食べません。
- **名詞を説明する節の中では、主語に助詞がを使います:** 私**が**作ったケーキ
- **好き、嫌い、上手、分かる、できる、ほしいは、対象に助詞がをとります:** 猫**が**好きです。

助詞として使うとき、**は**の読みはわです。`,
    },
  },
  {
    id: 'particles',
    keywords: ['particles', 'particle', 'particle o', 'particle wo', 'particle ni', 'particle de', 'particle e', 'ni vs de',
      'ni or de', 'de vs ni', 'difference between ni and de', 'を', 'に', 'で', 'へ', 'にとで', 'にとでの違い', 'に と で',
      'で と に', 'へとに', '助詞', 'てにをは'],
    title: { ja: 'を、に、で、へ', en: 'The particles o, ni, de and e' },
    body: {
      en: `Particles come **after** the word they mark, the opposite of English prepositions.

| particle | marks | example |
| --- | --- | --- |
| **を** (*o*) | the direct object | パン**を**食べる (eat bread) |
| **に** (*ni*) | a time, a destination, where something is, who receives | 七時**に**起きる, 学校**に**行く, 東京**に**住む, 友達**に**あげる |
| **で** (*de*) | where an action happens, the means | 図書館**で**勉強する, バス**で**行く, 日本語**で**話す |
| **へ** (*e*) | the direction of movement | 日本**へ**行く (go towards Japan) |
| **と** (*to*) | and (between nouns), with | 猫**と**犬, 友達**と**行く |
| **の** (*no*) | possession, one noun describing another | 私**の**本, 日本**の**車 |

**に or で for a place?** に is where something *is* or *goes*; で is where something *happens*: 公園**に**いる (I'm in the park), 公園**で**遊ぶ (I play in the park).

**に or へ?** Both mark a destination: 学校**に**行く, 学校**へ**行く. へ stresses the direction, に the arrival.

The particle を is said *o*, and the particle へ is said *e*.`,
      ja: `助詞は、それが示す言葉の**あと**に置きます。

| 助詞 | 表すもの | 例 |
| --- | --- | --- |
| **を** | 動作の対象 | パン**を**食べる |
| **に** | 時間、行き先、存在する場所、受け取る人 | 七時**に**起きる、学校**に**行く、東京**に**住む、友達**に**あげる |
| **で** | 動作が行われる場所、手段 | 図書館**で**勉強する、バス**で**行く、日本語**で**話す |
| **へ** | 移動の方向 | 日本**へ**行く |
| **と** | 並列（名詞と名詞）、相手 | 猫**と**犬、友達**と**行く |
| **の** | 所有、名詞が名詞を説明する | 私**の**本、日本**の**車 |

**場所を表す助詞にと助詞で:** 助詞にが示すのはものが**ある**場所や**行く**場所、助詞でが示すのは動作が**行われる**場所です: 公園**に**いる、公園**で**遊ぶ。

**助詞にと助詞へ:** どちらも行き先を表します: 学校**に**行く、学校**へ**行く。助詞へは方向を、助詞には到着点を強く表します。

助詞として使うとき、**を**の読みはお、**へ**の読みはえです。`,
    },
  },
  {
    id: 'writing',
    keywords: ['hiragana', 'katakana', 'kanji', 'writing system', 'writing systems', 'japanese alphabet', 'alphabet', 'scripts',
      'furigana', 'romaji', 'kana', 'ひらがな', 'カタカナ', '漢字', 'ふりがな', 'ローマ字', '文字', 'かな'],
    title: { ja: 'ひらがな、カタカナ、漢字', en: 'Hiragana, katakana and kanji' },
    body: {
      en: `Japanese is written in three scripts at once, usually in the same sentence:

| script | used for | example |
| --- | --- | --- |
| **ひらがな** hiragana | grammatical endings, particles, words with no everyday kanji | 食べ**ます**, **は**, **きれい** |
| **カタカナ** katakana | words from other languages, foreign names, sound words, emphasis | **コーヒー**, **アメリカ**, **ニャー** |
| **漢字** kanji | the part of most nouns, verbs and adjectives that carries the meaning | **食**べる, **日本**, **大**きい |

私は毎朝コーヒーを飲みます。 (I drink coffee every morning.) mixes all three.

- Hiragana and katakana each have 46 basic characters, one for each syllable, and they stand for the same sounds.
- A kanji usually has more than one reading: 日 is *nichi* in 日本 and *hi* in 日の出 (sunrise). Schools teach 2,136 kanji for everyday use (the jōyō kanji).
- **Furigana** are small kana printed over a kanji to show how it is read.
- **Romaji** is Japanese in the Latin alphabet: *taberu*. The dictionary reads romaji too: type *neko* and it looks up ねこ.`,
      ja: `日本語は三種類の文字を、ふつうは同じ文の中で一緒に使って書きます。

| 文字 | 使い方 | 例 |
| --- | --- | --- |
| **ひらがな** | 活用語尾、助詞、ふだん漢字で書かない言葉 | 食べ**ます**、**は**、**きれい** |
| **カタカナ** | 外来語、外国の地名や人名、擬音語、強調 | **コーヒー**、**アメリカ**、**ニャー** |
| **漢字** | 名詞、動詞、形容詞の意味を表す部分 | **食**べる、**日本**、**大**きい |

私は毎朝コーヒーを飲みます。この文には三つの文字がすべて入っています。

- ひらがなとカタカナは、どちらも基本の文字が46あり、一字が一音を表します。
- 漢字には、ふつう読み方がいくつかあります。日の読みは、日本ではにち、日の出ではひです。学校では常用漢字2136字を習います。
- **ふりがな**は、漢字の読み方を示すために上に小さく書くかなです。
- **ローマ字**は日本語をラテン文字で書いたものです。この辞書はローマ字も読めます。nekoと入力すると、ねこを調べます。`,
    },
  },
  {
    id: 'verb-groups',
    keywords: ['verb groups', 'verb group', 'verb types', 'ru verbs', 'ru-verbs', 'u verbs', 'u-verbs', 'ichidan', 'godan',
      'irregular verbs', 'group 1 verbs', 'group 2 verbs', 'conjugation', 'conjugations', 'how do verbs work', 'japanese verbs',
      '動詞', '動詞のグループ', '五段動詞', '一段動詞', '五段', '一段', '活用', 'する', '来る'],
    title: { ja: '動詞のグループ', en: 'Verb groups' },
    body: {
      en: `Japanese verbs do not change for *I*, *you* or *they*: 食べる is *I eat*, *you eat* and *they eat*. What changes is the ending, for tense, politeness, the negative and much more, and how it changes depends on the verb's group.

| group | dictionary form | how to spot it | masu form |
| --- | --- | --- | --- |
| **ru-verbs** (一段, ichidan) | 食べる, 見る | end in -iru or -eru; the る comes off | 食べ**ます**, 見**ます** |
| **u-verbs** (五段, godan) | 書く, 飲む, 話す, 買う | every other ending: -u, -ku, -gu, -su, -tsu, -nu, -bu, -mu, -ru | 書**き**ます, 飲**み**ます, 話**し**ます, 買**い**ます |
| **irregular** | する, 来る | two verbs, learned by heart | **し**ます, **き**ます |

**The trap:** some verbs that end in -iru or -eru are u-verbs: 帰る (go home), 入る (enter), 走る (run), 知る (know), 切る (cut), 要る (need). So 帰**り**ます, never 帰ます.

**する** turns nouns into verbs: 勉強する (study), 電話する (phone), 散歩する (go for a walk).

Profe has no conjugation tables for Japanese yet. The notes on **polite and plain forms**, **the te form** and **the past and the negative** give the endings.`,
      ja: `日本語の動詞は、主語によって形が変わりません。食べるは、私が食べるときも、あなたが食べるときも食べるです。変わるのは語尾で、時制や丁寧さ、否定などを表します。その変わり方は、動詞のグループによって決まります。

| グループ | 辞書形 | 見分け方 | ます形 |
| --- | --- | --- | --- |
| **一段動詞** | 食べる、見る | 語尾がイ段かエ段の音とる。るを取る | 食べ**ます**、見**ます** |
| **五段動詞** | 書く、飲む、話す、買う | それ以外の語尾: う、く、ぐ、す、つ、ぬ、ぶ、む、る | 書**き**ます、飲**み**ます、話**し**ます、買**い**ます |
| **不規則動詞** | する、来る | この二つは覚える | **し**ます、**き**ます |

**注意:** 語尾が一段動詞と同じ形でも、五段動詞のものがあります: 帰る、入る、走る、知る、切る、要る。だから帰**り**ます、帰ますではありません。

**する**は名詞を動詞にします: 勉強する、電話する、散歩する。

Profe には日本語の活用表はまだありません。語尾は**ます形と辞書形**、**て形**、**過去形と否定形**のノートで説明しています。`,
    },
  },
  {
    id: 'polite-plain',
    keywords: ['masu', 'masu form', 'desu', 'desu masu', 'polite form', 'plain form', 'dictionary form', 'formal', 'informal',
      'casual speech', 'politeness', 'polite', 'ます形', 'ます', 'です', 'ですます', 'です ます', '丁寧語', '辞書形', '普通形',
      'タメ口'],
    title: { ja: 'ます形と辞書形', en: 'Polite and plain forms' },
    body: {
      en: `Every Japanese sentence chooses a level of politeness, and the ending of the verb shows it.

| | plain (dictionary form) | polite (masu form) |
| --- | --- | --- |
| present | 食べる | 食べ**ます** |
| negative | 食べ**ない** | 食べ**ません** |
| past | 食べ**た** | 食べ**ました** |
| past negative | 食べ**なかった** | 食べ**ませんでした** |
| let's | 食べ**よう** | 食べ**ましょう** |

With nouns and な-adjectives the polite ending is **です** and the plain one **だ**: 学生**です**, 学生**だ**.

- **Polite** (です and ます) is for people you don't know well, teachers, shop staff, colleagues and anyone older: the safe choice.
- **Plain** is for family and friends, and for the middle of a sentence: 明日**行く**と思います (I think I'll go tomorrow) is polite as a whole because it ends in ます.
- Dictionaries list verbs in the plain form, so that is the form to look up.

**Making the masu form:** ru-verbs drop る (食べる, 食べます); u-verbs change their last *u* to *i* (書く, 書きます; 話す, 話します); する becomes します and 来る becomes 来ます.`,
      ja: `日本語の文は、どれも丁寧さの度合いを選んでいて、それが動詞の語尾に表れます。

| | 普通形（辞書形） | 丁寧形（ます形） |
| --- | --- | --- |
| 現在 | 食べる | 食べ**ます** |
| 否定 | 食べ**ない** | 食べ**ません** |
| 過去 | 食べ**た** | 食べ**ました** |
| 過去の否定 | 食べ**なかった** | 食べ**ませんでした** |
| 勧誘 | 食べ**よう** | 食べ**ましょう** |

名詞とな形容詞の丁寧な形は**です**、普通の形は**だ**です: 学生**です**、学生**だ**。

- **丁寧形**（です、ます）は、よく知らない人、先生、店員、職場の人、年上の人に使います。迷ったらこちらです。
- **普通形**は家族や友達に使い、文の途中にも使います: 明日**行く**と思います。文末がますなので、全体として丁寧です。
- 辞書は動詞を普通形で載せているので、調べるときはこの形です。

**ます形の作り方:** 一段動詞はるを取ります（食べる、食べます）。五段動詞は最後のう段をい段に変えます（書く、書きます。話す、話します）。するはします、来るは来ますになります。`,
    },
  },
  {
    id: 'te-form',
    keywords: ['te form', 'te-form', 'the te form', 'te kei', 'connecting verbs', 'te iru', 'teiru', 'te kudasai', 'please do',
      'て形', 'てけい', 'ている', 'て'],
    title: { ja: 'て形', en: 'The te form' },
    body: {
      en: `The te form links verbs together and builds many common patterns. Its ending depends on the verb's group:

| the verb ends in | te form | example |
| --- | --- | --- |
| -る (ru-verb) | -て | 食べる, 食べ**て** |
| -う, -つ, -る (u-verb) | -って | 買う, 買**って**; 待つ, 待**って**; 帰る, 帰**って** |
| -む, -ぶ, -ぬ | -んで | 飲む, 飲**んで**; 遊ぶ, 遊**んで** |
| -く | -いて | 書く, 書**いて** |
| -ぐ | -いで | 泳ぐ, 泳**いで** |
| -す | -して | 話す, 話**して** |
| する, 来る | して, 来て | |
| 行く, the one exception | 行って | |

What it does:
- **and then:** 朝ご飯を食べ**て**、学校に行きました。 (I had breakfast and went to school.)
- **please:** 見**てください**。 (Please look.)
- **an action going on, or a lasting state:** 今、本を読ん**でいます**。 (I'm reading a book now.) 結婚し**ています**。 (I'm married.)
- **may I:** 写真を撮っ**てもいいですか**。 (May I take a photo?)
- **must not:** ここで食べ**てはいけません**。 (You must not eat here.)`,
      ja: `て形は動詞と動詞をつなぎ、よく使うたくさんの文型を作ります。語尾は動詞のグループによって変わります。

| 動詞の終わり | て形 | 例 |
| --- | --- | --- |
| る（一段動詞） | て | 食べる、食べ**て** |
| う、つ、る（五段動詞） | って | 買う、買**って**。待つ、待**って**。帰る、帰**って** |
| む、ぶ、ぬ | んで | 飲む、飲**んで**。遊ぶ、遊**んで** |
| く | いて | 書く、書**いて** |
| ぐ | いで | 泳ぐ、泳**いで** |
| す | して | 話す、話**して** |
| する、来る | して、来て | |
| 行く（唯一の例外） | 行って | |

使い方:
- **動作を順につなぐ:** 朝ご飯を食べ**て**、学校に行きました。
- **依頼:** 見**てください**。
- **進行中の動作、続いている状態:** 今、本を読ん**でいます**。結婚し**ています**。
- **許可:** 写真を撮っ**てもいいですか**。
- **禁止:** ここで食べ**てはいけません**。`,
    },
  },
  {
    id: 'past-negative',
    keywords: ['past tense', 'the past', 'negative', 'negation', 'nai form', 'ta form', 'mashita', 'masen', 'how to say not',
      'did not', 'ない形', 'た形', '過去形', '否定形', 'ない', 'ました', 'ません'],
    title: { ja: '過去形と否定形', en: 'The past and the negative' },
    body: {
      en: `Japanese has a past and a non-past: the present and the future are one form, so 食べる is *I eat* and *I will eat*.

**Polite:** -ます becomes -ました (past), -ません (negative) and -ませんでした (past negative).

| | 食べる | 書く | する |
| --- | --- | --- | --- |
| past | 食べました | 書きました | しました |
| negative | 食べません | 書きません | しません |
| past negative | 食べませんでした | 書きませんでした | しませんでした |

**Plain past (ta form):** made like the te form, with た for て: 食べ**た**, 書い**た**, 飲ん**だ**, 話し**た**, 行っ**た**, し**た**, 来**た**.

**Plain negative (nai form):** ru-verbs drop る and add ない (食べ**ない**); u-verbs change their last *u* to *a* and add ない (書か**ない**, 飲ま**ない**), and a verb in -う takes わ (買**わない**). する becomes **しない**, 来る becomes **こない**, and ある becomes plain **ない**.

**Plain past negative:** ない becomes なかった: 食べ**なかった**, 書か**なかった**.

Adjectives have their own endings: い-adjectives change (高い, 高**かった**, 高**くない**); な-adjectives and nouns take だった and じゃない: 静か**だった**, 学生**じゃない**.`,
      ja: `日本語の時制は過去と非過去の二つです。現在と未来は同じ形で、食べるは今のことにも、これからのことにも使います。

**丁寧形:** ますが、ました（過去）、ません（否定）、ませんでした（過去の否定）になります。

| | 食べる | 書く | する |
| --- | --- | --- | --- |
| 過去 | 食べました | 書きました | しました |
| 否定 | 食べません | 書きません | しません |
| 過去の否定 | 食べませんでした | 書きませんでした | しませんでした |

**普通形の過去（た形）:** て形の語尾を変えて作ります（て → た、で → だ）: 食べ**た**、書い**た**、飲ん**だ**、話し**た**、行っ**た**、し**た**、来**た**。

**普通形の否定（ない形）:** 一段動詞は語尾の**る**を取って**ない**をつけます（食べ**ない**）。五段動詞は最後のう段をあ段に変えて**ない**をつけます（書か**ない**、飲ま**ない**）。語尾が**う**の動詞は**わ**になります（買**わない**）。するは**しない**、来るは**こない**、あるは**ない**です。

**普通形の過去の否定:** ないがなかったになります: 食べ**なかった**、書か**なかった**。

形容詞は語尾の変わり方が違います。い形容詞は語尾が変わり（高い、高**かった**、高**くない**）、な形容詞と名詞にはだった、じゃないがつきます: 静か**だった**、学生**じゃない**。`,
    },
  },
  {
    id: 'adjectives',
    keywords: ['adjectives', 'adjective', 'i adjectives', 'i-adjectives', 'na adjectives', 'na-adjectives', 'i adjective',
      'na adjective', 'describing words', '形容詞', '形容動詞', 'い形容詞', 'な形容詞'],
    title: { ja: 'い形容詞とな形容詞', en: 'I-adjectives and na-adjectives' },
    body: {
      en: `Japanese has two kinds of adjective, and they change in different ways.

| | **い-adjectives** | **な-adjectives** |
| --- | --- | --- |
| examples | 高い, 新しい, おいしい | 静か, きれい, 有名 |
| before a noun | 高い山 | 静か**な**町 |
| at the end, polite | 高い**です** | 静か**です** |
| negative | 高**くない**(です) | 静か**じゃない**(です) |
| past | 高**かった**(です) | 静か**だった**, 静か**でした** |
| as an adverb | 高**く** | 静か**に** |

- An い-adjective ends in い, and that い is what changes. A な-adjective never changes itself and takes な before a noun.
- **Look-alikes:** きれい and 嫌い end in い but are な-adjectives: きれい**な**花, きれい**じゃない**.
- **One irregular:** いい (good) becomes よ- when it changes: よ**くない**, よ**かった**.`,
      ja: `日本語の形容詞には二種類あり、形の変わり方が違います。

| | **い形容詞** | **な形容詞** |
| --- | --- | --- |
| 例 | 高い、新しい、おいしい | 静か、きれい、有名 |
| 名詞の前 | 高い山 | 静か**な**町 |
| 文末（丁寧） | 高い**です** | 静か**です** |
| 否定 | 高**くない**（です） | 静か**じゃない**（です） |
| 過去 | 高**かった**（です） | 静か**だった**、静か**でした** |
| 副詞として | 高**く** | 静か**に** |

- い形容詞は語尾が**い**で、その**い**の部分が変わります。な形容詞は形が変わらず、名詞の前に置くときに**な**をつけます。
- **まぎらわしいもの:** きれいと嫌いはいで終わりますが、な形容詞です: きれい**な**花、きれい**じゃない**。
- **不規則なもの:** **いい**は、形が変わるときに**よい**になります: よ**くない**、よ**かった**。`,
    },
  },
  {
    id: 'counters',
    keywords: ['counters', 'counter', 'counting', 'counting things', 'how to count', 'numbers', 'hitotsu', 'hon', 'mai',
      '助数詞', '数え方', '一つ', 'ひとつ', '何個', '何本', '何枚', '何人'],
    title: { ja: '助数詞', en: 'Counters' },
    body: {
      en: `A Japanese number does not stand alone in front of a noun: it takes a **counter**, chosen by the kind or shape of the thing counted.

| counter | for | one, two, three |
| --- | --- | --- |
| **〜つ** | most things, when unsure (up to ten) | ひとつ, ふたつ, みっつ |
| **〜人** (にん) | people | ひとり, ふたり, さんにん |
| **〜本** (ほん) | long, thin things: pens, bottles, trees | いっぽん, にほん, さんぼん |
| **〜枚** (まい) | flat things: paper, shirts, tickets | いちまい, にまい, さんまい |
| **〜匹** (ひき) | small animals | いっぴき, にひき, さんびき |
| **〜冊** (さつ) | books | いっさつ, にさつ, さんさつ |
| **〜台** (だい) | machines, cars | いちだい, にだい, さんだい |
| **〜個** (こ) | small objects | いっこ, にこ, さんこ |

The usual order is noun, particle, then the number: りんご**を三つ**ください。 (Three apples, please.) 猫が**二匹**います。 (There are two cats.)

Sounds change at the joins: one, six, eight and ten often double the next consonant (いっぽん, ろっぽん), and some counters soften after three (さんぼん, さんびき). One person and two people are ひとり and ふたり.`,
      ja: `日本語では、数を名詞の前に直接置かず、数えるものの種類や形によって**助数詞**をつけます。

| 助数詞 | 数えるもの | 一、二、三 |
| --- | --- | --- |
| **〜つ** | たいていのもの、迷ったとき（十まで） | ひとつ、ふたつ、みっつ |
| **〜人** | 人 | ひとり、ふたり、さんにん |
| **〜本** | 細長いもの: ペン、びん、木 | いっぽん、にほん、さんぼん |
| **〜枚** | 平たいもの: 紙、シャツ、切符 | いちまい、にまい、さんまい |
| **〜匹** | 小さい動物 | いっぴき、にひき、さんびき |
| **〜冊** | 本 | いっさつ、にさつ、さんさつ |
| **〜台** | 機械、車 | いちだい、にだい、さんだい |
| **〜個** | 小さいもの | いっこ、にこ、さんこ |

ふつうは名詞、助詞、数の順です: りんご**を三つ**ください。猫が**二匹**います。

つながるところで音が変わります。一、六、八、十のあとでは次の音がつまることが多く（いっぽん、ろっぽん）、三のあとでは濁ることがあります（さんぼん、さんびき）。一人と二人は、ひとり、ふたりと読みます。`,
    },
  },
  {
    id: 'keigo',
    keywords: ['keigo', 'honorific', 'honorifics', 'humble', 'humble speech', 'respectful language', 'sonkeigo', 'kenjougo',
      'kenjogo', 'teineigo', 'san', 'sama', 'kun', 'chan', '敬語', '尊敬語', '謙譲語', 'さん', 'さま', 'くん', 'ちゃん'],
    title: { ja: '敬語', en: 'Keigo: honorific and humble speech' },
    body: {
      en: `Beyond the polite です and ます, Japanese has two more registers, together called **敬語** (keigo):

- **尊敬語** (sonkeigo), honorific: raises the other person, for what *they* do.
- **謙譲語** (kenjōgo), humble: lowers yourself, for what *you* do for them.

| plain | honorific (their action) | humble (my action) |
| --- | --- | --- |
| 行く, 来る (go, come) | いらっしゃる | 参る, 伺う |
| いる (be) | いらっしゃる | おる |
| 言う (say) | おっしゃる | 申す |
| 食べる, 飲む (eat, drink) | 召し上がる | いただく |
| 見る (see) | ご覧になる | 拝見する |
| する (do) | なさる | いたす |
| 知っている (know) | ご存じだ | 存じている |

Most other verbs follow a pattern: honorific **お + masu stem + になる** (お待ちになる), humble **お + masu stem + する** (お待ちする).

**Names take a title:** 田中**さん** (the everyday one), 田中**様** (customers, letters), 田中**くん** (boys, juniors), **ちゃん** (children, close friends), 田中**先生** (teachers, doctors). Never put one after your own name.`,
      ja: `丁寧語のです、ますのほかに、敬語にはさらに二つの種類があります。

- **尊敬語**: 相手の動作について言うとき、相手を高めます。
- **謙譲語**: 相手のためにする自分の動作について言うとき、自分を低めます。

| 普通の形 | 尊敬語（相手の動作） | 謙譲語（自分の動作） |
| --- | --- | --- |
| 行く、来る | いらっしゃる | 参る、伺う |
| いる | いらっしゃる | おる |
| 言う | おっしゃる | 申す |
| 食べる、飲む | 召し上がる | いただく |
| 見る | ご覧になる | 拝見する |
| する | なさる | いたす |
| 知っている | ご存じだ | 存じている |

そのほかの多くの動詞は決まった形を使います。尊敬語は**お + ます形の語幹 + になる**（お待ちになる）、謙譲語は**お + ます形の語幹 + する**（お待ちする）です。

**名前には敬称をつけます:** 田中**さん**（ふつう）、田中**様**（お客様、手紙）、田中**くん**（男の子、後輩）、**ちゃん**（子ども、親しい友達）、田中**先生**（先生、医者）。自分の名前にはつけません。`,
    },
  },
  {
    id: 'word-order',
    keywords: ['word order', 'sentence order', 'sentence structure', 'sov', 'subject object verb', 'where does the verb go',
      'order of words', '語順', '文の順番'],
    title: { ja: '語順', en: 'Word order' },
    body: {
      en: `Japanese puts the **verb last**. The usual order is the topic or subject, then the time, the place and the object, and the verb at the end:

私は毎日図書館で日本語を勉強します。 (I study Japanese at the library every day.)

- Because particles show what each word does, the middle can move: 毎日図書館で日本語を勉強します means the same.
- **Whatever describes comes before what it describes,** even a whole clause: 昨日買った**本** (the book I bought yesterday).
- **A question keeps the order and adds か:** 勉強します**か**。 (Do you study?)
- **What both people know is left out,** the subject most of all: 食べましたか。はい、食べました。 (Did [you] eat? Yes, [I] did.)`,
      ja: `日本語では**動詞が最後**に来ます。ふつうは主題や主語、時、場所、目的語の順に並べ、最後に動詞を置きます。

私は毎日図書館で日本語を勉強します。

- 助詞が言葉の役割を示すので、途中の順番は変えられます: 毎日図書館で日本語を勉強します。意味は同じです。
- **説明する言葉は、説明される言葉の前に来ます。** 節全体でも同じです: 昨日買った**本**
- **疑問文は語順を変えず、かをつけます:** 勉強します**か**。
- **話し手と聞き手が分かっていることは省きます。** 特に主語をよく省きます: 食べましたか。はい、食べました。`,
    },
  },
  {
    id: 'kosoado',
    keywords: ['kosoado', 'ko so a do', 'kore sore are', 'this and that', 'demonstratives', 'demonstrative', 'this that and that',
      'here and there', 'これ それ あれ', 'これとそれとあれ', 'この その あの', 'ここ そこ あそこ', 'こそあど', '指示語'],
    title: { ja: 'こそあど', en: 'This, that and that over there' },
    body: {
      en: `Japanese has three distances where English has two, plus a question word, and the same four starts run through a whole family of words:

| | **こ-** near me | **そ-** near you | **あ-** over there | **ど-** which? |
| --- | --- | --- | --- | --- |
| thing | これ | それ | あれ | どれ |
| before a noun | この本 | その本 | あの本 | どの本 |
| place | ここ | そこ | あそこ | どこ |
| direction, polite | こちら | そちら | あちら | どちら |
| kind of | こんな | そんな | あんな | どんな |

- これ, それ, あれ stand alone: **これ**は何ですか。 (What is this?) この, その, あの need a noun: **この**本は誰のですか。 (Whose is this book?)
- **そ-** also points back to something just mentioned, and **あ-** to something both people remember: **あの**店、おいしかったね。 (That restaurant was good, wasn't it.)
- こちら is the polite way to say *this way* or *this person*: **こちら**は田中さんです。 (This is Mr Tanaka.)`,
      ja: `日本語では、話し手との距離を三つに分け、それに疑問の形が加わります。同じ四つの始まりが、いろいろな言葉に使われます。

| | **こ** 話し手の近く | **そ** 聞き手の近く | **あ** どちらからも遠く | **ど** 疑問 |
| --- | --- | --- | --- | --- |
| もの | これ | それ | あれ | どれ |
| 名詞の前 | この本 | その本 | あの本 | どの本 |
| 場所 | ここ | そこ | あそこ | どこ |
| 方向（丁寧） | こちら | そちら | あちら | どちら |
| 様子 | こんな | そんな | あんな | どんな |

- これ、それ、あれは単独で使います: **これ**は何ですか。この、その、あのは名詞と一緒に使います: **この**本は誰のですか。
- **そ**は今話したことを、**あ**は話し手と聞き手の両方が覚えていることを指すこともあります: **あの**店、おいしかったね。
- こちらは丁寧な言い方です: **こちら**は田中さんです。`,
    },
  },
  {
    id: 'giving',
    keywords: ['giving and receiving', 'ageru', 'kureru', 'morau', 'ageru kureru morau', 'ageru vs kureru', 'あげる', 'くれる',
      'もらう', 'あげるとくれる', 'あげる くれる もらう', '授受'],
    title: { ja: 'あげる、くれる、もらう', en: 'Giving and receiving' },
    body: {
      en: `Japanese has three verbs for giving, and the choice depends on who gives to whom.

| verb | meaning | example |
| --- | --- | --- |
| **あげる** | I give, or someone gives, to someone outside my side | 私は友達に本を**あげました**。 (I gave my friend a book.) |
| **くれる** | someone gives to me or to my side | 友達が私に本を**くれました**。 (My friend gave me a book.) |
| **もらう** | I receive, from someone (に or から) | 私は友達に本を**もらいました**。 (I got a book from my friend.) |

- **くれる always points towards the speaker.** 友達が弟に本をくれた means my friend gave a book to *my* little brother.
- **With the te form they give and receive favours:** 手伝っ**てくれました** (they kindly helped me), 教え**てもらいました** (I had them teach me), 見せ**てあげました** (I showed them, as a favour).
- **Towards a superior** the polite forms are さしあげる (give), くださる (give me) and いただく (receive): 先生に辞書を**いただきました**。 (My teacher gave me a dictionary.)`,
      ja: `日本語には、ものをやりとりする動詞が三つあり、だれがだれに与えるかで使い分けます。

| 動詞 | 意味 | 例 |
| --- | --- | --- |
| **あげる** | 自分、または他人が、自分の側ではない人に与える | 私は友達に本を**あげました**。 |
| **くれる** | 他人が自分や自分の側の人に与える | 友達が私に本を**くれました**。 |
| **もらう** | 自分が受け取る（相手を助詞**に**か**から**で示す） | 私は友達に本を**もらいました**。 |

- **くれるはいつも話し手の側に向かいます。** 友達が弟に本をくれたは、自分の弟がもらったという意味です。
- **て形と一緒に使うと、恩恵のやりとりを表します:** 手伝っ**てくれました**、教え**てもらいました**、見せ**てあげました**。
- **目上の人には**、さしあげる、くださる、いただくを使います: 先生に辞書を**いただきました**。`,
    },
  },
  {
    id: 'iru-aru',
    keywords: ['iru and aru', 'iru vs aru', 'aru vs iru', 'iru or aru', 'there is', 'there are', 'existence', 'いるとある',
      'いる と ある', 'いる ある', 'あるといる', 'いる', 'ある'],
    title: { ja: 'いるとあるの違い', en: 'Iru and aru: there is' },
    body: {
      en: `Both mean *there is* or *to be somewhere*. **いる** is for living things that move by themselves, people and animals; **ある** is for everything else: things, plants, places, events.

| | |
| --- | --- |
| 公園に子どもが**います**。 | There are children in the park. |
| 机の上に本が**あります**。 | There is a book on the desk. |
| 明日テストが**あります**。 | There's a test tomorrow. |

- The pattern is the place with に, the thing with が, then いる or ある. Turned round, with は: 本は机の上に**あります**。 (The book is on the desk.)
- **To have** is usually ある: 時間が**あります**。 (I have time.) For family and pets it is いる: 兄が**います**。 (I have an older brother.)
- The negatives: いる becomes いない (いません); ある becomes **ない** (ありません).`,
      ja: `どちらも、ものが存在することを表します。**いる**は人や動物など、自分で動く生き物に使い、**ある**はそれ以外のもの（物、植物、場所、出来事）に使います。

| | |
| --- | --- |
| 公園に子どもが**います**。 | 人なのでいる |
| 机の上に本が**あります**。 | 物なのである |
| 明日テストが**あります**。 | 出来事なのである |

- 場所を助詞**に**で、ものを助詞**が**で示し、最後に**いる**か**ある**を置きます。助詞**は**を使って順番を変えることもできます: 本は机の上に**あります**。
- **持っている**という意味では、ふつうあるを使います: 時間が**あります**。家族やペットにはいるを使います: 兄が**います**。
- 否定形: いるはいない（いません）、あるは**ない**（ありません）になります。`,
    },
  },
  {
    id: 'pronouns',
    keywords: ['pronouns', 'pronoun', 'personal pronouns', 'i in japanese', 'you in japanese', 'how to say i', 'how to say you',
      'watashi', 'boku', 'ore', 'anata', 'kimi', '私', '僕', '俺', 'あなた', 'わたし', '代名詞', '人称代名詞'],
    title: { ja: '人称代名詞', en: 'Pronouns: I and you' },
    body: {
      en: `Japanese has several words for *I* and *you*, each with its own tone, and it uses them far less than English does.

| | word | who uses it |
| --- | --- | --- |
| I | **私** (わたし) | anyone: the neutral, polite choice |
| I | **僕** (ぼく) | boys and men, friendly |
| I | **俺** (おれ) | men among friends, rough |
| you | **あなた** | correct, but can sound distant or too direct |
| you | **君** (きみ) | to equals or juniors |
| he, she | **彼** (かれ), **彼女** (かのじょ) | also *boyfriend* and *girlfriend* |

**Leave the pronoun out** when it is clear who is meant: 行きますか。 (Are [you] going?) 行きます。 ([I]'m going.)

**Use the name instead of you:** 田中さんは行きますか。 is the natural way to ask Mr Tanaka, to his face, whether he is going.`,
      ja: `日本語には、自分や相手を指す言葉がいくつもあり、それぞれ印象が違います。また、英語ほど頻繁には使いません。

| | 言葉 | 使う人、場面 |
| --- | --- | --- |
| 自分 | **私**（わたし） | だれでも使える、中立で丁寧 |
| 自分 | **僕**（ぼく） | 男の子や男性、親しみがある |
| 自分 | **俺**（おれ） | 男性が友達同士で、くだけた言い方 |
| 相手 | **あなた** | 正しいが、よそよそしく、または直接的に聞こえることがある |
| 相手 | **君**（きみ） | 同じ立場や目下の人に |
| 第三者 | **彼**（かれ）、**彼女**（かのじょ） | 恋人の意味もある |

**分かるときは代名詞を省きます:** 行きますか。行きます。

**あなたの代わりに名前を使います:** 本人に向かって、田中さんは行きますか、と聞くのが自然です。`,
    },
  },
];

/** The tutor's reactions. Kept for the contract; the tutor no longer exclaims (lib/tutor.js). */
export const EXCLAMATIONS = {
  good: ['いいですね！', 'その通り！'],
  bad: ['残念！'],
  wow: ['すごい！'],
};

/** A pattern for the folded (NFD) question, written in ordinary composed kana. */
const folded = (source) => new RegExp(source.normalize('NFD'));

/**
 * Conversational openers the tutor answers without looking anything up.
 *
 * Matched against the folded question. A Japanese greeting is matched at the
 * start with nothing after it required, and an English one at a word boundary,
 * which Japanese characters do not have.
 */
export const SMALL_TALK = [
  {
    match: folded('^(?:(?:こんにちは|こんにちわ|こんばんは|おはよう|はじめまして|やあ|もしもし)|(?:hello|hi|hey|good morning|good evening|konnichiwa)\\b)'),
    reply: {
      ja: 'こんにちは。言葉の意味を調べたり、文を翻訳したり、文法を説明したりできます。何から始めましょうか。',
      en: 'Hello! I can look words up in the dictionary, translate phrases and explain grammar. Where would you like to start?',
    },
  },
  {
    match: folded('^(?:(?:ありがとう|どうもありがとう|サンキュー|助かりました|助かった)|(?:thanks|thank you|arigatou|arigato|ok|okay|great|perfect)\\b)'),
    reply: {
      ja: 'どういたしまして。ほかにも何でも聞いてください。',
      en: "You're welcome. Ask me anything else you need.",
    },
  },
  {
    match: folded('^(?:(?:さようなら|さよなら|またね|じゃあね|じゃあまた|おやすみ)|(?:bye|goodbye|see you|sayonara)\\b)'),
    reply: {
      ja: 'またね。日本語の勉強、がんばってください。',
      en: 'See you! Good luck with your Japanese.',
    },
  },
];

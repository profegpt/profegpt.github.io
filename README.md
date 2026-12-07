# Profe

A language learning site for Spanish, French, Italian, German, Dutch,
Portuguese and Japanese: for each, a two-way translator, a dictionary and a
grounded tutor, and for the six European languages complete conjugation tables.

Spanish came first and is still the default — its dictionary is the RAE, an
actual authority. The others are the same site pointed at a different
language; see *[The French side](#the-french-side)*, *[The Italian
side](#the-italian-side)*, *[The German side](#the-german-side)*, *[The Dutch
side](#the-dutch-side)*, *[The Portuguese side](#the-portuguese-side)* and
*[The Japanese side](#the-japanese-side)*.

```bash
npm install
npm start          # http://localhost:4000
```

No build step. The frontend is plain ES modules served straight out of `public/`.

## The pages

A home page, four pages per language, and on the Spanish side a fifth: Tilde,
the daily word game.

| Route          | What it does |
| -------------- | ------------ |
| `/`            | The **home page**: the title and the globe, and a card per language — Español, Français, Italiano, Deutsch, Nederlands, Português, and a dashed *More languages — coming soon*. See below. |
| `/es`          | The language's front page. A hero with the language's landmark; the **translator**, whose centre button flips the languages and carries the text across; and a **dictionary search** that opens the dictionary page with your query already applied. |
| `/es/conjugacion` | Every tense of the indicative, subjunctive and imperative. Three tabs for the regular **-ar / -er / -ir** models, plus a verb search that conjugates anything you type. Irregular forms are highlighted. |
| `/es/diccionario` | Definitions from the *Diccionario de la lengua española*, with senses, synonyms and locutions, plus real example sentences and — in English mode — an English gloss. |
| `/es/chat`     | A **grounded tutor** that answers from the site's own data — the conjugator, the dictionary, the translator, and hand-written grammar explanations. Needs no API key and invents nothing. |
| `/es/tilde`    | **Tilde**, a word a day in six guesses, where the accents count. Spanish only. See *[Tilde](#tilde-the-daily-word-game)*. |

`/fr`, `/it`, `/de`, `/nl` and `/pt` carry the same four, with their own
language behind them: `/fr/conjugacion`, `/it/diccionario`, `/de/chat` (but no
Tilde: `/fr/tilde` is simply the French front page). The paths keep their Spanish
names on every side — they belong to the site, not to the language, and links
that already exist should keep working. For the same reason an old link with no
language on it, `/conjugacion?v=ir`, is moved onto the Spanish side rather than
broken: every link from before the prefixes was Spanish.

### The home page

`public/js/views/home.js`. It sits a level above every language, so it is
deliberately small: a title, the choice, and a way in.

Spanish is selected every time the page opens, whatever was read last, because
it is the site's default. Choosing a box — with a click, or the arrow keys,
since the boxes are a radio group and stand in rows, so left and right move one
box and up and down move a row — does not go anywhere by itself. It
previews: the page's own words turn to that language, so the reader sees what
they are about to walk into.
**Enter**, the *Enter* button, or a second click on the chosen box goes in. The
keyboard path is the same three steps as the mouse one.

The Profe wordmark in the header always comes back here.

Every time the page is drawn, on opening the site or coming back to it, the
globe turns once (about a second). Rest the mouse on a language for a moment
and a crane builds its landmark band by band, then the food fades in; leaving
the card resets it. The cards stack `es-landmark.svg` and `es-food.svg` (and
every other language's pair), which `scripts/draw-art.py` writes beside each
country picture. Both animations are skipped under reduced motion.

## The word of the day

Every language's front page shows a word of the day between the hero and the
translator, and the home page shows the words of the three priority
languages, Spanish, French and German, in turn under the site's name, with a
chip per language to pick one by hand. The words are hand-picked in
`public/js/data/words.js`, a hundred a language, each chosen for having
something behind it: a borrowing, a picture inside the word, a bit of history.
The Spanish card alone carries a button that tells the story (*ojalá* is an
Arabic prayer, *siesta* is the Roman sixth hour, *murciélago* a little blind
mouse); the other languages' words were chosen for having one, but the card
leaves it to the reader.

The day turns at midnight in New York (`public/js/lib/word-of-day.js`), so a
whole class sees the same word, and the pick is a function of the date alone:
no storage, no server, the same word on every copy of the site. The list is
walked in a scrambled order, so no word comes twice before every word has had
its day; a tab left open past midnight gets the new word without a reload.

## Tilde, the daily word game

`/es/tilde`, on the Spanish side only: in the header between *Chat* and the
gear, and as a fourth card at the foot of the Spanish front page. Wordle, with
the site's own twist: one Spanish word a day, **five, six or seven letters
long** (the board shows which from the start), six guesses, and **accents that
count**. Any kind of word can be the answer, and about a third of them are
conjugated verb forms: *pidió*, *hagamos*, *hubiera*, *dijeron*, *detén*.

**Scoring.** `á é í ó ú ü` are letters of their own, and so is `ñ`. Each tile
is one of four, worked out in this order (`public/js/lib/tilde.js`):

| | |
| --- | --- |
| green | the letter, accent and all, in its place |
| purple, with a small ´ on the tile | the right letter in its place with the wrong accent: `a` typed where the answer has `á`, or the other way round, or `u` for `ü`. Counted before anything turns yellow, because it says more. |
| yellow | the letter is elsewhere in the word |
| grey | it is not, or every copy of it is accounted for |

**Yellow ignores accents.** Someone who types `o` while the answer has an `ó`
somewhere else has found a letter of the word; grey would send them away from
it. The accent is settled once the letter is in its place, by the purple.
**ñ is never n**: it is a letter of the alphabet, not an n with a mark, and the
two score as different letters. Repeated letters go the Wordle way: each letter
of the answer answers one tile at most, greens and purples first, then yellows
from the left. The keyboard shows the best each key has done, and a letter that
has been grey in every accent tried greys its other accents with it.

**Typing accents.** The on-screen keyboard has the accented vowels in a row of
their own above a Spanish layout with `ñ`. A physical keyboard works too: a
Spanish layout or a Mac's dead keys send `á` itself, and on a keyboard with
neither, the vowel and then `'` gives `á` (`"` after `u` gives `ü`, `~` after
`n` gives `ñ`).

**A guess has to be a word**, the length of the board, and conjugated forms are
words. A guess that is a word only with other accents is not played and costs
no turn: *cancion* asks *¿Querías decir canción?*, and pressing *canción* puts
it in the row. An `n` that should be an `ñ` is offered the same way (*manana* →
*mañana*), since that is a keyboard without one rather than a guess.

**The day.** Puzzle #1 is 10 November 2026, and the number goes up at midnight
wherever the player is, as Wordle's does. The answers are already in a shuffled
order, so the days simply walk the list, and a page left open past midnight
starts the new one by itself.

**The hint** is a real sentence from Tatoeba with the answer blanked out to its
length, and its English translation: *_ _ _ _ _ ayuda.* — *He requested help.*
Using it puts a 💡 in the shared result. It is not fetched live. Tatoeba's
ordinary search returns a word's relatives, which is no use for a conjugated
form, and the site's only sentence route, `/api/dictionary`, spends an RAE
lookup on every call. So `scripts/build-tilde.mjs` asks Tatoeba once per answer
for sentences containing that exact form (`="pidió"`), one request a second
with the site's user agent, keeps the replies in a cache beside the frequency
list so a rebuild only asks about new words, and writes the chosen sentence
into the answer list. Tatoeba is written by anyone and this is a site for a
class, so a sentence that mentions drugs, sex, suicide, murder or a swear word,
in either language, is never chosen, and the ones turned down on reading the
hints through (a translation of something else, the word used as another part
of speech, a name doing the work) are listed by id in the script; the next best
sentence takes each one's place. The hint is therefore the same on the Node server, on
GitHub Pages and on Apps Script, and costs no quota anywhere.

**After the game** the board's keyboard gives way to the answer and what it is:
for a verb form its infinitive, tense and person (*pedir · pretérito, él /
ella / usted · to ask for*), worked out by the conjugator when the list is
built, never typed in; for anything else its part of speech and an English
gloss. Then the sentence with the word back in it, a link to the dictionary
page (the infinitive, for a verb form) and to the conjugation table, and
**Share**, which copies

```
Tilde #3 4/6 💡

⬜🟨⬜⬜⬜
🟨🟪⬜🟩⬜
🟩🟪🟩🟩⬜
🟩🟩🟩🟩🟩
```

— 🟪 for the wrong accent. The how-to-play and the stats (played, win
percentage, streak, best streak, the distribution of guesses) sit beside the
board, below it on a phone. The day's guesses, the hint and the stats are kept
in `localStorage` under `profegpt:tilde`, every read and write in a try; with
storage blocked the game still plays, it just forgets.

### Where Tilde's words come from

Two generated files under `public/js/data`, both built by
`scripts/build-tilde.mjs` and both loaded with `import()` by the game's page
alone, so the rest of the site never downloads them:

- **`tilde-words.js`**, the guesses: one newline-separated string per length.
  Every 5–7-letter word of [hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords)
  `es_50k` (the commonest words of Spanish subtitles, OpenSubtitles 2018,
  CC BY-SA 4.0) that is spelled like Spanish, less the slips subtitles are full
  of. Subtitles leave accents off far more often than they add them, so a
  spelling missing an accent that the commonest spelling of its letters has is
  dropped under 15% as common (*cancion*, *pidio*, *actua*, *dificil*), one
  with an accent too many only under 5% (*fué* goes, *cuándo* stays), and one
  missing an ñ under 5% (*manana*); the conjugator's own forms are always kept,
  and so is a feminine or plural of a word that stands on its own (*seria*,
  from *serio*) — plus every simple form
  the conjugator builds for the 400-odd verbs it knows, so a form too rare for
  the subtitles is still a word. 19,867 guesses in all.
- **`tilde-answers.js`**, the answers, in the order the days walk them. They
  are chosen by hand in `scripts/tilde-answers.txt`, from the commonest words of
  the same list, and read through: no names, nothing vulgar or insulting, no
  English spelled the English way, nothing obscure. A verb form's readings come
  from the conjugator (a form it does not build for that verb stops the build;
  that is how *pidiste* was caught, which is *pediste*). The build deals them
  out so that a third of any stretch are verb forms and no two days running
  have the same length. 1,129 answers, 404 of them verb forms:
  three years before the list starts again.

The frequency list is downloaded by hand, outside the repository:

```bash
curl -o /tmp/es_50k.txt https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/es/es_50k.txt
node scripts/build-tilde.mjs /tmp/es_50k.txt --check        # the answer list, checked, without Tatoeba
node scripts/build-tilde.mjs /tmp/es_50k.txt                # both files, hints included
node scripts/build-tilde.mjs /tmp/es_50k.txt --candidates   # common words not yet answers
```

The word list derived from FrequencyWords is under the same CC BY-SA 4.0, and
the sentences are Tatoeba's (CC BY 2.0 FR); both are credited in a footnote on
the game's page and in the files' headers. `test/tilde.test.js` checks the
scoring (accents and repeated letters), that the puzzle is a function of the
date, that every answer is a guess of the right length with a hint that does
not give it away, that every verb form is what its reading says, and that "did
you mean" finds the accented word.

## The chat page

The tutor is deliberately not a language model. It routes a question to one of
the things it can actually ground an answer in:

| Ask | Where the answer comes from |
| --- | --- |
| *conjuga tener en subjuntivo* | the local conjugation engine |
| *qué es «dijeron»* | a reverse index of 15,000 conjugated forms, built in ~100 ms on first use |
| *qué significa sobremesa* | `/api/dictionary` → RAE |
| *cómo se dice "I'm tired" en español* | `/api/translate` |
| *to say in Spanish*, or just *to say* | the search index, read backwards |
| *ser y estar*, *por y para*, *el subjuntivo*… | 22 hand-written grammar topics in `public/js/data/grammar.js`, in both languages |

**"to say in Spanish" is a question, even without a question in it.** Most
people ask for a word that way — the direction named, nothing asking for a
translation — and it used to fall through unanswered. It is now answered from
the conjugator's own search index read backwards: every verb there is stored with its English gloss, so *to say* finds
*decir* exactly, offline, and gives the whole paradigm rather than one word.
Multi-sense glosses are indexed under each sense, and under the bare verb too,
since a reader is as likely to type *say* as *to say*.

**"How do you say X" translates X, even when X is a grammar term.** It used to
hand back the topic instead — asking how to say *the subjunctive* got an essay
on the subjunctive and never the words *el subjuntivo*. Those are two different
questions and the site answers both: "how do you say" asks what the words are,
"what is" asks what it does. The translation leads and the note follows it,
since a reader who asked about the subjunctive is not worse off for getting
both.

Grammar questions wearing the same shape stay grammar questions. *the subjunctive
in Spanish* is scored as a topic on the phrase alone — the trailing "in Spanish"
is what made it look like a translation request — and *to be in Spanish* gets ser
and estar rather than a single verb.

A question that names a verb *and* asks about its forms gets that verb's table,
not a general essay — "how do you say tener in the past tense" is about tener,
not about the preterite. An exact topic match still wins, so "el subjuntivo"
stays an explanation.

Anything it can't ground, it declines — it says so rather than guessing. That's
the whole point: on a site whose value is being correct about Spanish, a
confident wrong answer costs more than an honest "outside what I cover".

It replies in the language you asked in, and carries that choice forward for
follow-ups that have no language signal of their own.

**There is no language model behind it.** Every answer comes from the
sources above, so nothing leaves the site except the dictionary and translator
lookups those sources already make, and there is nothing to meter: the chat has
no allowance, no streaming and no tape. If the translator is down, a question
that needed it gets *"the translator is unavailable right now, so I'd rather
not guess"* — it is not passed anywhere else.

### When the tutor cannot answer

A bare "outside what I cover" tells the reader what went wrong but not what to
do next. So a declined question comes back with two to four ways it *could*
have been asked, built from the reader's own words (`suggestRephrasings` in
`lib/tutor.js`):

> *is magari a nice word* → **what does magari mean** · **how do you say "is
> magari a nice word" in Italian** · …

The longest word left once the question's scaffolding is stripped is the one
most likely being asked about, so it gets a definition; a short question may
simply have been a phrase to translate, so it gets that too. A verb the
conjugator knows leads the list as **conjugate X**, because its table is the
richest answer the site has. The pack's own example questions fill whatever
is left, so the list is never empty. The wording of each shape lives in the
language pack's `REPHRASE` (`tutor-es.js`, `tutor-fr.js`, `tutor-it.js`), in
the language of the reply.

Clicking a suggestion asks it, exactly as written — so the reader learns the
phrasing the tutor understands by using it, rather than from a help page.

### Typing without accents

*jamon* is not in any dictionary. *jamón* is. Students do not type accents, so a
perfectly ordinary vocabulary question came back as "not found" — the reader
told nothing about something the dictionary knew all along.

The word is now looked up a second time with its accents put back, and the entry
says so. Where the accented spelling comes from differs by language: the **RAE
returns it in its own 404** (asked for *jamon* it suggests *jamón*), while the
Wiktionnaire needs its **search** index rather than opensearch — asked for
*flaner*, opensearch offers Breton words that merely start the same way, and
search returns *flâner*. The Wikizionario is asked the same way, and Italian
needs it more than either: it writes an accent only on a final stressed vowel,
so the words that lose one are the commonest in the language — *citta* →
*città*, *perche* → *perché*, *piu* → *più*.

The rule is deliberately narrow, and both halves of it matter:

- it runs **only when the word as typed was not found at all**, so *bebe* is
  never quietly turned into *bebé* — both are words, the first lookup succeeds,
  and this never runs;
- it accepts **only the same word with its accents restored**, so *jamon* is
  never turned into *jabón*, which is a different word rather than a carelessly
  spelled one.

`server/accents.js`.

### Where definitions come from

**The RAE, always** — that is the point of the page, and the Spanish wording is
the authoritative text. Wiktionary appears in two places and neither replaces
it: as a short English gloss beside the headword in English mode, and as a
stand-in only when the RAE itself cannot be reached, in which case the entry
says so plainly rather than letting the authority change silently.

### Where example sentences come from

From [Tatoeba](https://tatoeba.org) — real sentences by native speakers,
already paired with English translations (CC BY), free and unmetered. Where
Tatoeba has nothing for a word, a short template frame stands in for each
part of speech, and the page labels it as a template so nobody mistakes it for
a real sentence. No model writes examples: an invented sentence with a mistake
in it is exactly the kind of thing a student copies down.

The English gloss beside the headword comes from
[Wiktionary](https://en.wiktionary.org) (CC BY-SA), not from a translation of
the definition.

Corpus sentences are attached to the word rather than to a sense, because a
sentence merely contains the word — it does not promise to illustrate one
particular meaning. Tatoeba's search also returns relatives, so "madrugar" can
come back with "madrugador"; sentences containing the word itself are ranked
first, then the ones short enough for a learner to hold in their head.

The source of the definitions is credited once, in a small footnote at the
foot of the dictionary page — the RAE, the Wiktionnaire or the Wikizionario,
whichever is behind that side — rather than in the site-wide footer, which now
carries only the site's name.

### Hearing the word

A dictionary that cannot say the word out loud is half a dictionary for anybody
learning to speak, and spelling does not settle the sound in any of these
languages: *chaleureux*, *corazón*, *scegliere*. A speaker button sits beside
the headword — filled cone, stroked waves, the same drawing logic as the other
icons, because an all-outline speaker is mush at 16px.

**The budget is the shape of the feature.** The free ElevenLabs tier is 10,000
characters a month for the whole site, so only single words are spoken, every
clip is cached by word and by the browser, and a class of twenty-five looking up
*chaleureux* spends ten characters once rather than two hundred and fifty. The
guard against sentences lives next to the spending rather than only at the
route, because a length cap alone lets "the quick brown fox jumps over it"
through at 33 characters.

**The engine is told which language it is speaking** — `es`, `fr` or `it`. It
used to be left to infer it from the text, and one word is not much to infer
from: *couvercle* came back as "couvercol", an English speaker sounding out
French spelling. The v2.5 models take a language code and the site always knows
which side it is on.

Without a key the button removes itself rather than standing there failing.

### The translator

**DeepL is the only engine that translates**, for all three languages in both
directions (`server/translators.js`). Free tier is 500,000 characters a month,
and only a free key (ending `:fx`) is used, so it cannot be billed. No language
model translates either; the site has none.

**Wikipedia keeps names right.** Machine translation renders a name literally —
*Cuban Missile Crisis* becomes *crisis de los misiles cubanos*, which says the
missiles were Cuban — and Wikipedia's cross-language links hold the name each
language actually uses. So Wikipedia is asked one narrow question, which is a
lookup and not a translation:

- an input that is **a name as a whole** is answered with the established name,
  and DeepL is not asked at all;
- **names inside a sentence** are found in one request and swapped into DeepL's
  output in place of its literal rendering;
- when Wikipedia fails or has nothing, **DeepL's sentence stands** as it was.

Only spans that contain something other than everyday words are candidates, and
only titles Wikipedia capitalises as proper nouns count. Without that guard
"I am tired" came back as "I Am fatigué" — Wikipedia has an album called *I Am*.

When DeepL cannot answer — no key, the month's characters spent (456), a
refused key (403), the service down, the network, an empty reply — **the
translator says it is unavailable** and shows nothing else: the route answers
503 with `unavailable: true`. The page clears whatever translation was there
before, so an old one is never read as the answer to a new sentence, and puts
*"The translator is unavailable."* in its place, in the interface's language.
The tutor says the same thing in the chat. The server prints `Translator:
DeepL` or `Translator: unavailable` when it starts.

That is a deliberate retreat. There used to be a chain of fallback engines
beneath DeepL, and every rung of it produced answers that looked exactly as
trustworthy as DeepL's and were not — *"Good morning **Najlaa** how are you?"*
for *Buenos días, ¿cómo estás?*, and *Les rêves de chat noirs* by way of
Catalan. A student copies what the box says. **No translation is better than a
wrong one**: a translator that admits it is down is simply tried again later,
and a wrong one is learned.

The other thing laid over DeepL's answer is the site's own idiom table (below):
hand-checked pairs, put in only where DeepL rendered the idiom word for word.
That is a correction from data the site already vouches for, not a second
engine.

Failures are never cached, so DeepL coming back is noticed on the next
translation. Successes are cached for twelve hours.

The translator waits **900ms** after you stop typing rather than 650. Every
pause is a DeepL request against a shared monthly allowance, so a beat more
patience is a lesson's worth of headroom.

**The direction is the panes', never guessed.** The page sends `from` (the
source pane's language) and `to` (the target pane's) with every request, and
DeepL is always given `source_lang`, so a short word that is also a word
elsewhere (*hi*, *no*, *pain*) is read in the language it was typed in. The
route refuses (400) a request that does not name English and the side's
language, rather than reading anything but `from: 'en'` as the side's language
going into English. The page shows an answer only if it is for the text and
direction on screen, clears the target pane on any failure, and its swap button
carries the translation across only when it is the translation of what the
source pane holds (`public/js/lib/translator-state.js`).

### Idioms

Most idioms already survive translation — "it's raining cats and dogs" comes
back as *llueve a cántaros*, "he kicked the bucket" as *estiró la pata*. The
ones that do not come back word for word: *cost an arm and a leg* became *un
brazo y una pierna*.

The tempting repair is to flatten the idiom first — "it cost a lot" → *costó
mucho* — which is accurate and teaches the wrong thing, because Spanish has its
own idiom and a learner should meet it. So `server/idioms.js` pairs each idiom
with its **equivalent** rather than a paraphrase, and the plain meaning is shown
beside the translation as a note:

> it cost an arm and a leg **=** costó un ojo de la cara
> *to be extremely expensive*

Hand-written and hand-checked, like the grammar notes, and only the idioms a
translator actually gets wrong are listed. Matching ignores case and accents,
works inside a sentence, and is capped at two notes per translation.

**"Gets wrong" has to mean this rendering, not this idiom in general.** The
stored form is a citation — *llueve a cántaros*, third person present — and an
engine that produced the idiom in some other inflection has got it right. Pasting
the citation form over *está lloviendo a cántaros* gives **"está llueve a
cántaros"**: worse than the literal translation the feature exists to repair, and
wrong in a way a learner would copy.

So the idiom is only put in where it is genuinely absent, checked on both the
sentence and the span, by comparing the part of it that does not inflect. That
is everything after the verb in Spanish; the French forms open with a pronoun, so
the tail is checked too, and either hit counts. The test is deliberately
generous — a false yes leaves the engine's wording alone and shows the note,
which costs nothing, while a false no breaks the grammar.

The note is shown either way. The pairing is the thing being taught.

One more place the citation form does not fit: right after an auxiliary the
engine has already written. Spanish and Italian build the progressive the same
way — *está* + gerund, *sta* + gerund — so where the translation ends in a form
of *estar* or *stare*, an idiom that has a progressive form is put in as that:
*sta piovendo a catinelle*, not *sta piove a catinelle*. French has no entry
there, because its progressive is *être en train de* and an idiom dropped in
after one gives "il est en train de en train de pleuvoir". The Italian pattern
lists only the forms of *stare*, and leaves out *state*, which is just as often
the participle of *essere*.

There is one table per language — 27 Spanish, 29 French, 36 Italian, 34
German, 35 Portuguese — rather
than one table with extra columns, because the sets barely overlap: the idioms a
translator fumbles going into Spanish are not the ones it fumbles going into
French, and half of each list has no counterpart in the others. French gets
*coûter les yeux de la tête*, *casser sa pipe*, *quand les poules auront des
dents*; Italian gets *costare un occhio della testa*, *in bocca al lupo*, *ogni
morte di papa*. Where a well-known English idiom has no true Italian
counterpart it is left out rather than matched with a near miss.

### The teacher's lock (removed)

There used to be a padlock that sealed the site for every open page at once
until a teacher unlocked it. It was taken out; how it worked, every file it
touched, and how to put it back from git are in
[docs/teacher-lock.md](docs/teacher-lock.md).

### The settings menu

`public/js/lib/settings.js`. Two choices live in it, and both used to be
controls of their own in the header: **light or dark**, drawn as a sun and a
moon, and **the language of the interface** — the language the site is about,
or English. Neither is something a student reaches for mid-lesson, so the
header carries only the page links.

Each is a choice of two, with the current one marked, rather than a toggle. A
toggle shows the option you are *not* on, which reads backwards half the time.

### Switching subject

The subject is the address. `/es`, `/fr` and `/it` are the three sides of the
site, and `public/js/lib/study.js` reads which one you are on from the first
part of the path (`studyFromPath`); nothing about it is kept in the browser's
storage. Views link through `page()` rather than writing `/conjugacion` by hand,
so a link never drops a reader from the Italian side onto the Spanish one, and
`pageOf()` takes the prefix back off for the router.

So the way to another language is the home page: the wordmark goes there, and a
box goes from there to the language's own front page. A link someone sends you
opens the language they were reading, rather than whichever one your own browser
happened to visit last.

Every page keeps what you looked at in the query — `?v=parler`, `?q=sobremesa` —
and the query belongs to the address of one language, so moving to another
starts the page empty rather than loading a French verb into the Italian
conjugator. The chat clears too.

### Site language

The language choice in the settings menu changes the language of the interface
and nothing else: *Español* or *English* on the Spanish side, *Français* or
*English* on the French one, *Italiano* or *English* on the Italian one. Nothing
is behind a passcode.
Strings live in `public/js/lib/i18n.js`; a language change re-renders the
current view.

What is remembered is the choice of English, not a language code. Somebody
reading the Spanish side in English and then picking Italian on the home page
meant "in English" rather than "in Spanish", so English carries across every
language, and otherwise the interface speaks whatever the site is about.

What the site is *about* stays in its own language either way — verb forms,
dictionary headwords, the subject pronouns in the conjugation tables. Grammatical labels do
follow the interface, and so do grounded chat answers: ask in English while the
site is in Spanish and the conjugation still comes back in Spanish, because that
is the language you chose to work in.

In English the conjugation tables lead with the English tense name and keep the
Spanish one underneath. Capitalisation belongs to the role rather than the
string, so the leading name is always capitalised and the hint never is.

### The profe's interjections

Three expressions she actually used, spelled as the RAE has them, fired on the
kind of moment that earned them rather than on every message:

| | When |
| --- | --- |
| **¡Olé!** | a word found in the dictionary |
| **¡Mecachis en todo!** | a question outside what the tutor covers |
| **¡La madre que me parió!** | a verb that is both irregular *and* stem-changing |

French has counterparts on the same three moments — *Et voilà !*, *Zut alors !*,
*Oh là là !* — fired where a verb is both irregular and takes *être*, which is
about as much as one French verb can ask of a learner. Italian has *Ecco qua!*,
*Accidenti!* and *Mamma mia!* among a few others, the last fired on the same
pairing — irregular, and conjugated with *essere*. All of them are stand-ins;
only the Spanish ones are things she actually said.

## The French side

`/fr`, reached from its box on the home page, is Profe as a French site.

What changes:

| | |
| --- | --- |
| the interface choice | *Français* or *English* |
| the translator | French ↔ English through DeepL, with French idioms |
| the conjugator | French tables, and the three tabs become **-er / -ir / -re** |
| the dictionary | a free French dictionary, credited where its licence requires it |
| the tutor | French grammar, French verb forms, answers in French |
| the interface | every string, in French or English |
| the picture | the Eiffel Tower |

What does not change: the theme and the shape
of every page. It is the same site pointed at a different language, not a
second site.

The sides never mix. Ask a French question on the Spanish side and the tutor
declines it, and the other way round — each has its own grammar notes, its own
verb list and its own dictionary, and the chat clears when you switch, because
a Spanish transcript is not history a French tutor could have produced.

### How it is put together

One axis was added — `public/js/lib/study.js`, the language the site is *about*
— and everything language-specific hangs off it. It is deliberately separate
from `lib/i18n.js`, which is the language of the *chrome*: on the French side
the interface is French or English, on the Spanish side Spanish or English, and
someone who chose English stays in English across the switch.

The routing that decides what a question means is **shared**. `lib/tutor.js`
holds it, and `lib/tutor-es.js`, `lib/tutor-fr.js` and `lib/tutor-it.js` are
packs it reads: the conjugation engine to call, the words that signal an intent,
the shape of the paradigm, and the sentences the tutor says in its own voice.
That was worth the refactor — the interesting behaviour is all in the routing,
and three copies of it would have drifted apart within a week. The conjugation
page works the same way: one renderer, three sets of tense lists.

The string tables are the exception, and are duplicated on purpose. The English
half differs too — every mention of the dictionary behind each side is a
different sentence — so extra columns would have made a table of near-misses.

### The French conjugator

`public/js/lib/conjugator-fr.js`, built the same way as the Spanish one — rules
first, data only where rules run out:

1. **Regular endings** for the three groups: `-er`, `-ir` with the `-iss-`
   infix, and `-re`. The `-oir` verbs are irregular to a verb.
2. **Spelling that only preserves the sound** — `commencer → commençons`,
   `manger → mangeons`, `payer → paie`.
3. **The mute-e stem changes** — `lever → lève`, `appeler → appelle`,
   `acheter → achète`, `préférer → préfère`.
4. **Explicit irregulars**, inherited by prefixed derivatives, so `comprendre`
   comes free from `prendre` and `découvrir` from `couvrir`.

Two things have no Spanish counterpart and shape the code.

**The auxiliary.** Compound tenses take *avoir* or *être*, and the *être* ones
agree with their subject, so the table shows `je suis allé(e)` and `nous sommes
allé(e)s` rather than one string. Which auxiliary a verb takes is a chip on the
verb card, because it is half of learning its compound tenses.

**The stem splits rather than shifting.** French changes the stem before a
*mute* ending — je, tu, il, ils of the present and subjunctive — and leaves it
alone before nous and vous, where the ending is heard. Every verb carries a
strong stem and a weak one; for most verbs they are the same string.

The rules that took the most care:

- **`-eler` / `-eter` are checked before the plainer `e_er` shape**, because
  their stems satisfy both — otherwise *appeler* comes out *j'apèle*.
- **A single consonant after `e`, but one or two after `é`.** *lever → lève* and
  *régler → règle*, while *rester* stays *je reste* — two consonants after the
  `e` and the rule does not apply. That one line is the difference between
  correct French and *je rèste*.
- **`é` keeps its accent through the future** where `e` does not:
  *je préférerai*, but *je lèverai*.
- **`percevoir` is a prefixing of `cevoir`, not of `voir`.** Spelled out as its
  own entry it fell through to the shorter base and came back *je percevois*.
- **The `-uire` family is a rule**, not twelve near-identical entries, and a
  handful of them end in `-ui` rather than `-uit`.

`npm test` checks 163 reference forms against the Bescherelle paradigms, and a
further 183 that the page's tense lists and the engine's tables agree — a tense
named on the page but absent from the table would otherwise show as a quietly
missing row.

### Where French definitions come from

**There is no queryable authority for French** the way the RAE is for Spanish.
The obvious candidate publishes no API, its search is a POST so no URL carries a
word, and its entries live at opaque ids resolvable only by running its
JavaScript. Scraping that would be fragile and unkind.

So definitions come from the **Wiktionnaire** — French definitions of French
words, CC BY-SA — which `server/dictionary-fr.js` reads as wikitext and
normalises into exactly the shape the RAE route already returns, so the page and
the tutor never learn which dictionary answered. Every entry carries a single
line at its foot naming the source and its licence, which CC BY-SA requires,
and the page itself has a small footnote saying where its definitions come
from. It is a footer rather than a banner: the page does not
lecture the reader about where its words came from, and does not hide it
either.

Example sentences come from Tatoeba as before, asked for French rather than
Spanish; the English gloss beside the headword comes from the French section of
en.wiktionary.

Lookups follow redirects, which is not a detail: a French headword is titled
with a typographic apostrophe — *aujourd’hui*, *presqu’île*, *d’accord* — and
nobody types one. The straight-apostrophe spelling is a redirect on the wiki, so
three of the commonest words in the language used to come back "not in the
dictionary" until it was asked to resolve them.

**One lookup is up to three Wikimedia requests** — the entry, a search when the
word was typed without its accents, and that English gloss — so a class of
twenty-five looking words up at once is a burst, and Wikimedia answers a burst
with 429s that persist for a while afterwards. A dictionary that dies the moment
a whole class uses it is not a dictionary. `server/throttle.js` therefore holds
the calls to three lanes with a gap in each.

Three is measured, not guessed. Twenty-five simultaneous lookups, run twice
over: one lane took 75s, three took 23s, six took 40s, and none of them drew a
429 — past three the host simply stops answering any faster, so further lanes
queue behind its own pacing instead of the queue's. Before the throttle the same
sweep returned 6 of 22.

### The French translator

DeepL, as on every side, and nothing beneath it. French was the language the old
fallback chain served worst — its last rung had no English–French pair and
went through Catalan, so *The black cat sleeps on the old table* came back as *Les
rêves de chat noirs dans la table vieille* — and it is the clearest case for the
rule that the translator would rather say it is unavailable than say that.

## The Italian side

`/it` is Profe as an Italian site, built exactly the way the French side is:
the same pages, the same router, and a pack of its own for
everything that is about the language.

What changes:

| | |
| --- | --- |
| the interface choice | *Italiano* or *English* |
| the translator | Italian ↔ English through DeepL, with Italian idioms |
| the conjugator | Italian tables, and the three tabs become **-are / -ere / -ire** |
| the dictionary | the Wikizionario, credited where its licence requires it |
| the tutor | Italian grammar, Italian verb forms, answers in Italian |
| the interface | every string, in Italian or English |
| the picture | the Leaning Tower of Pisa |

As with French, the sides never mix: the Italian tutor declines a Spanish
question, and the chat clears when you change language.

### The Italian conjugator

`public/js/lib/conjugator-it.js`, with its data in `public/js/data/verbs-it.js`.
Rules first, data only where rules run out:

1. **Regular endings** for the three conjugations, `-are`, `-ere` and `-ire`.
   The `-isc-` verbs — *capire → capisco*, against *dormire → dormo* — cannot be
   told apart from the outside: history and analogy put a verb in the group,
   not its spelling. So `ISC_VERBS` is a closed
   list.
2. **Spelling that only preserves the sound** — `cercare → cerchi` (c → ch),
   `pagare → paghiamo` (g → gh), `cominciare → cominci` (ci → c),
   `mangiare → mangi` (gi → g), `studiare → studi` (ii → i). *inviare* is the
   exception that needs its own short list: its i is stressed and a vowel in its
   own right, so it survives — *tu invii*.
3. **The contracted infinitives** — `-durre`, `-porre`, `-trarre` — which are
   regular from the longer form they were cut down from: *tradurre* conjugates
   as *traducere*, *porre* as *ponere*. That is also why they are filed, and
   reported, as `-ere` verbs: it is where their full infinitives put them.
4. **Explicit irregulars**, about ninety-five of them, inherited by prefixed
   derivatives listed in `PREFIXABLE`, so `ottenere` comes free from `tenere`
   and `rifare` from `fare`. An Italian prefix can move the written accent —
   *fa* but *rifà* — so the engine adds it and the data stays plain.

Three things shape the code beyond what the other two engines needed.

**The 1-3-3 passato remoto.** An irregular passato remoto is irregular in
exactly three persons — io, lui, loro (*presi, prese, presero*) — while tu, noi
and voi stay regular (*prendesti, prendemmo, prendeste*). So most entries record
one strong stem and the engine fills in the rest.

**The auxiliary.** Compound tenses take *avere* or *essere*, and after *essere*
the participle agrees with its subject, so the table prints both genders the way
an Italian grammar does: `sono andato/a`, `siamo andati/e`. `ESSERE_VERBS` lists
the verbs by name, derivatives included, because a prefix can change the
auxiliary — *venire* takes *essere*, *mantenere* always takes *avere*. The table
gives the intransitive reading (*sono salito*, not *ho salito le scale*) and the
grammar note covers the rest. As on the French side, the auxiliary is a chip on
the verb card.

**Reflexive pronouns are part of the forms.** Spanish and French can leave them
out of a table and nobody minds; an Italian reflexive is learned *as* "mi
alzo", and its compound tenses change auxiliary. So *alzarsi* is conjugated with
its pronouns in the table — `mi alzo`, `mi sono alzato/a` — and is reported
under its citation form, so a link made from the result comes back to the same
table.

The conditional is a mood of its own in Italian grammar. It is filed under
*indicativo* here, as the tenses *condizionale* and *condizionale passato*, the
same way French files its conditionnel under the indicatif: the page draws two
moods of two tables each, and a third mood with a single row in each table
would only be a gap in the layout. The imperative carries a polite *Lei* beside
tu, noi and voi, because it is learned as part of the imperative even though it
is borrowed from the subjunctive.

`npm test` checks 272 reference forms against the Treccani and Zanichelli
paradigms.

### Where Italian definitions come from

The same situation as French. The Accademia della Crusca answers questions
rather than publishing a dictionary, and the commercial dictionaries — Treccani,
Zingarelli, Hoepli — publish no API and do not license their text for reuse.

So definitions come from the **Wikizionario** (it.wiktionary.org, CC BY-SA),
which `server/dictionary-it.js` reads as wikitext and normalises into exactly
the shape the French lookup returns, which is itself the shape the RAE route
returns. The page and the tutor never learn which dictionary answered, and the
entry carries the same one-line credit at its foot. Its markup is its own rather
than a dialect of the Wiktionnaire's, so little of the French parser could be
reused beyond the generic template and link handling: a part of speech is a bare
template like `{{-sost-|it}}` rather than a heading, and `{{-pron-}}` with no
language is the *pronunciation*, not the pronoun. Register labels come from the
wiki's own template category rather than from guesswork — `{{Lett}}` reads like
*letterario* and means *letteralmente*.

Example sentences come from Tatoeba, asked for Italian; the English gloss beside
the headword comes from the Italian section of en.wiktionary.

A word typed without its accent is looked up again through the wiki's search
index, as for French: *citta* → *città*, *perche* → *perché*, *piu* → *più*.
Where the search offers both a grave and an acute spelling its own order
decides, and the rarer *á í ó ú* spellings go to the back. The calls share
`server/throttle.js` with the French dictionary.

Two gaps are known and left as they are:

- **Synonym lists are per page, not per part of speech.** The Wikizionario keeps
  one synonyms section below every entry and marks which lines belong to which
  part of speech with a qualifier. Lines before any qualifier go to the first
  part of speech, which is usually right and sometimes is not.
- **A placeholder page is not found.** Senses written as `{{Nodef}}` —
  "definition missing" — are dropped, since a placeholder is worse than nothing,
  and a page made only of them answers as not in the dictionary.

### The Italian tutor

`public/js/lib/tutor-it.js` is the third pack for the shared router, and
`public/js/data/grammar-it.js` holds its 20 grammar topics, in Italian and
English: essere and avere, the passato prossimo, passato prossimo against
imperfetto, the congiuntivo, gender and articles, prepositions with the
article, the partitive, object pronouns single and combined, *ci* and *ne*,
negation, adjectives, the future, the conditional and *se* clauses, *sapere*
and *conoscere*, *piacere*, *tu* and *Lei*, reflexive verbs, comparatives and
superlatives, *da*, *per* and *fa* for time, and double consonants and written
accents.

Where standard Italian and everyday speech part ways — the congiuntivo after
*penso che*, *gli* for "to them" — the notes say so rather than pretend the
spoken form does not exist. And very common short words — *ci*, *ne*, *da*,
*per* — are not keywords on their own, because they turn up in half of all
Italian questions.

### The Italian translator

DeepL, and nothing beneath it — when DeepL cannot answer, the page says the
translator is unavailable. Pronunciation goes to ElevenLabs with the language
code `it`.

## The German side

`/de` is Profe as a German site. What changes:

| | |
| --- | --- |
| the interface choice | *Deutsch* or *English* |
| the translator | German ↔ English through DeepL, with 34 German idioms |
| the conjugator | German tables, and the three tabs become **weak / strong / mixed** |
| the dictionary | the German Wiktionary, credited where its licence requires it |
| the tutor | 23 German grammar notes, German verb forms, answers in German |
| the picture | the Brandenburg Gate, with a pretzel |

### The German conjugator

`public/js/lib/conjugator-de.js`, with its data in `public/js/data/verbs-de.js`.
German does not sort its verbs by ending, so the tabs are its own three classes,
**schwach, stark, gemischt** (machen, geben, bringen), named through
`CLASS_LABELS` where the Romance engines name an ending. The rules: weak endings
with the *e* put in after *t*, *d* and consonant + *m/n* (arbeitest, öffnet) but
not where a strong verb changes its vowel (hält, lädt); the present vowel change
of *du* and *er* (fährst, gibst, liest, nimmst); *-eln* and *-ern* (ich sammle,
wir sammeln); the mixed verbs; the modals and *wissen*; *sein, haben, werden,
tun*; Konjunktiv II with its umlaut (käme, ginge) and Duden's forms where two
exist (stünde, hülfe); the weak Konjunktiv II, which is the Präteritum; and
**separable prefixes**, which come off and go to the end (*stehe auf, bin
aufgestanden, aufzustehen*) and are a chip on the verb card, against the
inseparable ones (*be-, ent-, ver-* …) and the dual ones decided by list.
Strong and mixed forms are inherited by prefixed derivatives (verstehen ←
stehen, ankommen ← kommen, with the auxiliary following the particle, not the
prefix). Only the anomalous verbs are flagged irregular; a strong verb's class
chip already says so, and its ablaut cells are highlighted.

A German noun is never written small, so the page keeps the capital on a tense
name even where it is the smaller of the two in a row (Präteritum under *simple
past*). `npm test` checks about 430 reference forms, and the engine was compared
cell by cell against Wiktionary's Flexion tables for 173 verbs.

### Where German definitions come from

The **German Wiktionary** (de.wiktionary.org, CC BY-SA), read as wikitext by
`server/dictionary-de.js`. Two German things shape the lookup. **Case**: the
route lowercases every query and German nouns are capitalised titles, so both
spellings are asked for in one request and the one that is a word of its own
wins (*essen* the verb; *Fliege*, since lowercase *fliege* is only a form).
**Umlauts and ß**: *madchen*, *maedchen* and *Mädchen* are the same word to a
student, as are *strasse* and *Straße*, so the restoration covers the *ae/oe/ue*
and *ss* spellings as well as missing diacritics, under the same narrow rule as
the other sides. The German project calls itself plain "Wiktionary"; its source
key is `wiktionary-de`, because the page reads `wiktionary` as the Spanish
side's stand-in notice.

### The German translator

DeepL, and nothing beneath it. Two things the Romance sides did not need. German
puts the verb second in a main clause and last in a subordinate one, so the
check that DeepL has already produced an idiom (the signature of its citation
form) fails for most German entries; every German entry therefore names its
**core**, the run of words that never moves or inflects (*ein Vermögen*, *Nagel
auf den Kopf*), and that is what is looked for. And a German idiom that opens
with a noun keeps its capital wherever it lands in a sentence (*Hals- und
Beinbruch*). Wikipedia's names are checked on the English title rather than the
German one, since a German title capitalises every noun and so says nothing
about whether it names something.

## The Dutch side

`/nl` is Profe as a Dutch site, built the way the German side is. The
interface is *Nederlands* or *English*; the translator is Dutch ↔ English
through DeepL with 35 Dutch idioms, each with a `core` for the same reason the
German ones have one; the dictionary is **WikiWoordenboek** (nl.wiktionary.org,
CC BY-SA, `server/dictionary-nl.js`); the tutor has 23 Dutch grammar notes; the
picture is a brick tower mill with a wheel of cheese.

`public/js/lib/conjugator-nl.js` sorts verbs into the three tabs a Dutch learner
meets first, **weak with -te, weak with -de, strong** (werken, spelen, kijken),
with *gemengd* and *onregelmatig* as further classes. Its rules are the spelling
of the stem (lopen → loop, loopt; zitten → zit; leven → leef; reizen → reis) and
the unstressed-syllable exception to it (wandelen → wandel, not *wandeel*),
't kofschip for -te and -de decided on the infinitive's own consonant (leven →
leefde), the past participle with and without *ge-*, the seven strong classes
with their singular and plural past (kreeg, kregen), separable prefixes (bel
op, opgebeld, op te bellen), and *zijn* against *hebben*. Dutch keeps its
subjunctive only in set phrases, so that mood has one row and no compound
table. `npm test` checks about 330 reference forms, and the engine was compared
against Wiktionary's tables for 141 verbs.

## The Portuguese side

`/pt` is Profe as a Portuguese site, built the way the French and Italian
sides are. Its Portuguese is **Portugal's**, in the spelling of the 1990
Orthographic Agreement, as the site's Spanish is Spain's: *falámos* against
*falamos*, *estar a fazer*, *tu* beside *você*. Where Brazilian usage differs
in something a learner will meet, the grammar notes say so rather than pretend
the other norm does not exist. DeepL is asked for `PT-PT`; `TARGETS` in
`server/deepl.js` is the one line to change for Brazil.

What changes:

| | |
| --- | --- |
| the interface choice | *Português* or *English* |
| the translator | Portuguese ↔ English through DeepL, with 35 Portuguese idioms |
| the conjugator | Portuguese tables, the three tabs **-ar / -er / -ir**, and the personal infinitive |
| the dictionary | the Wikcionário, credited where its licence requires it |
| the tutor | 23 Portuguese grammar notes, Portuguese verb forms, answers in Portuguese |
| the picture | the Tower of Belém, with a pastel de nata |

### The Portuguese conjugator

`public/js/lib/conjugator-pt.js`, with its data in `public/js/data/verbs-pt.js`.
Rules first, data only where rules run out: the regular endings for the three
conjugations; the spelling alternations that only keep a sound (*ficar →
fiquei*, *começar → comecei*, *conhecer → conheço*, *dirigir → dirijo*); the
vowel alternations of the *-ir* verbs (*preferir → prefiro*, *dormir → durmo*,
*subir → sobes*), the *-ear* and *odiar* groups, *-uir*, *-air* and *-oer*; and
the irregulars, inherited by their derivatives with the accents a prefix moves
(*manter → mantém, mantêm*; *propor ← pôr*; *intervir → interveio*).

Three things the other engines did not need. **The personal infinitive** is an
infinitive that takes endings (*para falarmos*), so it is a mood of its own on
the page, after the subjunctive. **Every compound tense takes *ter***, so there
is no auxiliary chip. **Double participles** are shown as both (*aceitado /
aceite*) and the compound tenses use the one that goes with *ter* (*ganho,
gasto, pago* among them). The conditional is filed under the indicative, as
French and Italian file theirs. `npm test` checks 467 reference forms, and the
engine was compared cell by cell against Wiktionary's tables for 256 verbs
(18,463 cells), taking Portugal's form wherever the two norms differ.

### Where Portuguese definitions come from

The **Wikcionário** (pt.wiktionary.org, CC BY-SA), read as wikitext by
`server/dictionary-pt.js` into the shape the other dictionaries return. A word
typed without its accents is looked up again through the wiki's search (*acao
→ ação*, *voce → você*, *coracao → coração*), under the same narrow rule as the
other sides: only when the word as typed was not found at all, and only the
same word with its accents put back.

### The Portuguese translator

DeepL, and nothing beneath it. Portuguese builds its progressive with *estar*
and, in Portugal, *a* and the infinitive (*está a chover a potes*), so an idiom
with a progressive form carries it with its *a*, and where DeepL has already
written the *a* the infinitive alone goes into the slot.

## The Japanese side

`/ja` is Profe as a Japanese site. The interface is *日本語* or *English*.

| | |
| --- | --- |
| the translator | Japanese ↔ English through DeepL (`JA`), with 38 Japanese idioms and proverbs (朝飯前, 一石二鳥, 猿も木から落ちる) |
| the dictionary | the Japanese Wiktionary (ウィクショナリー日本語版, CC BY-SA, `server/dictionary-ja.js`) |
| the tutor | 15 grammar notes (`data/grammar-ja.js`): は and が, the particles, the three scripts, verb groups, polite and plain forms, the te form, the past and the negative, adjectives, counters, keigo, word order, こそあど, giving and receiving, いる and ある, pronouns |
| the word of the day | 100 words, each written in kanji carrying its reading in kana |
| the pictures | Mount Fuji and the Chūreitō pagoda, Kinkaku-ji, Fushimi Inari, sushi, Himeji Castle in cherry blossom |

**What it does not have.** There is **no conjugation page**: the tables are built on persons and tenses, and a
Japanese verb has neither (食べる is *I eat*, *you eat* and *they will eat*). The route is left out the way Tilde is
left out of the other sides (`except` in `public/js/app.js`, and the menu link hidden in `styles.css`), so
`/ja/conjugacion` is the Japanese front page. Asked to conjugate, the tutor says there are no tables yet, gives the
word's dictionary entry and points to the notes on verb groups, polite forms and the te form. **Tilde** stays Spanish,
as on every other side.

**Where Japanese definitions come from.** A word in kanji is often only a pointer on the wiki (食べる says *see たべる*,
木漏れ日 says *こもれび を参照*): one hop is followed, and the entry shows the word as it was typed with its reading
beside it. A kana page that holds several words (は is 歯, 葉 and the particle) labels each sense with the word it
belongs to. A word typed in Latin letters is read as Hepburn romaji and looked up in hiragana (*neko* → ねこ), so the
dictionary works without a Japanese keyboard.

**What Japanese changed in the shared code.** Japanese writes no spaces, so: the corpus finds the word anywhere in a
Tatoeba sentence and accepts Japanese sentence lengths and full stops; `fold()` in `server/idioms.js` keeps kana and
kanji (it used to keep a to z only, which would have folded every Japanese idiom to nothing); a Japanese grammar
keyword is found anywhere in a question when it is specific (a kanji in it, or four kana or more) and only as the
whole question when it is not (は, です); and the tutor reads two extra patterns, `defineStudy` and
`translateIntoStudy`, for questions that put the word first (猫ってどういう意味, 「I'm tired」は日本語で何と言う).
The chat folds questions with NFD, which splits が into か and a combining mark, so the dictionary route composes the
query again before looking it up.

## Design

Modelled on [investors.duolingo.com](https://investors.duolingo.com/), measured
from the live page rather than eyeballed: a white page, huge chunky **lowercase
headings in one colour** — a soft blue, `#4B9AF3`, halfway between the
periwinkle of Minecraft's blue axolotl and Duolingo's blue, rather than
Duolingo's green —
grey body text (`#4B4B4B`), and cards
and buttons with a **2px border and a 4px bottom edge** (`#E5E5E5`, 12–16px
corners) that press down two pixels when clicked. That blue is the primary
button, the links, and what is selected — a chosen language card, the active tab, the
interface language — the way Duolingo marks a chosen answer. The translator's
English side is marked orange so the two panes stay apart. Gold is for notices and idioms; red for irregular forms.

**Fonts.** Duolingo's own faces, Feather Bold and DIN Round, are not free.
**Fredoka** stands in for Feather on the big headings and **Nunito** for DIN
Round everywhere else, both from Google Fonts.

**The header is Duolingo's**: the mark and the lowercase wordmark on the left;
plain uppercase links on the right, light grey, a shade darker on hover and for
the page you are on; then the settings gear, drawn as a Duolingo button. On a phone the links move to a row of their own under
the logo, spread edge to edge. **There is no menu button at any width.**

**The illustrations are drawn SVGs in `public/assets/art/`**, generated by
`scripts/draw-art.py` (standard library only; run it again after editing):

| | |
| --- | --- |
| `logo.svg` | the globe's sphere alone, drawn like Duolingo's own earth — pale blue sea, lime land, pale clouds. Also the favicon (the script copies it). |
| `mascot.svg` `mascot-dark.svg` | the home page: an object rather than a mascot — a desk globe, its sphere drawn like Duolingo's own earth on investors.duolingo.com (a pale sky-blue sea, chunky lime land running off the edge, pale cloud pills, no shading), on a gold half-ring and foot — floating free, no floor, between three matching greeting bubbles, *¡Hola!*, *Bonjour* and *Ciao*. The dark version has the bubbles in the dark theme's colours; an `<img>` cannot take the page's colours, so `lib/art.js` swaps between the two as the theme changes. |
| `es.svg` `fr.svg` `it.svg` `de.svg` `nl.svg` `pt.svg` | each language's landmark, floating free with no ground or trees, and a small Duolingo-style picture of the country overlapping it at the lower right: the Sagrada Família with a bottle and glass of wine, the Eiffel Tower with a croissant, the Tower of Pisa (drawn upright) with a bowl of pasta, the Brandenburg Gate with a pretzel, a brick tower mill with a wheel of cheese, the Tower of Belém with a pastel de nata. On its card on the home page and in its front page's hero. The script prints where each landmark stands on its canvas, which is what the home page's crane is placed from. |
| `translator.svg` `conjugator.svg` `dictionary.svg` `chat.svg` | the tilted icons on the feature cards and at the top right of each page, as on Duolingo's investor cards |
| `tilde.svg` | Tilde's card and page: three letter tiles fanned out in the game's colours, the green one in front carrying a tilde |
| `soon.svg` | the *More languages* card |

The globe is original, in the site's blue (`#4B9AF3`), and nothing is copied from Duolingo's artwork. The Eiffel Tower
follows a reference drawing for its proportions, in a clean bronze, plain, with no bracing or bands. The style is theirs: flat shapes with no outlines, a
darker shade down one side, rounded everything, no white
highlight spots, and no sun or confetti. The script asserts that every shape stays inside
its canvas and that everything that should touch does — the globe's ring passing under
its sphere to the stem, the greeting bubbles clear of it, the Sagrada Família's towers on its façade, the
Pisa drums stacked without a gap — that each landmark and its country picture are centred together, and that the Eiffel Tower keeps the real one's proportions
(1.85 times as tall as its base is wide, decks at about 22%, 42% and 87% of its
height) — and every picture was rendered on both
the white and the dark background and looked at before it was kept.

**Everything is still.** No transitions, no animations, no canvas: the old
animated network behind the hero, the parallax wallpaper and the thrown confetti
are gone. Waiting is three still dots.

**The photographs are retired, not deleted.** The six city wallpapers (Madrid,
Paris, Rome; day and night) are in `archive/wallpapers/`, outside `public/`, so
they are kept but never served or loaded.

**Light and dark.** Light is the default, as Duolingo's page is; dark is a
choice in the settings menu, and uses Duolingo's own dark palette — deep
blue-grey `#131F24` rather than black, slate borders, and a lighter blue for
headings. The choice
is stamped onto `<html data-theme>` by an inline script before the first paint,
so the page never flashes the wrong one.

**Checkboxes are drawn, not the browser's**: a rounded box with a thick bottom
edge that fills blue with a white tick.

**No rubber-band bounce** at either end of the page (`overscroll-behavior`).

Icons inside buttons are drawn sprites in `public/js/lib/dom.js`, not emoji or
text glyphs, which render differently on every platform.

## Configuration

The conjugator, the grammar notes and the tutor work with no setup at all. The
translator and pronunciation need a key each, and the dictionary works without
one but runs out quickly:

```bash
cp .env.example .env      # then put your keys in it
```

| Variable | Effect |
| -------- | ------ |
| `DEEPL_API_KEY` | The translator. A free key (ending `:fx`); without one the translator says it is unavailable. |
| `RAE_API_KEY` | Optional. Raises rae-api.com's limits from 100 lookups a day to 5,000. |
| `ELEVENLABS_API_KEY` | Pronunciation on the dictionary page. Without it the speaker button removes itself. |
| `ELEVENLABS_VOICE_ID` | Optional. A premade voice; the default is a clear educator voice. |
| `PORT` | Defaults to `4000`. |

Those three keys and the passcode are the only settings that matter. There is
no model key to set, because there is no model.

Without a key:

- **Translation** is unavailable without a DeepL key, and the page says so rather than guessing.
- **Pronunciation** is simply not offered.
- **Example sentences** still come from Tatoeba, which needs no key, and fall back to a per-part-of-speech template, labelled as such in the UI.
- **Chat** answers from the site's own data, and offers rephrasings for the rest.

### External services

Everything the site talks to, and nothing else:

| Service | What for | Key |
| --- | --- | --- |
| [DeepL](https://www.deepl.com/pro-api) | translation, every language both ways | `DEEPL_API_KEY` |
| [Wikipedia](https://www.wikipedia.org) | the established names inside translations | none |
| [rae-api.com](https://rae-api.com) | Spanish definitions, and the RAE's Spanish conjugation tables | `RAE_API_KEY`, optional |
| [fr.wiktionary.org](https://fr.wiktionary.org), [it.wiktionary.org](https://it.wiktionary.org), [de.wiktionary.org](https://de.wiktionary.org), [nl.wiktionary.org](https://nl.wiktionary.org), [pt.wiktionary.org](https://pt.wiktionary.org) | definitions on every side but the Spanish one | none |
| [en.wiktionary.org](https://en.wiktionary.org) | the English gloss beside a headword | none |
| [Tatoeba](https://tatoeba.org) | example sentences; Tilde's hints, asked once when its list is built, never by the site | none |
| [ElevenLabs](https://elevenlabs.io) | pronunciation | `ELEVENLABS_API_KEY` |
| [Google Fonts](https://fonts.google.com) | Fredoka and Nunito, loaded by the visitor's browser | none |

Plus the hosts themselves — GitHub Pages for the page, Google Apps Script for the server. Every one of them is used
on a free tier.

## Where things live

Files marked **·fr** or **·it** are the French or Italian counterpart of the one
above them.

```
server/
  index.js              express app: /api routes, static files, SPA fallback
  study.js              the languages a route accepts; anything else is Spanish
  corpus.js             Tatoeba sentences and Wiktionary glosses, any language
  throttle.js           three lanes onto Wikimedia, so a whole class at once
                        does not draw a 429
  translators.js        DeepL, with Wikipedia's names and the idioms laid over
  idioms.js             one idiom table per language
  deepl.js              the translator; a free key only
  speech.js             pronunciation: one word, cached, told which language
  accents.js            puts back the accents a student did not type
  dictionary-fr.js   ·fr a free dictionary, parsed from wikitext
  dictionary-it.js   ·it the Wikizionario, parsed the same way into the same shape
  dictionary-de.js   ·de the German Wiktionary, likewise: both cases, umlauts and ß
  dictionary-nl.js   ·nl WikiWoordenboek, likewise
  dictionary-pt.js   ·pt the Wikcionário, likewise
  env.js                reads .env without a dependency
  routes/
    translate.js        DeepL or a plain 503 — failures never cached
    speak.js            one spoken word, refusing anything that is not one
    dictionary.js       picks a dictionary by `study`, then normalises all
                        three into one shape; rejects what is not a word before
                        spending a request on it
    verbs.js            RAE's own conjugation tables, normalised to our shape
public/
  index.html            app shell
  styles.css            the whole design system
  js/
    app.js              history-API router: / is the home page, /es /fr /it
                        the languages, and old unprefixed links go to /es
    lib/study.js        the language the site is *about*, read from the address
    lib/site.js         where the site lives: the root, or a prefix if ever needed
    lib/settings.js     the gear: light or dark, and the interface language
    lib/conjugator.js   the Spanish conjugation engine
    lib/conjugator-fr.js ·fr the French one: two stems, two auxiliaries
    lib/conjugator-it.js ·it the Italian one: -isc-, the 1-3-3 passato remoto,
                             reflexive pronouns in the forms
    lib/conjugator-de.js ·de the German one: weak, strong and mixed, separable
                             prefixes, two auxiliaries
    lib/conjugator-pt.js ·pt the Portuguese one: the personal infinitive,
                             double participles, Portugal's forms
    lib/art.js          the drawings, by name — one place for the paths
    lib/markdown.js     DOM-building markdown renderer (no innerHTML)
    lib/tutor.js        intent routing for the chat — shared by every language —
                        and the rephrasings offered when it cannot answer
    lib/tutor-es.js     what the router needs to know about Spanish
    lib/tutor-fr.js  ·fr the same, for French
    lib/tutor-it.js  ·it the same, for Italian
    lib/tutor-de.js  ·de the same, for German
    lib/tutor-pt.js  ·pt the same, for Portuguese
    lib/chat-session.js the conversation, held outside the view so navigating
                        away cannot interrupt an answer
    lib/theme.js        dark/light switching
    lib/i18n.js         every interface string — one table per study language
    data/grammar.js     22 grammar explanations, Spanish and English
    data/grammar-fr.js ·fr 23 more, French and English
    data/grammar-it.js ·it 20 more, Italian and English
    data/grammar-de.js ·de 23 more, German and English
    data/grammar-pt.js ·pt 23 more, Portuguese and English
    data/verbs.js       stem changes, irregulars, the search index
    data/verbs-fr.js ·fr irregulars, the -er spelling exceptions, 232 verbs
    data/verbs-it.js ·it -isc- verbs, irregulars, essere verbs, 292 verbs
    data/verbs-de.js ·de irregulars, prefixes, sein verbs, 408 verbs
    data/verbs-pt.js ·pt stem changes, irregulars, short participles, 371 verbs
    views/home.js       the home page: the language boxes and the words of the day
    views/word-of-day.js the word card and the home page's gallery of them
    lib/word-of-day.js  which word today: the New York date, walked through the list
    lib/tilde.js        Tilde's rules: scoring with accents, the day's puzzle,
                        "did you mean", the shared result and the stats
    views/tilde.js      Tilde's page: board, keyboard, hint, result, stats
    data/tilde-words.js   every guess Tilde accepts (generated)
    data/tilde-answers.js its answers, readings and hints, in order (generated)
    data/words.js       two dozen words a language, with the Spanish stories
    views/translator.js a language's front page: hero, translator, search
    views/              one module per page, driven by the study language
test/
  conjugator.test.js       204 reference forms checked against RAE paradigms
  conjugator-fr.test.js ·fr 163 checked against the Bescherelle paradigms
  conjugator-it.test.js ·it 272 checked against the Treccani and Zanichelli
                               paradigms
  conjugator-de.test.js ·de 1660, of which about 430 reference forms
  conjugator-pt.test.js ·pt 965, of which 467 reference forms, Portugal's
  conjugator-view.test.js 1123 that the page's tense lists match every engine,
                               and that every verb in every index conjugates
  word-of-day.test.js      460 that every list is sound and the pick walks it
  tilde.test.js           9355 on Tilde's scoring, days, words and hints
  markdown.test.js          20 on the renderer, mostly that tables are tables
  tutor.test.js             86 checks on intent routing, the form index and
                               the rephrasings offered when it declines
  tutor-fr.test.js      ·fr  70 that the French pack drives the same router
  tutor-it.test.js      ·it  89 that the Italian pack does too
  tutor-de.test.js      ·de 276 that the German pack does too
  tutor-pt.test.js      ·pt 213 that the Portuguese pack does too
  corpus.test.js            24 checks on sentence ranking and gloss extraction
  speech.test.js            17 on what may be spoken and what is refused
                               before a character of the month is spent
  translators.test.js       62 checks that DeepL is the only engine asked, that
                               every way it can fail ends in "unavailable", that
                               Wikipedia puts names right without ever standing
                               in for DeepL, that the idioms still correct it,
                               and that DeepL is always told both languages
  translator-state.test.js 140 that the labels, the request, the answer accepted
                               and the swap button always name the same direction
  idioms.test.js            53 checks on idiom pairing in every direction
  dictionary-it.test.js ·it  26 on reading Wikizionario wikitext
  dictionary-de.test.js ·de  52 on the German Wiktionary's
  dictionary-nl.test.js ·nl  44 on WikiWoordenboek's
  dictionary-pt.test.js ·pt  78 on the Wikcionário's
  appscript.test.js         21 on the Apps Script build, run in a bare V8
                               context with stand-in Google services, including
                               the two-step HTTP API the Pages site uses
  pages.test.js              9 on the Pages build: paths prefixed when there is
                               a prefix and untouched at the root, deep links
                               covered, no key or server code shipped

appscript/
  build.mjs             server/ and public/ → an Apps Script project in dist/
  src/Code.js           the four functions a browser may call: doGet, api,
                        apiResult, and doPost — the HTTP API for Pages
  src/shim.js           fetch, URL, Buffer, timers and process.env, on
                        UrlFetchApp and friends; caches on CacheService
  src/client.js         fetch('/api/…') over google.script.run, routing
                        through the iframe
  src/modules/          stand-ins for Express and the throttle, and the
                        request handler
  emulator.mjs          enough Apps Script to run dist/ under Node
  preview.mjs           dist/ at localhost:4100, against the real services

pages/
  config.json           the base path, and the Apps Script web app's address
  client.js             fetch('/api/…') to Apps Script, inlined into the page

scripts/
  build-pages.mjs       public/ → _site/, for GitHub Pages
  build-tilde.mjs       Tilde's word lists, from FrequencyWords, the
                        conjugator and Tatoeba
  tilde-answers.txt     Tilde's answers, chosen and read by hand
  draw-art.py           every drawing in public/assets/art/

.github/workflows/
  pages.yml             test, build and publish to Pages on every push to main

archive/wallpapers/     the old city photographs, kept but never served
```

`npm test` runs all 21,844 across 26 suites, offline, in a couple of seconds.

## The conjugation engine

There is one per language: `public/js/lib/conjugator.js` for Spanish,
`conjugator-fr.js` for French, `conjugator-it.js` for Italian,
`conjugator-de.js` for German and `conjugator-pt.js` for Portuguese — see *[The French
conjugator](#the-french-conjugator)*, *[The Italian
conjugator](#the-italian-conjugator)* and *[The Portuguese
conjugator](#the-portuguese-conjugator)* for the others. All build paradigms
from rules rather than a form table.

`public/js/lib/conjugator.js` applies its rules in this order:

1. **Regular endings** for the three classes.
2. **Orthographic changes** that only preserve pronunciation — `buscar → busqué`,
   `llegar → llegué`, `coger → cojo`, `conocer → conozco`, `leer → leyó`,
   `construir → construyo`, `gruñir → gruñó`, `seguir → sigo`.
3. **Stem changes** — `pensar → pienso`, `dormir → durmió`, `enviar → envío`.
4. **Explicit irregulars**, inherited by prefixed derivatives, so `obtener`
   comes free from `tener` and `proponer` from `poner`.

`npm test` checks 204 reference forms. The engine was also cross-checked
cell-by-cell against RAE's own tables (~1,200 cells) during development.

On the conjugation page the local engine renders instantly, then RAE's own table
is fetched and merged over it when the verb is in the dictionary — so the forms
you see are authoritative where RAE has them, and generated where it doesn't.
The badge on the verb card tells you which.

Neither French nor Italian has an equivalent to merge — no authority for
either publishes an API — so there the local engine *is* the table and the badge is left off rather than
claiming an authority behind it.

## Deploying

The site is published in two places, from the same code, and neither costs
anything:

| | | |
| --- | --- | --- |
| **GitHub Pages** | <https://profegpt.github.io/> | the main address. The browser half of the site, as static files. |
| **Google Apps Script** | the *Profe web app* deployment | the server half for the Pages site — translation, dictionaries, pronunciation — and the whole site again, on its own, for anyone with that link. |

GitHub Pages serves files and nothing else, and the server half needs the API
keys, which must never reach a browser. Apps Script runs the same server code
(`appscript/build.mjs` builds it from `server/`), holds the keys in its script
properties, and answers the Pages site's `/api/…` requests over plain HTTP. So:
**Pages for the page, Apps Script for everything behind it.**

```
browser ── profegpt.github.io/es/chat ──────▶ GitHub Pages (files)
   │
   └── fetch('/api/translate') ── pages/client.js ──▶ Apps Script doPost
                                                         │  DeepL, RAE, Wiktionary,
                                                         │  Tatoeba, ElevenLabs …
       ◀──────────── doGet(?result=id) ◀──────────────────┘
```

### GitHub Pages

`.github/workflows/pages.yml` runs `npm test`, then `scripts/build-pages.mjs`,
and publishes `_site/` on every push to `main`. The build:

- **publishes at the root.** The repository is `profegpt/profegpt.github.io`,
  which GitHub serves at `https://profegpt.github.io/`, so `base` in
  `pages/config.json` is empty. Should the site ever be a project site under a
  prefix instead (say `/profegpt`), setting `base` is all it takes: root-relative
  paths in the page and stylesheet get the prefix, and a
  `<meta name="profegpt-base">` tells the app (`public/js/lib/site.js`), which
  only ever thinks in unprefixed paths.
- **inlines `pages/client.js`**, which sends `/api/…` to the Apps Script web app
  named in `pages/config.json`. It takes two requests: a `POST` that starts the
  call and gets an id back at once — Apps Script will not wait for the server's
  promise — and a `GET ?result=id` that collects the answer from the cache.
  The body is JSON sent as `text/plain`, so the browser sends no preflight,
  which Apps Script cannot answer; its responses are open to every origin.
- **copies `index.html` to `404.html`**, so a deep link such as
  `/it/chat` gets the app, which reads the address and draws the page.

`npm run pages:build` builds it locally; `test/pages.test.js` checks that no
path is left without its prefix, that deep links are covered, and that no key or
server code ends up in the site.

### Google Apps Script

`appscript/build.mjs` turns `server/` and `public/` into an Apps Script
project in `appscript/dist`, and `appscript/src` supplies the parts Apps Script
lacks. A change to the site is a change to both; rebuild and redeploy.

**`npm run appscript:deploy`** builds, pushes, and moves the *Profe web app*
deployment to the new version, so its address — the one `pages/config.json`
points at — never changes. (`npm run appscript:push` only uploads, and leaves
visitors on the old version.)

It then runs **`scripts/publish-jsdelivr.sh`**, which republishes
**<https://tinyurl.com/profegptapp>**, the link that works for every visitor.
script.google.com shows Google's "Sorry, unable to open the file at this time"
to anyone whose browser is signed into a personal Gmail that does not own the
script, and github.io is blocked at school. The link opens `profegpt/open.svg`
from the repository `yuzhe-chen/saxon-arcade` (checked out at `~/planner/arcade`)
on jsDelivr. That loader writes the live web app's own page into a frame
(`scripts/standalone.mjs` takes it from the `/exec` address and adds a
`google.script.run` that sends `api()` calls to `doPost` and `doGet(?result=id)`
as plain, cookie-free requests). No server change is involved. After any deploy
done another way, run `npm run jsdelivr:publish`.

Last it runs **`scripts/publish-firebase.sh`**, which republishes
**<https://profe-gpt.web.app>** (Firebase project `agoral-a1`, site `profe-gpt`):
the same standalone page, alone on the site, with every path rewritten to it.
`profegpt.web.app` (project `saxonplanner`) only redirects there. Before this
script existed the site held a hand-copied snapshot (`hosting/pg/index.html` in
the planner repo, now out of date), so it could fall behind the web app.
`npm run firebase:publish` runs it on its own. The arcade checkout path can be
set with `ARCADE=` (on the current Mac it is
`~/Cursor/saxon-planner/planner/arcade`, not `~/planner/arcade`).

The keys go in *Project Settings → Script properties*, one row per variable you
would put in `.env`: `DEEPL_API_KEY`, `ELEVENLABS_API_KEY`, `RAE_API_KEY`,
While none of the three keys is set, the Apps Script page
shows a notice pointing to the Pages site.

To set it up from scratch:

1. `npm install -g @google/clasp`, then `clasp login`.
2. Create a standalone script at <https://script.google.com>, and put its ID in
   `appscript/.clasp.json` (copy `.clasp.json.example`).
3. `npm run appscript:push`, then set the script properties.
4. *Deploy → New deployment → Web app*, executing as yourself, access for
   anyone. Put its `/exec` address in `pages/config.json`, and its id in the
   `appscript:deploy` script in `package.json`.

`npm run appscript:preview` serves the built project at
<http://localhost:4100> before any of that. It runs the generated code in a bare
V8 context, with curl standing in for UrlFetchApp and `.env` for the script
properties. `test/appscript.test.js` runs the same way, as part of `npm test`,
including the two-step HTTP API.

How Apps Script differs from the Node server:

- **Nothing is held in memory.** Each request is a fresh process, so the caches
  live in CacheService instead.
- **Requests run one after another.** UrlFetchApp is synchronous, so a French
  or Italian lookup that needs the entry, an accent search and an English gloss
  makes three requests in a row. It is slower than on Node, and it is the
  same answer.
- **Nothing is loaded on demand.** Apps Script serves no files, so a module
  the page imports only when needed — Tilde's word lists — is bundled with
  the rest, and `import()` hands over the bundled copy.
- **The Apps Script page is in an iframe** on another host. Routes are mirrored
  into the address bar as `?page=es/conjugacion&v=ir`, so links and the back
  button work.
- **The footer links to the Pages site**, so a reader anywhere else always has
  the real address to bookmark or share. On the Pages site the link is left out.
- **Quotas are the owner's.** Every visitor's request runs as the deploying
  account: about 20,000 URL fetches a day on a personal Google account, and
  30 requests at a time.

### Running it yourself

`npm start` runs the whole site — page and server — on Node, at
<http://localhost:4000>, reading keys from `.env`. That is how it is developed;
any Node host would also serve it as one process. It needs to be **one
instance**, since the caches are held in memory.

`GET /api/health` answers `{ ok, translator }` — whether a DeepL key is set — and
on Apps Script also the runtime and how many of the three keys are present.

### Keys

| Variable | Why it matters live |
| --- | --- |
| `RAE_API_KEY` | **Get one.** Anonymous dictionary access is 100 lookups a day, which one class will exhaust. Free at <https://rae-api.com/login>. |
| `DEEPL_API_KEY` | **Get one.** It is the translator, on every side; without it the translator says it is unavailable. Free tier, 500k characters a month; only a free key (ending `:fx`) is used, so it cannot be billed. |
| `ELEVENLABS_API_KEY` | Pronunciation. Free tier, 10,000 characters a month for the whole site; use a free account, which refuses past the limit rather than charging. |

On the Pages site all of these live in the Apps Script project's script
properties. None of them is ever in the repository or in the site's files.

## Notes

- Dictionary data comes from [rae-api.com](https://rae-api.com), which serves
  the RAE's *DLE* as JSON. `dle.rae.es` itself blocks direct requests.
  Anonymous access is **10 requests a minute and 100 a day** — enough for
  development, not for a class. A free self-service key at
  <https://rae-api.com/login> raises it to **60/minute and 5,000/day**; set
  `RAE_API_KEY` and it is sent automatically. Being rate-limited surfaces as a
  429 with a "come back in N minutes" message rather than a generic failure.
- Tilde's guesses come from [hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords)
  (OpenSubtitles 2018), CC BY-SA 4.0, and its hint sentences from
  [Tatoeba](https://tatoeba.org), CC BY 2.0 FR. Both are credited on the
  game's page.

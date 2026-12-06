/**
 * Interface language.
 *
 * Two axes meet here and they are not the same thing:
 *
 *   lib/study.js  — the language the site is *about*: Spanish, French or Italian.
 *   this file     — the language of the *chrome*: the study language, or English.
 *
 * So the header switch reads ES | EN on the Spanish side, FR | EN on the French
 * one and IT | EN on the Italian one. Either half is one click away; nothing is
 * behind a passcode any more.
 *
 * What is remembered is the choice of English, not a language code. Somebody
 * reading the Spanish side in English and then picking Italian on the home page
 * meant "in English" rather than "in Spanish", so English carries over and
 * everything else follows the subject.
 *
 * Content the site is about never changes language: verb forms, dictionary
 * headwords, the subject pronouns in the tables. Only the chrome moves.
 *
 * There is one string table per study language rather than one table with a
 * fourth column, because the English half differs too — "Spanish questions are
 * free" and "French questions are free" are different sentences, and so is
 * every mention of the dictionary behind each side.
 */

import { studyLang } from './study.js';

const LANG_KEY = 'profegpt:lang';

function readEnglish() {
  try { return localStorage.getItem(LANG_KEY) === 'en'; } catch { return false; }
}

let english = readEnglish();

/** The chrome language right now: English, or whatever the site is about. */
export function lang() {
  return english ? 'en' : studyLang();
}

/** The two options the switch offers right now. */
export function languageOptions() {
  return [studyLang(), 'en'];
}

export function setLang(next) {
  english = next === 'en';
  try {
    if (english) localStorage.setItem(LANG_KEY, 'en');
    else localStorage.removeItem(LANG_KEY);
  } catch {
    // Storage blocked — the choice still applies for this visit.
  }
  document.documentElement.lang = lang();
  window.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang() } }));
  return lang();
}

/** Look a string up, with {placeholders}. */
export function t(key, vars = null) {
  const table = STRINGS[studyLang()] ?? STRINGS.es;
  const entry = key.split('.').reduce((node, part) => node?.[part], table);
  let text = entry?.[lang()] ?? entry?.[studyLang()] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

/** Pick the right half of an object that already carries both languages. */
export function pick(pair) {
  return pair?.[lang()] ?? pair?.[studyLang()] ?? pair?.en ?? '';
}

const two = (es, en) => ({ es, en });
const deux = (fr, en) => ({ fr, en });
const due = (it, en) => ({ it, en });
// German, Dutch and Portuguese each build their table with a helper of their own below.

const SPANISH = {
  nav: {
    translator: two('Traductor', 'Translator'),
    conjugation: two('Conjugación', 'Conjugation'),
    dictionary: two('Diccionario', 'Dictionary'),
    chat: two('Chat', 'Chat'),
    tilde: two('Tilde', 'Tilde'),
    languages: two('Cambiar idioma', 'Switch language'),
    langLabel: two('Idioma de la web', 'Site language'),
    credits: two('Créditos', 'Credits'),
  },

  meta: {
    home: two('Profe', 'Profe'),
    skip: two('Saltar al contenido', 'Skip to content'),
    copyright: two('Por YC', 'By YC'),
  },

  hero: {
    sub: two(
      'Traduce del español al inglés y del inglés al español. Conjuga cualquier verbo. Busca palabras en el diccionario y pregúntale al tutor.',
      'Translate from Spanish to English and English to Spanish. Conjugate any verb. Look words up in the dictionary and ask the tutor.',
    ),
    ctaTranslate: two('Prueba el traductor', 'Try the translator'),
    ctaChat: two('Habla con Profe', 'Talk to Profe'),
  },

  translator: {
    unavailableTitle: two('El traductor no está disponible.', 'The translator is unavailable.'),
    unavailable: two(
      'No se ha podido traducir esta frase ahora mismo. Inténtalo de nuevo dentro de un rato; mientras tanto, el diccionario y el conjugador siguen funcionando.',
      'This sentence could not be translated just now. Try again in a little while. The dictionary and the conjugator still work in the meantime.'),
    eyebrow: two('Traductor', 'Translator'),
    title: two('Traductor', 'Translator'),
    lead: two(
      'Escribe y traduce al instante. El botón central cambia el idioma.',
      'Type and translate instantly. The middle button swaps the languages.',
    ),
    button: two('Traduce', 'Translate'),
    clear: two('Borra', 'Clear'),
    listen: two('Escucha la traducción', 'Hear the translation'),
    copy: two('Copia', 'Copy'),
    copied: two('Copiado', 'Copied'),
    copyFailed: two('No se pudo', 'Could not copy'),
    ready: two('Listo', 'Ready'),
    working: two('traduciendo', 'translating'),
    done: two('Traducido', 'Translated'),
    sourceLabel: two('Texto original', 'Source text'),
    swap: two('Intercambia el español y el inglés', 'Swap Spanish and English'),
    swapTitle: two('Cambia de idioma', 'Swap languages'),
    studyName: two('Español', 'Español'),
    englishName: two('English', 'English'),
    placeholderStudy: two('Escribe algo en español…', 'Escribe algo en español…'),
    placeholderEn: two('Type something in English…', 'Type something in English…'),
    outStudy: two('La traducción aparecerá aquí.', 'La traducción aparecerá aquí.'),
    outEn: two('The translation will appear here.', 'The translation will appear here.'),
    engine: two('traducido con {engine}', 'translated with {engine}'),
  },

  finder: {
    eyebrow: two('Diccionario', 'Dictionary'),
    title: two('Busca una palabra', 'Look up a word'),
    lead: two(
      'Definiciones con sinónimos y ejemplos.',
      'Definitions with synonyms and examples.',
    ),
    button: two('Busca', 'Search'),
    label: two('Busca una palabra en el diccionario', 'Search for a word in the dictionary'),
  },

  features: {
    conjugation: two('Conjugación', 'Conjugation'),
    conjugationBody: two(
      'El conjugador tiene todos los tiempos y todos los verbos.',
      'The conjugator has every tense and every verb.',
    ),
    dictionary: two('Diccionario', 'Dictionary'),
    dictionaryBody: two(
      'Un diccionario con sinónimos y ejemplos.',
      'A dictionary with synonyms and examples.',
    ),
    chat: two('Chat', 'Chat'),
    chatBody: two(
      'Un tutor que responde con los datos del sitio.',
      'A tutor that answers from the site’s own data.'),
    tilde: two('Tilde', 'Tilde'),
    tildeBody: two(
      'Una palabra al día en seis intentos. Las tildes cuentan.',
      'One word a day in six guesses. The accents count.'),
  },

  conjugator: {
    eyebrow: two('Conjugación', 'Conjugation'),
    title: two('Todos los tiempos, todos los verbos', 'Every tense, every verb'),
    lead: two(
      'Empieza por un modelo regular o busca un verbo. Las formas irregulares salen resaltadas.',
      'Start from a regular model or search for a verb. Irregular forms are highlighted.',
    ),
    tab: two('verbos -{ending}', '-{ending} verbs'),
    search: two('Busca un verbo', 'Search a verb'),
    searchLabel: two('Busca un verbo', 'Search for a verb'),
    highlight: two('Resalta las irregulares', 'Highlight irregulars'),
    notAVerb: two('No reconozco ese verbo', "I don't recognise that verb"),
    indicative: two('Indicativo', 'Indicative'),
    subjunctive: two('Subjuntivo', 'Subjunctive'),
    imperative: two('Imperativo', 'Imperative'),
    simple: two('Tiempos simples', 'Simple tenses'),
    compound: two('Tiempos compuestos', 'Compound tenses'),
    affirmative: two('Afirmativo', 'Affirmative'),
    negative: two('Negativo', 'Negative'),
    gerund: two('gerundio', 'gerund'),
    participle: two('participio', 'participle'),
    compoundInf: two('inf. compuesto', 'perfect inf.'),
    compoundGer: two('ger. compuesto', 'perfect ger.'),
    fullTable: two('Conjugación completa', 'Full conjugation'),
    verbClass: two('verbo -{ending}', '-{ending} verb'),
    irregular: two('irregular', 'irregular'),
    stemChange: two('cambio de raíz {change}', 'stem change {change}'),
    spelling: two('ortografía {change}', 'spelling {change}'),
    likeVerb: two('se conjuga como {verb}', 'conjugated like {verb}'),
    pronominal: two('pronominal, me / te / se', 'pronominal, me / te / se'),
    voseo: two('voseo {form}', 'voseo {form}'),
    auxiliary: two('auxiliar {aux}', 'auxiliary {aux}'),
  },

  dictionary: {
    eyebrow: two('Diccionario', 'Dictionary'),
    title: two('Qué dice el diccionario', 'What the dictionary says'),
    lead: two(
      'Cada acepción, con sinónimos y un ejemplo.',
      'Every sense, with synonyms and an example.',
    ),
    search: two('Busca una palabra', 'Search a word'),
    button: two('Busca', 'Search'),
    emptyTitle: two('Escribe una palabra', 'Type a word'),
    emptyBody: two(
      'Prueba con sobremesa, entrañable, madrugar o cualquier palabra que te haya llamado la atención.',
      'Try sobremesa, entrañable, madrugar, or any word that has caught your eye.',
    ),
    looking: two('Consultando el diccionario…', 'Looking it up…'),
    noResults: two('Sin resultados', 'No results'),
    didYouMean: two('¿Quisiste decir?', 'Did you mean?'),
    corrected: two('Buscando «{to}». «{from}» no lleva tilde.', 'Showing “{to}”. “{from}” is missing its accent.'),
    correctedEne: two('Buscando «{to}». Se escribe con ñ.', 'Showing “{to}”. It is spelled with ñ.'),
    correctedBoth: two('Buscando «{to}». Se escribe con ñ y con tilde.', 'Showing “{to}”. It is spelled with ñ and an accent.'),
    synonyms: two('Sinónimos', 'Synonyms'),
    antonyms: two('Antónimos', 'Antonyms'),
    locutions: two('Locuciones y expresiones', 'Phrases and expressions'),
    inUse: two('En uso', 'In use'),
    speak: two('Escucha la palabra', 'Hear the word'),
    speakFailed: two('No se pudo pronunciar.', 'Could not pronounce that.'),
    speakSpent: two('Se acabaron las pronunciaciones de este mes.', 'This month’s pronunciations are used up.'),
    templateNote: two(
      'Ejemplo de plantilla. Todavía no hay ninguna frase publicada con esta palabra.',
      'Template example. There is no published sentence with this word yet.'),
  },

  chat: {
    title: two('Pregúntale a Profe', 'Ask Profe'),
    lead: two(
      'Conjugaciones, definiciones, traducciones y explicaciones de gramática.',
      'Conjugations, definitions, translations and grammar explanations.',
    ),
    placeholder: two('Pregunta lo que quieras…', 'Ask whatever you like…'),
    messageLabel: two('Mensaje', 'Message'),
    send: two('Envía', 'Send'),
    you: two('TÚ', 'YOU'),
    groundedOnly: two(
      'Respuestas del conjugador, el diccionario, el traductor y las fichas de gramática, sin ninguna IA',
      'Answers from the conjugator, the dictionary, the translator and the grammar notes, with no AI'),
    failed: two('No pude responder: {error}', "I couldn't answer: {error}"),
    welcome: two('Hola. Puedo conjugar cualquier verbo, explicar palabras y aclarar dudas de gramática. Puedes empezar por una de estas preguntas.', 'Hello. I can conjugate any verb, explain words and clear up grammar questions. You can start with one of these.'),
    starters: two(
      'ser y estar|conjuga tener en subjuntivo|qué significa sobremesa|qué es «dijeron»|cómo se dice "I am tired" en español',
      'ser y estar|conjuga tener en subjuntivo|qué significa sobremesa|qué es «dijeron»|cómo se dice "I am tired" en español',
    ),
  },

  home: {
    title: two('Profe', 'Profe'),
    lead: two(
      'Traductor, conjugaciones, diccionario y un tutor para cada idioma. Elige uno para empezar.',
      'A translator, conjugation tables, a dictionary and a tutor for each language. Pick one to begin.'),
    choose: two('Elige un idioma', 'Choose a language'),
    enter: two('Entra', 'Enter'),
    back: two('Inicio', 'Home'),
  },

  word: {
    title: two('palabra del día', 'word of the day'),
    look: two('diccionario', 'dictionary'),
    story: two('historia', 'story'),
    hide: two('ocultar', 'hide'),
  },

  // The daily word game, on the Spanish side only (views/tilde.js).
  tilde: {
    title: two('Tilde', 'Tilde'),
    lead: two(
      'Una palabra al día, de cinco, seis o siete letras, en seis intentos. Valen las formas de los verbos, y las tildes cuentan.',
      'One word a day, five, six or seven letters long, in six guesses. Verb forms count as words, and so do the accents.'),
    number: two('nº {n}', 'no. {n}'),
    letters: two('{n} letras', '{n} letters'),
    loading: two('Cargando las palabras…', 'Loading the words…'),
    loadFailed: two('No se han podido cargar las palabras. Recarga la página.', 'The words could not be loaded. Reload the page.'),
    board: two('Tablero', 'Board'),
    row: two('Intento {n}', 'Guess {n}'),
    keyboard: two('Teclado', 'Keyboard'),
    enter: two('envía', 'enter'),
    delete: two('Borra', 'Delete'),
    tooShort: two('A la palabra le faltan letras.', 'The word needs more letters.'),
    unknown: two('«{word}» no está en la lista de palabras.', '“{word}” is not in the word list.'),
    didYouMean: two('¿Querías decir', 'Did you mean'),
    or: two('o', 'or'),
    hint: two('Pista', 'Hint'),
    hintLabel: two('Muestra una frase con la palabra', 'Show a sentence with the word'),
    hintTitle: two('Una frase con la palabra', 'A sentence with the word'),
    won: two('Acertaste a la primera.|Acertaste en dos intentos.|Acertaste en tres intentos.|Acertaste en cuatro intentos.|Acertaste en cinco intentos.|Acertaste en el último intento.', 'You got it on the first try.|You got it in two tries.|You got it in three tries.|You got it in four tries.|You got it in five tries.|You got it on the last try.'),
    lost: two('La palabra se te escapó esta vez.', 'The word got away from you this time.'),
    was: two('La palabra era', 'The word was'),
    meaning: two('en inglés', 'in English'),
    lookUp: two('diccionario', 'dictionary'),
    conjugate: two('Conjuga {verb}', 'Conjugate {verb}'),
    share: two('Comparte', 'Share'),
    result: two('Ver el resultado', 'See the result'),
    copied: two('Copiado', 'Copied'),
    copyFailed: two('No se pudo copiar', 'Could not copy'),
    tomorrow: two('Mañana hay otra.', 'There is another tomorrow.'),
    stats: two('Tus números', 'Your numbers'),
    played: two('Jugadas', 'Played'),
    winRate: two('% ganadas', 'Win %'),
    streak: two('Racha', 'Streak'),
    best: two('Mejor racha', 'Best streak'),
    guesses: two('Intentos', 'Guesses'),
    how: two('Cómo se juega', 'How to play'),
    howLead: two(
      'Adivina la palabra del día en seis intentos. Cada intento tiene que ser una palabra de verdad, tan larga como el tablero, y valen las formas de los verbos: pidió, hagamos, hubiera.',
      'Guess the day’s word in six tries. Every guess has to be a word in the dictionary, as long as the board, and verb forms count: pidió, hagamos, hubiera.'),
    howColours: two('Después de cada intento, cada letra cambia de color:', 'After each guess, every letter changes colour:'),
    correct: two('en la palabra y en su sitio, tilde incluida.', 'in the word and in the right place, accent and all.'),
    accent: two('va ahí, pero con otra tilde: escribiste a y era á, o al revés. Cuenta antes que el amarillo.', 'belongs there, but with a different accent: you typed a and it was á, or the other way round. It counts before yellow.'),
    present: two('está en la palabra, en otro sitio. Con o sin tilde: el amarillo no mira las tildes.', 'is in the word, somewhere else. With or without its accent: yellow ignores accents.'),
    absent: two('no está en la palabra.', 'is not in the word.'),
    howEnye: two('La ñ no es una n con adorno: es otra letra, y cuenta como tal.', 'ñ is not an n with a decoration: it is a letter of its own, and scores as one.'),
    enyeTyping: two('En un teclado sin ñ, escribe n y luego ~.', 'On a keyboard without ñ, type n and then ~.'),
    colours: two('Los colores', 'The colours'),
    info: two('Info', 'Info'),
    close: two('Cerrar', 'Close'),
    howKeys: two(
      'Las vocales con tilde tienen su propia fila en el teclado de la pantalla. En un teclado sin tildes, escribe la vocal y luego un apóstrofo: a y \' dan á, u y " dan ü, n y ~ dan ñ.',
      'The accented vowels have a row of their own on the on-screen keyboard. On a keyboard without them, type the vowel and then an apostrophe: a then \' gives á, u then " gives ü, n then ~ gives ñ.'),
    howShare: two(
      'Al compartir el resultado, cada casilla sale del color de su letra, igual que en el tablero.',
      'A shared result shows each square in the colour of its letter, as on the board.'),
    state: {
      correct: two('en su sitio', 'in place'),
      accent: two('otra tilde', 'wrong accent'),
      present: two('en otro sitio', 'elsewhere'),
      absent: two('no está', 'not in the word'),
    },
    blank: two('hueco', 'blank'),
    kind: {
      nm: two('sustantivo masculino', 'masculine noun'),
      nf: two('sustantivo femenino', 'feminine noun'),
      nmf: two('sustantivo masculino y femenino', 'masculine and feminine noun'),
      adj: two('adjetivo', 'adjective'),
      adv: two('adverbio', 'adverb'),
      pron: two('pronombre', 'pronoun'),
      prep: two('preposición', 'preposition'),
      conj: two('conjunción', 'conjunction'),
      interj: two('interjección', 'interjection'),
      num: two('numeral', 'number'),
    },
    tense: {
      indicativo: {
        presente: two('presente', 'present'),
        preterito: two('pretérito', 'preterite'),
        imperfecto: two('imperfecto', 'imperfect'),
        futuro: two('futuro', 'future'),
        condicional: two('condicional', 'conditional'),
      },
      subjuntivo: {
        presente: two('presente de subjuntivo', 'present subjunctive'),
        imperfectoRa: two('imperfecto de subjuntivo', 'imperfect subjunctive'),
        imperfectoSe: two('imperfecto de subjuntivo', 'imperfect subjunctive'),
        futuro: two('futuro de subjuntivo', 'future subjunctive'),
      },
      imperativo: two('imperativo', 'imperative'),
      gerundio: two('gerundio', 'gerund'),
      participio: two('participio', 'past participle'),
    },
  },

  credits: {
    title: two('Créditos', 'Credits'),
    lead: two('Profe se apoya en el trabajo de estos diccionarios, colecciones de frases y servicios. Gracias a todos ellos.', 'Profe is built on the work of these dictionaries, sentence collections and services. Thank you to all of them.'),
    dictionaries: two('Diccionarios', 'Dictionaries'),
    sentences: two('Frases de ejemplo', 'Example sentences'),
    words: two('Lista de palabras de Tilde', 'Word list for Tilde'),
    translations: two('Traducciones', 'Translations'),
    pronunciation: two('Pronunciación', 'Pronunciation'),
    photos: two('Fotografías', 'Photographs'),
    noAi: two('Este sitio no usa ningún chatbot ni modelo de lenguaje de IA.', 'No AI chatbot or language model runs on this site.'),
  },

  settings: {
    label: two('Ajustes', 'Settings'),
    appearance: two('Apariencia', 'Appearance'),
    captions: two('Nombres de las fotos', 'Photo names'),
    captionsShow: two('Mostrar', 'Show'),
    captionsHide: two('Ocultar', 'Hide'),
    light: two('Modo claro', 'Light mode'),
    dark: two('Modo oscuro', 'Dark mode'),
    classroom: two('Clase', 'Classroom'),
  },
};

const FRENCH = {
  nav: {
    translator: deux('Traducteur', 'Translator'),
    conjugation: deux('Conjugaison', 'Conjugation'),
    dictionary: deux('Dictionnaire', 'Dictionary'),
    chat: deux('Chat', 'Chat'),
    languages: deux('Changer de langue', 'Switch language'),
    langLabel: deux('Langue du site', 'Site language'),
    credits: deux('Crédits', 'Credits'),
  },

  meta: {
    home: deux('Profe', 'Profe'),
    skip: deux('Aller au contenu', 'Skip to content'),
    copyright: deux('Par YC', 'By YC'),
  },

  hero: {
    sub: deux(
      'Traduisez du français vers l’anglais et de l’anglais vers le français. Conjuguez n’importe quel verbe. Cherchez un mot et interrogez le tuteur.',
      'Translate from French to English and English to French. Conjugate any verb. Look words up and ask the tutor.',
    ),
    ctaTranslate: deux('Essayez le traducteur', 'Try the translator'),
    ctaChat: deux('Parlez à Profe', 'Talk to Profe'),
  },

  translator: {
    unavailableTitle: deux('Le traducteur n’est pas disponible.', 'The translator is unavailable.'),
    unavailable: deux(
      'Cette phrase n’a pas pu être traduite pour le moment. Réessayez dans un moment ; en attendant, le dictionnaire et la conjugaison fonctionnent toujours.',
      'This sentence could not be translated just now. Try again in a little while. The dictionary and the conjugator still work in the meantime.'),
    eyebrow: deux('Traducteur', 'Translator'),
    title: deux('Traducteur', 'Translator'),
    lead: deux(
      'Écrivez et traduisez aussitôt. Le bouton central change de langue.',
      'Type and translate instantly. The middle button swaps the languages.',
    ),
    button: deux('Traduisez', 'Translate'),
    clear: deux('Effacez', 'Clear'),
    listen: deux('Écoutez la traduction', 'Hear the translation'),
    copy: deux('Copiez', 'Copy'),
    copied: deux('Copié', 'Copied'),
    copyFailed: deux('Échec', 'Could not copy'),
    ready: deux('Prêt', 'Ready'),
    working: deux('traduction', 'translating'),
    done: deux('Traduit', 'Translated'),
    sourceLabel: deux('Texte d’origine', 'Source text'),
    swap: deux('Intervertissez le français et l’anglais', 'Swap French and English'),
    swapTitle: deux('Changez de langue', 'Swap languages'),
    studyName: deux('Français', 'Français'),
    englishName: deux('English', 'English'),
    placeholderStudy: deux('Écrivez quelque chose en français…', 'Écrivez quelque chose en français…'),
    placeholderEn: deux('Type something in English…', 'Type something in English…'),
    outStudy: deux('La traduction apparaîtra ici.', 'La traduction apparaîtra ici.'),
    outEn: deux('The translation will appear here.', 'The translation will appear here.'),
    engine: deux('traduit avec {engine}', 'translated with {engine}'),
  },

  finder: {
    eyebrow: deux('Dictionnaire', 'Dictionary'),
    title: deux('Cherchez un mot', 'Look up a word'),
    lead: deux(
      'Définitions avec synonymes et exemples.',
      'Definitions with synonyms and examples.',
    ),
    button: deux('Cherchez', 'Search'),
    label: deux('Cherchez un mot dans le dictionnaire', 'Search for a word in the dictionary'),
  },

  features: {
    conjugation: deux('Conjugaison', 'Conjugation'),
    conjugationBody: deux(
      'Le conjugueur a tous les temps et tous les verbes.',
      'The conjugator has every tense and every verb.',
    ),
    dictionary: deux('Dictionnaire', 'Dictionary'),
    dictionaryBody: deux(
      'Un dictionnaire avec synonymes et exemples.',
      'A dictionary with synonyms and examples.',
    ),
    chat: deux('Chat', 'Chat'),
    chatBody: deux(
      'Un tuteur qui répond avec les données du site.',
      'A tutor that answers from the site’s own data.'),
  },

  conjugator: {
    eyebrow: deux('Conjugaison', 'Conjugation'),
    title: deux('Tous les temps, tous les verbes', 'Every tense, every verb'),
    lead: deux(
      'Commencez par un modèle régulier ou cherchez un verbe. Les formes irrégulières sont mises en évidence.',
      'Start from a regular model or search for a verb. Irregular forms are highlighted.',
    ),
    tab: deux('verbes en -{ending}', '-{ending} verbs'),
    search: deux('Cherchez un verbe', 'Search a verb'),
    searchLabel: deux('Cherchez un verbe', 'Search for a verb'),
    highlight: deux('Surlignez les irrégularités', 'Highlight irregulars'),
    notAVerb: deux('Je ne reconnais pas ce verbe', "I don't recognise that verb"),
    indicative: deux('Indicatif', 'Indicative'),
    subjunctive: deux('Subjonctif', 'Subjunctive'),
    imperative: deux('Impératif', 'Imperative'),
    simple: deux('Temps simples', 'Simple tenses'),
    compound: deux('Temps composés', 'Compound tenses'),
    affirmative: deux('Affirmatif', 'Affirmative'),
    negative: deux('Négatif', 'Negative'),
    gerund: deux('participe présent', 'present participle'),
    participle: deux('participe passé', 'past participle'),
    compoundInf: deux('infinitif passé', 'perfect infinitive'),
    compoundGer: deux('participe composé', 'perfect participle'),
    fullTable: deux('Conjugaison complète', 'Full conjugation'),
    verbClass: deux('verbe en -{ending}', '-{ending} verb'),
    irregular: deux('irrégulier', 'irregular'),
    stemChange: deux('changement de radical {change}', 'stem change {change}'),
    spelling: deux('orthographe {change}', 'spelling {change}'),
    likeVerb: deux('se conjugue comme {verb}', 'conjugated like {verb}'),
    pronominal: deux('pronominal, me / te / se', 'pronominal, me / te / se'),
    voseo: deux('{form}', '{form}'),
    auxiliary: deux('auxiliaire {aux}', 'auxiliary {aux}'),
  },

  dictionary: {
    eyebrow: deux('Dictionnaire', 'Dictionary'),
    title: deux('Ce que dit le dictionnaire', 'What the dictionary says'),
    lead: deux(
      'Chaque sens, avec synonymes et exemple.',
      'Every sense, with synonyms and an example.',
    ),
    search: deux('Cherchez un mot', 'Search a word'),
    button: deux('Cherchez', 'Search'),
    emptyTitle: deux('Écrivez un mot', 'Type a word'),
    emptyBody: deux(
      'Essayez flâner, dépaysement, râler, ou n’importe quel mot qui vous a intrigué.',
      'Try flâner, dépaysement, râler, or any word that has caught your eye.',
    ),
    looking: deux('Consultation du dictionnaire…', 'Looking it up…'),
    noResults: deux('Aucun résultat', 'No results'),
    didYouMean: deux('Vouliez-vous dire ?', 'Did you mean?'),
    corrected: deux('Résultat pour « {to} ». Il manque l’accent à « {from} ».', 'Showing “{to}”. “{from}” is missing its accent.'),
    synonyms: deux('Synonymes', 'Synonyms'),
    antonyms: deux('Antonymes', 'Antonyms'),
    locutions: deux('Locutions et expressions', 'Phrases and expressions'),
    inUse: deux('En usage', 'In use'),
    // No French authority publishes an API, so this side says where its
    // definitions really come from rather than implying an authority it has not got.
    speak: deux('Écoutez le mot', 'Hear the word'),
    speakFailed: deux('Impossible de prononcer.', 'Could not pronounce that.'),
    speakSpent: deux('Les prononciations de ce mois-ci sont épuisées.', 'This month’s pronunciations are used up.'),
    templateNote: deux(
      'Exemple type. Il n’existe pas encore de vraie phrase avec ce mot.',
      'Template example. There is no published sentence with this word yet.'),
  },

  chat: {
    title: deux('Demandez à Profe', 'Ask Profe'),
    lead: deux(
      'Conjugaisons, définitions, traductions et explications de grammaire.',
      'Conjugations, definitions, translations and grammar explanations.',
    ),
    placeholder: deux('Posez la question que vous voulez…', 'Ask whatever you like…'),
    messageLabel: deux('Message', 'Message'),
    send: deux('Envoyez', 'Send'),
    you: deux('VOUS', 'YOU'),
    groundedOnly: deux(
      'Réponses du conjugueur, du dictionnaire, du traducteur et des fiches de grammaire, sans aucune IA',
      'Answers from the conjugator, the dictionary, the translator and the grammar notes, with no AI'),
    failed: deux('Je n’ai pas pu répondre : {error}', "I couldn't answer: {error}"),
    welcome: deux('Bonjour. Je peux conjuguer n’importe quel verbe, expliquer des mots et répondre aux questions de grammaire. Vous pouvez commencer par l’une de ces questions.', 'Hello. I can conjugate any verb, explain words and clear up grammar questions. You can start with one of these.'),
    starters: deux(
      'être et avoir|conjugue prendre au subjonctif|que veut dire flâner|c’est quoi « vinrent »|comment dit-on "I am tired" en français',
      'être et avoir|conjugue prendre au subjonctif|que veut dire flâner|c’est quoi « vinrent »|comment dit-on "I am tired" en français',
    ),
  },

  home: {
    title: deux('Profe', 'Profe'),
    lead: deux(
      'Un traducteur, la conjugaison, un dictionnaire et un tuteur pour chaque langue. Choisissez-en une pour commencer.',
      'A translator, conjugation tables, a dictionary and a tutor for each language. Pick one to begin.'),
    choose: deux('Choisissez une langue', 'Choose a language'),
    enter: deux('Entrez', 'Enter'),
    back: deux('Accueil', 'Home'),
  },

  word: {
    title: deux('mot du jour', 'word of the day'),
    look: deux('dictionnaire', 'dictionary'),
    story: deux('histoire', 'story'),
    hide: deux('masquer', 'hide'),
  },

  credits: {
    title: deux('Crédits', 'Credits'),
    lead: deux('Profe s’appuie sur le travail de ces dictionnaires, recueils de phrases et services. Merci à tous.', 'Profe is built on the work of these dictionaries, sentence collections and services. Thank you to all of them.'),
    dictionaries: deux('Dictionnaires', 'Dictionaries'),
    sentences: deux('Phrases d’exemple', 'Example sentences'),
    words: deux('Liste de mots de Tilde', 'Word list for Tilde'),
    translations: deux('Traductions', 'Translations'),
    pronunciation: deux('Prononciation', 'Pronunciation'),
    photos: deux('Photographies', 'Photographs'),
    noAi: deux('Ce site n’utilise aucun chatbot ni modèle de langage d’IA.', 'No AI chatbot or language model runs on this site.'),
  },

  settings: {
    label: deux('Réglages', 'Settings'),
    appearance: deux('Apparence', 'Appearance'),
    captions: deux('Noms des photos', 'Photo names'),
    captionsShow: deux('Afficher', 'Show'),
    captionsHide: deux('Masquer', 'Hide'),
    light: deux('Mode clair', 'Light mode'),
    dark: deux('Mode sombre', 'Dark mode'),
    classroom: deux('Classe', 'Classroom'),
  },
};

const ITALIAN = {
  nav: {
    translator: due('Traduttore', 'Translator'),
    conjugation: due('Coniugazione', 'Conjugation'),
    dictionary: due('Dizionario', 'Dictionary'),
    chat: due('Chat', 'Chat'),
    languages: due('Cambia lingua', 'Switch language'),
    langLabel: due('Lingua del sito', 'Site language'),
    credits: due('Crediti', 'Credits'),
  },

  meta: {
    home: due('Profe', 'Profe'),
    skip: due('Vai al contenuto', 'Skip to content'),
    copyright: due('Di YC', 'By YC'),
  },

  hero: {
    sub: due(
      'Traduci dall’italiano all’inglese e dall’inglese all’italiano. Coniuga qualsiasi verbo. Cerca una parola e chiedi al tutor.',
      'Translate from Italian to English and English to Italian. Conjugate any verb. Look words up and ask the tutor.',
    ),
    ctaTranslate: due('Prova il traduttore', 'Try the translator'),
    ctaChat: due('Parla con Profe', 'Talk to Profe'),
  },

  translator: {
    unavailableTitle: due('Il traduttore non è disponibile.', 'The translator is unavailable.'),
    unavailable: due(
      'Non è stato possibile tradurre questa frase in questo momento. Riprova tra poco; nel frattempo il dizionario e il coniugatore funzionano.',
      'This sentence could not be translated just now. Try again in a little while. The dictionary and the conjugator still work in the meantime.'),
    eyebrow: due('Traduttore', 'Translator'),
    title: due('Traduttore', 'Translator'),
    lead: due(
      'Scrivi e traduci all’istante. Il pulsante centrale inverte le lingue.',
      'Type and translate instantly. The middle button swaps the languages.',
    ),
    button: due('Traduci', 'Translate'),
    clear: due('Cancella', 'Clear'),
    listen: due('Ascolta la traduzione', 'Hear the translation'),
    copy: due('Copia', 'Copy'),
    copied: due('Copiato', 'Copied'),
    copyFailed: due('Non riuscito', 'Could not copy'),
    ready: due('Pronto', 'Ready'),
    working: due('traduzione in corso', 'translating'),
    done: due('Tradotto', 'Translated'),
    sourceLabel: due('Testo originale', 'Source text'),
    swap: due('Inverti italiano e inglese', 'Swap Italian and English'),
    swapTitle: due('Inverti le lingue', 'Swap languages'),
    studyName: due('Italiano', 'Italiano'),
    englishName: due('English', 'English'),
    placeholderStudy: due('Scrivi qualcosa in italiano…', 'Scrivi qualcosa in italiano…'),
    placeholderEn: due('Type something in English…', 'Type something in English…'),
    outStudy: due('La traduzione apparirà qui.', 'La traduzione apparirà qui.'),
    outEn: due('The translation will appear here.', 'The translation will appear here.'),
    engine: due('tradotto con {engine}', 'translated with {engine}'),
  },

  finder: {
    eyebrow: due('Dizionario', 'Dictionary'),
    title: due('Cerca una parola', 'Look up a word'),
    lead: due(
      'Definizioni con sinonimi ed esempi.',
      'Definitions with synonyms and examples.',
    ),
    button: due('Cerca', 'Search'),
    label: due('Cerca una parola nel dizionario', 'Search for a word in the dictionary'),
  },

  features: {
    conjugation: due('Coniugazione', 'Conjugation'),
    conjugationBody: due(
      'Il coniugatore ha tutti i tempi e tutti i verbi.',
      'The conjugator has every tense and every verb.',
    ),
    dictionary: due('Dizionario', 'Dictionary'),
    dictionaryBody: due(
      'Un dizionario con sinonimi ed esempi.',
      'A dictionary with synonyms and examples.',
    ),
    chat: due('Chat', 'Chat'),
    chatBody: due(
      'Un tutor che risponde con i dati del sito.',
      'A tutor that answers from the site’s own data.'),
  },

  conjugator: {
    eyebrow: due('Coniugazione', 'Conjugation'),
    title: due('Tutti i tempi, tutti i verbi', 'Every tense, every verb'),
    lead: due(
      'Parti da un modello regolare o cerca un verbo. Le forme irregolari sono evidenziate.',
      'Start from a regular model or search for a verb. Irregular forms are highlighted.',
    ),
    tab: due('verbi in -{ending}', '-{ending} verbs'),
    search: due('Cerca un verbo', 'Search a verb'),
    searchLabel: due('Cerca un verbo', 'Search for a verb'),
    highlight: due('Evidenzia le forme irregolari', 'Highlight irregulars'),
    notAVerb: due('Non riconosco questo verbo', "I don't recognise that verb"),
    indicative: due('Indicativo', 'Indicative'),
    subjunctive: due('Congiuntivo', 'Subjunctive'),
    imperative: due('Imperativo', 'Imperative'),
    simple: due('Tempi semplici', 'Simple tenses'),
    compound: due('Tempi composti', 'Compound tenses'),
    affirmative: due('Affermativo', 'Affirmative'),
    negative: due('Negativo', 'Negative'),
    gerund: due('gerundio', 'gerund'),
    participle: due('participio passato', 'past participle'),
    compoundInf: due('infinito passato', 'perfect infinitive'),
    compoundGer: due('gerundio passato', 'perfect gerund'),
    fullTable: due('Coniugazione completa', 'Full conjugation'),
    verbClass: due('verbo in -{ending}', '-{ending} verb'),
    irregular: due('irregolare', 'irregular'),
    stemChange: due('cambio della radice {change}', 'stem change {change}'),
    spelling: due('ortografia {change}', 'spelling {change}'),
    likeVerb: due('si coniuga come {verb}', 'conjugated like {verb}'),
    pronominal: due('pronominale, mi / ti / si', 'pronominal, mi / ti / si'),
    voseo: due('{form}', '{form}'),
    auxiliary: due('ausiliare {aux}', 'auxiliary {aux}'),
  },

  dictionary: {
    eyebrow: due('Dizionario', 'Dictionary'),
    title: due('Che cosa dice il dizionario', 'What the dictionary says'),
    lead: due(
      'Ogni significato, con sinonimi ed esempio.',
      'Every sense, with synonyms and an example.',
    ),
    search: due('Cerca una parola', 'Search a word'),
    button: due('Cerca', 'Search'),
    emptyTitle: due('Scrivi una parola', 'Type a word'),
    emptyBody: due(
      'Prova con sprezzatura, magari, abbiocco, o qualsiasi parola che ti abbia incuriosito.',
      'Try sprezzatura, magari, abbiocco, or any word that has caught your eye.',
    ),
    looking: due('Consulto il dizionario…', 'Looking it up…'),
    noResults: due('Nessun risultato', 'No results'),
    didYouMean: due('Forse cercavi?', 'Did you mean?'),
    corrected: due('Risultati per «{to}». A «{from}» manca l’accento.', 'Showing “{to}”. “{from}” is missing its accent.'),
    synonyms: due('Sinonimi', 'Synonyms'),
    antonyms: due('Contrari', 'Antonyms'),
    locutions: due('Locuzioni ed espressioni', 'Phrases and expressions'),
    inUse: due('Nell’uso', 'In use'),
    // No Italian authority publishes an API, so this side says where its
    // definitions really come from rather than implying an authority it has not got.
    speak: due('Ascolta la parola', 'Hear the word'),
    speakFailed: due('Impossibile pronunciarla.', 'Could not pronounce that.'),
    speakSpent: due('Le pronunce di questo mese sono finite.', 'This month’s pronunciations are used up.'),
    templateNote: due(
      'Esempio di modello. Non c’è ancora una frase vera con questa parola.',
      'Template example. There is no published sentence with this word yet.'),
  },

  chat: {
    title: due('Chiedi a Profe', 'Ask Profe'),
    lead: due(
      'Coniugazioni, definizioni, traduzioni e spiegazioni di grammatica.',
      'Conjugations, definitions, translations and grammar explanations.',
    ),
    placeholder: due('Chiedi quello che vuoi…', 'Ask whatever you like…'),
    messageLabel: due('Messaggio', 'Message'),
    send: due('Invia', 'Send'),
    you: due('TU', 'YOU'),
    groundedOnly: due(
      'Risposte dal coniugatore, dal dizionario, dal traduttore e dalle schede di grammatica, senza alcuna IA',
      'Answers from the conjugator, the dictionary, the translator and the grammar notes, with no AI'),
    failed: due('Non sono riuscito a rispondere: {error}', "I couldn't answer: {error}"),
    welcome: due('Ciao. Posso coniugare qualsiasi verbo, spiegare parole e chiarire dubbi di grammatica. Puoi cominciare da una di queste domande.', 'Hello. I can conjugate any verb, explain words and clear up grammar questions. You can start with one of these.'),
    starters: due(
      'essere e avere|coniuga andare al congiuntivo|cosa vuol dire magari|che forma è «andarono»|come si dice "I\'m tired" in italiano',
      'essere e avere|coniuga andare al congiuntivo|cosa vuol dire magari|che forma è «andarono»|come si dice "I\'m tired" in italiano',
    ),
  },

  home: {
    title: due('Profe', 'Profe'),
    lead: due(
      'Un traduttore, le coniugazioni, un dizionario e un tutor per ogni lingua. Scegline una per cominciare.',
      'A translator, conjugation tables, a dictionary and a tutor for each language. Pick one to begin.'),
    choose: due('Scegli una lingua', 'Choose a language'),
    enter: due('Entra', 'Enter'),
    back: due('Home', 'Home'),
  },

  word: {
    title: due('parola del giorno', 'word of the day'),
    look: due('dizionario', 'dictionary'),
    story: due('storia', 'story'),
    hide: due('nascondi', 'hide'),
  },

  credits: {
    title: due('Crediti', 'Credits'),
    lead: due('Profe si basa sul lavoro di questi dizionari, raccolte di frasi e servizi. Grazie a tutti.', 'Profe is built on the work of these dictionaries, sentence collections and services. Thank you to all of them.'),
    dictionaries: due('Dizionari', 'Dictionaries'),
    sentences: due('Frasi di esempio', 'Example sentences'),
    words: due('Elenco di parole di Tilde', 'Word list for Tilde'),
    translations: due('Traduzioni', 'Translations'),
    pronunciation: due('Pronuncia', 'Pronunciation'),
    photos: due('Fotografie', 'Photographs'),
    noAi: due('Questo sito non usa chatbot né modelli linguistici di IA.', 'No AI chatbot or language model runs on this site.'),
  },

  settings: {
    label: due('Impostazioni', 'Settings'),
    appearance: due('Aspetto', 'Appearance'),
    captions: due('Nomi delle foto', 'Photo names'),
    captionsShow: due('Mostra', 'Show'),
    captionsHide: due('Nascondi', 'Hide'),
    light: due('Modalità chiara', 'Light mode'),
    dark: due('Modalità scura', 'Dark mode'),
    classroom: due('Classe', 'Classroom'),
  },
};

const dois = (pt, en) => ({ pt, en });

const PORTUGUESE = {
  nav: {
    translator: dois('Tradutor', 'Translator'),
    conjugation: dois('Conjugação', 'Conjugation'),
    dictionary: dois('Dicionário', 'Dictionary'),
    chat: dois('Chat', 'Chat'),
    languages: dois('Mudar de língua', 'Switch language'),
    langLabel: dois('Língua do site', 'Site language'),
    credits: dois('Créditos', 'Credits'),
  },

  meta: {
    home: dois('Profe', 'Profe'),
    skip: dois('Saltar para o conteúdo', 'Skip to content'),
    copyright: dois('Por YC', 'By YC'),
  },

  hero: {
    sub: dois(
      'Traduz do português para o inglês e do inglês para o português. Conjuga qualquer verbo. Procura uma palavra e pergunta ao tutor.',
      'Translate from Portuguese to English and English to Portuguese. Conjugate any verb. Look words up and ask the tutor.',
    ),
    ctaTranslate: dois('Experimenta o tradutor', 'Try the translator'),
    ctaChat: dois('Fala com o Profe', 'Talk to Profe'),
  },

  translator: {
    unavailableTitle: dois('O tradutor não está disponível.', 'The translator is unavailable.'),
    unavailable: dois(
      'Não foi possível traduzir esta frase neste momento. Tenta outra vez daqui a pouco; entretanto, o dicionário e o conjugador continuam a funcionar.',
      'This sentence could not be translated just now. Try again in a little while. The dictionary and the conjugator still work in the meantime.'),
    eyebrow: dois('Tradutor', 'Translator'),
    title: dois('Tradutor', 'Translator'),
    lead: dois(
      'Escreve e traduz na hora. O botão do meio troca as línguas.',
      'Type and translate instantly. The middle button swaps the languages.',
    ),
    button: dois('Traduzir', 'Translate'),
    clear: dois('Limpar', 'Clear'),
    listen: dois('Ouvir a tradução', 'Hear the translation'),
    copy: dois('Copiar', 'Copy'),
    copied: dois('Copiado', 'Copied'),
    copyFailed: dois('Não deu para copiar', 'Could not copy'),
    ready: dois('Pronto', 'Ready'),
    working: dois('a traduzir', 'translating'),
    done: dois('Traduzido', 'Translated'),
    sourceLabel: dois('Texto original', 'Source text'),
    swap: dois('Trocar português e inglês', 'Swap Portuguese and English'),
    swapTitle: dois('Trocar as línguas', 'Swap languages'),
    studyName: dois('Português', 'Português'),
    englishName: dois('English', 'English'),
    placeholderStudy: dois('Escreve alguma coisa em português…', 'Escreve alguma coisa em português…'),
    placeholderEn: dois('Type something in English…', 'Type something in English…'),
    outStudy: dois('A tradução aparece aqui.', 'A tradução aparece aqui.'),
    outEn: dois('The translation will appear here.', 'The translation will appear here.'),
    engine: dois('traduzido com {engine}', 'translated with {engine}'),
  },

  finder: {
    eyebrow: dois('Dicionário', 'Dictionary'),
    title: dois('Procura uma palavra', 'Look up a word'),
    lead: dois(
      'Definições com sinónimos e exemplos.',
      'Definitions with synonyms and examples.',
    ),
    button: dois('Procurar', 'Search'),
    label: dois('Procurar uma palavra no dicionário', 'Search for a word in the dictionary'),
  },

  features: {
    conjugation: dois('Conjugação', 'Conjugation'),
    conjugationBody: dois(
      'O conjugador tem todos os tempos e todos os verbos.',
      'The conjugator has every tense and every verb.',
    ),
    dictionary: dois('Dicionário', 'Dictionary'),
    dictionaryBody: dois(
      'Um dicionário com sinónimos e exemplos.',
      'A dictionary with synonyms and examples.',
    ),
    chat: dois('Chat', 'Chat'),
    chatBody: dois(
      'Um tutor que responde com os dados do próprio site.',
      'A tutor that answers from the site’s own data.'),
  },

  conjugator: {
    eyebrow: dois('Conjugação', 'Conjugation'),
    title: dois('Todos os tempos, todos os verbos', 'Every tense, every verb'),
    lead: dois(
      'Parte de um modelo regular ou procura um verbo. As formas irregulares aparecem destacadas.',
      'Start from a regular model or search for a verb. Irregular forms are highlighted.',
    ),
    tab: dois('verbos em -{ending}', '-{ending} verbs'),
    search: dois('Procurar um verbo', 'Search a verb'),
    searchLabel: dois('Procurar um verbo', 'Search for a verb'),
    highlight: dois('Destacar as formas irregulares', 'Highlight irregulars'),
    notAVerb: dois('Não reconheço esse verbo', "I don't recognise that verb"),
    indicative: dois('Indicativo', 'Indicative'),
    subjunctive: dois('Conjuntivo', 'Subjunctive'),
    imperative: dois('Imperativo', 'Imperative'),
    simple: dois('Tempos simples', 'Simple tenses'),
    compound: dois('Tempos compostos', 'Compound tenses'),
    affirmative: dois('Afirmativo', 'Affirmative'),
    negative: dois('Negativo', 'Negative'),
    gerund: dois('gerúndio', 'gerund'),
    participle: dois('particípio', 'past participle'),
    compoundInf: dois('infinitivo composto', 'perfect infinitive'),
    compoundGer: dois('gerúndio composto', 'perfect gerund'),
    personalInfinitive: dois('Infinitivo pessoal', 'Personal infinitive'),
    fullTable: dois('Conjugação completa', 'Full conjugation'),
    verbClass: dois('verbo em -{ending}', '-{ending} verb'),
    irregular: dois('irregular', 'irregular'),
    stemChange: dois('alteração do radical {change}', 'stem change {change}'),
    spelling: dois('ortografia {change}', 'spelling {change}'),
    likeVerb: dois('conjuga-se como {verb}', 'conjugated like {verb}'),
    pronominal: dois('pronominal: me, te, se', 'pronominal: me, te, se'),
    voseo: dois('{form}', '{form}'),
    auxiliary: dois('auxiliar {aux}', 'auxiliary {aux}'),
  },

  dictionary: {
    eyebrow: dois('Dicionário', 'Dictionary'),
    title: dois('O que diz o dicionário', 'What the dictionary says'),
    lead: dois(
      'Todos os sentidos, com sinónimos e um exemplo.',
      'Every sense, with synonyms and an example.',
    ),
    search: dois('Procurar uma palavra', 'Search a word'),
    button: dois('Procurar', 'Search'),
    emptyTitle: dois('Escreve uma palavra', 'Type a word'),
    emptyBody: dois(
      'Experimenta saudade, desenrascar, madrugada, ou qualquer palavra que te tenha despertado a curiosidade.',
      'Try saudade, desenrascar, madrugada, or any word that has caught your eye.',
    ),
    looking: dois('A consultar o dicionário…', 'Looking it up…'),
    noResults: dois('Sem resultados', 'No results'),
    didYouMean: dois('Querias dizer?', 'Did you mean?'),
    corrected: dois('Resultados para «{to}». A «{from}» falta o acento.', 'Showing “{to}”. “{from}” is missing its accent.'),
    synonyms: dois('Sinónimos', 'Synonyms'),
    antonyms: dois('Antónimos', 'Antonyms'),
    locutions: dois('Locuções e expressões', 'Phrases and expressions'),
    inUse: dois('Em contexto', 'In use'),
    speak: dois('Ouvir a palavra', 'Hear the word'),
    speakFailed: dois('Não foi possível pronunciá-la.', 'Could not pronounce that.'),
    speakSpent: dois('As pronúncias deste mês esgotaram-se.', 'This month’s pronunciations are used up.'),
    templateNote: dois(
      'Exemplo de modelo. Ainda não há uma frase publicada com esta palavra.',
      'Template example. There is no published sentence with this word yet.'),
  },

  chat: {
    title: dois('Pergunta ao Profe', 'Ask Profe'),
    lead: dois(
      'Conjugações, definições, traduções e explicações de gramática.',
      'Conjugations, definitions, translations and grammar explanations.',
    ),
    placeholder: dois('Pergunta o que quiseres…', 'Ask whatever you like…'),
    messageLabel: dois('Mensagem', 'Message'),
    send: dois('Enviar', 'Send'),
    you: dois('TU', 'YOU'),
    groundedOnly: dois(
      'Respostas do conjugador, do dicionário, do tradutor e das notas de gramática, sem qualquer IA',
      'Answers from the conjugator, the dictionary, the translator and the grammar notes, with no AI'),
    failed: dois('Não consegui responder: {error}', "I couldn't answer: {error}"),
    welcome: dois('Olá. Posso conjugar qualquer verbo, explicar palavras e esclarecer dúvidas de gramática. Pode começar por uma destas perguntas.', 'Hello. I can conjugate any verb, explain words and clear up grammar questions. You can start with one of these.'),
    starters: dois(
      'ser e estar|conjuga fazer no conjuntivo|o que significa saudade|que forma é «fizeram»|como se diz "I\'m tired" em português',
      'ser e estar|conjuga fazer no conjuntivo|o que significa saudade|que forma é «fizeram»|como se diz "I\'m tired" em português',
    ),
  },

  home: {
    title: dois('Profe', 'Profe'),
    lead: dois(
      'Um tradutor, as conjugações, um dicionário e um tutor para cada língua. Escolhe uma para começar.',
      'A translator, conjugation tables, a dictionary and a tutor for each language. Pick one to begin.'),
    choose: dois('Escolhe uma língua', 'Choose a language'),
    enter: dois('Entrar', 'Enter'),
    back: dois('Início', 'Home'),
  },

  word: {
    title: dois('palavra do dia', 'word of the day'),
    look: dois('dicionário', 'dictionary'),
    story: dois('história', 'story'),
    hide: dois('ocultar', 'hide'),
  },

  credits: {
    title: dois('Créditos', 'Credits'),
    lead: dois('O Profe assenta no trabalho destes dicionários, coleções de frases e serviços. Obrigado a todos.', 'Profe is built on the work of these dictionaries, sentence collections and services. Thank you to all of them.'),
    dictionaries: dois('Dicionários', 'Dictionaries'),
    sentences: dois('Frases de exemplo', 'Example sentences'),
    words: dois('Lista de palavras do Tilde', 'Word list for Tilde'),
    translations: dois('Traduções', 'Translations'),
    pronunciation: dois('Pronúncia', 'Pronunciation'),
    photos: dois('Fotografias', 'Photographs'),
    noAi: dois('Este site não usa chatbots nem modelos de linguagem de IA.', 'No AI chatbot or language model runs on this site.'),
  },

  settings: {
    label: dois('Definições', 'Settings'),
    appearance: dois('Aspeto', 'Appearance'),
    captions: dois('Nomes das fotos', 'Photo names'),
    captionsShow: dois('Mostrar', 'Show'),
    captionsHide: dois('Ocultar', 'Hide'),
    light: dois('Modo claro', 'Light mode'),
    dark: dois('Modo escuro', 'Dark mode'),
    classroom: dois('Turma', 'Classroom'),
  },
};

const zwei = (de, en) => ({ de, en });

const GERMAN = {
  nav: {
    translator: zwei('Übersetzer', 'Translator'),
    conjugation: zwei('Konjugation', 'Conjugation'),
    dictionary: zwei('Wörterbuch', 'Dictionary'),
    chat: zwei('Chat', 'Chat'),
    languages: zwei('Sprache wechseln', 'Switch language'),
    langLabel: zwei('Sprache der Seite', 'Site language'),
    credits: zwei('Quellen', 'Credits'),
  },

  meta: {
    home: zwei('Profe', 'Profe'),
    skip: zwei('Zum Inhalt springen', 'Skip to content'),
    copyright: zwei('Von YC', 'By YC'),
  },

  hero: {
    sub: zwei(
      'Übersetze vom Deutschen ins Englische und vom Englischen ins Deutsche. Konjugiere jedes Verb. Schlag ein Wort nach und frag den Tutor.',
      'Translate from German to English and English to German. Conjugate any verb. Look words up and ask the tutor.',
    ),
    ctaTranslate: zwei('Probier den Übersetzer', 'Try the translator'),
    ctaChat: zwei('Sprich mit Profe', 'Talk to Profe'),
  },

  translator: {
    unavailableTitle: zwei('Der Übersetzer ist nicht verfügbar.', 'The translator is unavailable.'),
    unavailable: zwei(
      'Dieser Satz konnte gerade nicht übersetzt werden. Versuch es in ein paar Minuten noch einmal; das Wörterbuch und der Konjugator funktionieren inzwischen weiter.',
      'This sentence could not be translated just now. Try again in a little while. The dictionary and the conjugator still work in the meantime.'),
    eyebrow: zwei('Übersetzer', 'Translator'),
    title: zwei('Übersetzer', 'Translator'),
    lead: zwei(
      'Schreib und übersetze sofort. Der Knopf in der Mitte tauscht die Sprachen.',
      'Type and translate instantly. The middle button swaps the languages.',
    ),
    button: zwei('Übersetzen', 'Translate'),
    clear: zwei('Löschen', 'Clear'),
    listen: zwei('Übersetzung anhören', 'Hear the translation'),
    copy: zwei('Kopieren', 'Copy'),
    copied: zwei('Kopiert', 'Copied'),
    copyFailed: zwei('Hat nicht geklappt', 'Could not copy'),
    ready: zwei('Bereit', 'Ready'),
    working: zwei('wird übersetzt', 'translating'),
    done: zwei('Übersetzt', 'Translated'),
    sourceLabel: zwei('Ausgangstext', 'Source text'),
    swap: zwei('Deutsch und Englisch tauschen', 'Swap German and English'),
    swapTitle: zwei('Sprachen tauschen', 'Swap languages'),
    studyName: zwei('Deutsch', 'Deutsch'),
    englishName: zwei('English', 'English'),
    placeholderStudy: zwei('Schreib etwas auf Deutsch…', 'Schreib etwas auf Deutsch…'),
    placeholderEn: zwei('Type something in English…', 'Type something in English…'),
    outStudy: zwei('Die Übersetzung erscheint hier.', 'Die Übersetzung erscheint hier.'),
    outEn: zwei('The translation will appear here.', 'The translation will appear here.'),
    engine: zwei('übersetzt mit {engine}', 'translated with {engine}'),
  },

  finder: {
    eyebrow: zwei('Wörterbuch', 'Dictionary'),
    title: zwei('Schlag ein Wort nach', 'Look up a word'),
    lead: zwei(
      'Definitionen mit Synonymen und Beispielen.',
      'Definitions with synonyms and examples.',
    ),
    button: zwei('Suchen', 'Search'),
    label: zwei('Such ein Wort im Wörterbuch', 'Search for a word in the dictionary'),
  },

  features: {
    conjugation: zwei('Konjugation', 'Conjugation'),
    conjugationBody: zwei(
      'Der Konjugator kennt alle Zeiten und alle Verben.',
      'The conjugator has every tense and every verb.',
    ),
    dictionary: zwei('Wörterbuch', 'Dictionary'),
    dictionaryBody: zwei(
      'Ein Wörterbuch mit Synonymen und Beispielen.',
      'A dictionary with synonyms and examples.',
    ),
    chat: zwei('Chat', 'Chat'),
    chatBody: zwei(
      'Ein Tutor, der mit den Daten der Seite antwortet.',
      'A tutor that answers from the site’s own data.'),
  },

  conjugator: {
    eyebrow: zwei('Konjugation', 'Conjugation'),
    title: zwei('Alle Zeiten, alle Verben', 'Every tense, every verb'),
    lead: zwei(
      'Fang mit einem regelmäßigen Musterverb an oder such ein Verb. Unregelmäßige Formen sind hervorgehoben.',
      'Start from a regular model or search for a verb. Irregular forms are highlighted.',
    ),
    tab: zwei('{ending}', '{ending}'),
    search: zwei('Such ein Verb', 'Search a verb'),
    searchLabel: zwei('Such ein Verb', 'Search for a verb'),
    highlight: zwei('Unregelmäßige Formen hervorheben', 'Highlight irregulars'),
    notAVerb: zwei('Dieses Verb kenne ich nicht', "I don't recognise that verb"),
    indicative: zwei('Indikativ', 'Indicative'),
    subjunctive: zwei('Konjunktiv', 'Subjunctive'),
    imperative: zwei('Imperativ', 'Imperative'),
    simple: zwei('Einfache Zeiten', 'Simple tenses'),
    compound: zwei('Zusammengesetzte Zeiten', 'Compound tenses'),
    affirmative: zwei('Bejahend', 'Affirmative'),
    negative: zwei('Verneint', 'Negative'),
    gerund: zwei('Partizip I', 'present participle'),
    participle: zwei('Partizip II', 'past participle'),
    compoundInf: zwei('Infinitiv Perfekt', 'perfect infinitive'),
    compoundGer: zwei('Infinitiv mit zu', 'infinitive with zu'),
    fullTable: zwei('Vollständige Konjugation', 'Full conjugation'),
    verbClass: zwei('{ending}', '{ending}'),
    irregular: zwei('unregelmäßig', 'irregular'),
    stemChange: zwei('Vokalwechsel {change}', 'vowel change {change}'),
    spelling: zwei('Schreibung {change}', 'spelling {change}'),
    likeVerb: zwei('konjugiert wie {verb}', 'conjugated like {verb}'),
    pronominal: zwei('reflexiv: mich, dich, sich', 'reflexive: mich, dich, sich'),
    voseo: zwei('{form}', '{form}'),
    auxiliary: zwei('Hilfsverb {aux}', 'auxiliary {aux}'),
    separable: zwei('trennbar: {prefix}', 'separable: {prefix}'),
  },

  dictionary: {
    eyebrow: zwei('Wörterbuch', 'Dictionary'),
    title: zwei('Was das Wörterbuch sagt', 'What the dictionary says'),
    lead: zwei(
      'Jede Bedeutung, mit Synonymen und einem Beispiel.',
      'Every sense, with synonyms and an example.',
    ),
    search: zwei('Such ein Wort', 'Search a word'),
    button: zwei('Suchen', 'Search'),
    emptyTitle: zwei('Gib ein Wort ein', 'Type a word'),
    emptyBody: zwei(
      'Probier Fernweh, gemütlich, Feierabend oder irgendein Wort, das dir aufgefallen ist.',
      'Try Fernweh, gemütlich, Feierabend, or any word that has caught your eye.',
    ),
    looking: zwei('Ich schlage nach…', 'Looking it up…'),
    noResults: zwei('Keine Treffer', 'No results'),
    didYouMean: zwei('Meintest du?', 'Did you mean?'),
    corrected: zwei('Ergebnisse für „{to}“. Bei „{from}“ fehlt der Umlaut oder das ß.', 'Showing “{to}”. “{from}” is missing its umlaut or ß.'),
    synonyms: zwei('Synonyme', 'Synonyms'),
    antonyms: zwei('Gegenwörter', 'Antonyms'),
    locutions: zwei('Redewendungen und Ausdrücke', 'Phrases and expressions'),
    inUse: zwei('Im Gebrauch', 'In use'),
    speak: zwei('Wort anhören', 'Hear the word'),
    speakFailed: zwei('Konnte nicht ausgesprochen werden.', 'Could not pronounce that.'),
    speakSpent: zwei('Die Aussprachen für diesen Monat sind aufgebraucht.', 'This month’s pronunciations are used up.'),
    templateNote: zwei(
      'Beispiel nach Muster. Einen echten Satz mit diesem Wort gibt es noch nicht.',
      'Template example. There is no published sentence with this word yet.'),
  },

  chat: {
    title: zwei('Frag Profe', 'Ask Profe'),
    lead: zwei(
      'Konjugationen, Definitionen, Übersetzungen und Erklärungen zur Grammatik.',
      'Conjugations, definitions, translations and grammar explanations.',
    ),
    placeholder: zwei('Frag, was du willst…', 'Ask whatever you like…'),
    messageLabel: zwei('Nachricht', 'Message'),
    send: zwei('Senden', 'Send'),
    you: zwei('DU', 'YOU'),
    groundedOnly: zwei(
      'Antworten aus dem Konjugator, dem Wörterbuch, dem Übersetzer und den Grammatiknotizen, ganz ohne KI',
      'Answers from the conjugator, the dictionary, the translator and the grammar notes, with no AI'),
    failed: zwei('Ich konnte nicht antworten: {error}', "I couldn't answer: {error}"),
    welcome: zwei('Hallo. Ich kann jedes Verb konjugieren, Wörter erklären und Grammatikfragen beantworten. Du kannst mit einer dieser Fragen anfangen.', 'Hello. I can conjugate any verb, explain words and clear up grammar questions. You can start with one of these.'),
    starters: zwei(
      'sein und haben|konjugiere gehen im Konjunktiv|was bedeutet Fernweh|welche Form ist „ging“|wie sagt man "I\'m tired" auf Deutsch',
      'sein und haben|konjugiere gehen im Konjunktiv|was bedeutet Fernweh|welche Form ist „ging“|wie sagt man "I\'m tired" auf Deutsch',
    ),
  },

  home: {
    title: zwei('Profe', 'Profe'),
    lead: zwei(
      'Ein Übersetzer, Konjugationstabellen, ein Wörterbuch und ein Tutor für jede Sprache. Such dir eine aus.',
      'A translator, conjugation tables, a dictionary and a tutor for each language. Pick one to begin.'),
    choose: zwei('Wähl eine Sprache', 'Choose a language'),
    enter: zwei('Los', 'Enter'),
    back: zwei('Start', 'Home'),
  },

  word: {
    title: zwei('wort des tages', 'word of the day'),
    look: zwei('wörterbuch', 'dictionary'),
    story: zwei('geschichte', 'story'),
    hide: zwei('ausblenden', 'hide'),
  },

  credits: {
    title: zwei('Quellen', 'Credits'),
    lead: zwei('Profe baut auf der Arbeit dieser Wörterbücher, Satzsammlungen und Dienste auf. Vielen Dank an alle.', 'Profe is built on the work of these dictionaries, sentence collections and services. Thank you to all of them.'),
    dictionaries: zwei('Wörterbücher', 'Dictionaries'),
    sentences: zwei('Beispielsätze', 'Example sentences'),
    words: zwei('Wortliste für Tilde', 'Word list for Tilde'),
    translations: zwei('Übersetzungen', 'Translations'),
    pronunciation: zwei('Aussprache', 'Pronunciation'),
    photos: zwei('Fotografien', 'Photographs'),
    noAi: zwei('Diese Seite nutzt keinen KI-Chatbot und kein Sprachmodell.', 'No AI chatbot or language model runs on this site.'),
  },

  settings: {
    label: zwei('Einstellungen', 'Settings'),
    appearance: zwei('Darstellung', 'Appearance'),
    captions: zwei('Bildnamen', 'Photo names'),
    captionsShow: zwei('Zeigen', 'Show'),
    captionsHide: zwei('Ausblenden', 'Hide'),
    light: zwei('Heller Modus', 'Light mode'),
    dark: zwei('Dunkler Modus', 'Dark mode'),
    classroom: zwei('Klasse', 'Classroom'),
  },
};

const twee = (nl, en) => ({ nl, en });

const DUTCH = {
  nav: {
    translator: twee('Vertaler', 'Translator'),
    conjugation: twee('Vervoeging', 'Conjugation'),
    dictionary: twee('Woordenboek', 'Dictionary'),
    chat: twee('Chat', 'Chat'),
    languages: twee('Andere taal', 'Switch language'),
    langLabel: twee('Taal van de site', 'Site language'),
    credits: twee('Bronnen', 'Credits'),
  },

  meta: {
    home: twee('Profe', 'Profe'),
    skip: twee('Ga naar de inhoud', 'Skip to content'),
    copyright: twee('Door YC', 'By YC'),
  },

  hero: {
    sub: twee(
      'Vertaal van het Nederlands naar het Engels en van het Engels naar het Nederlands. Vervoeg elk werkwoord. Zoek een woord op en vraag het de tutor.',
      'Translate from Dutch to English and English to Dutch. Conjugate any verb. Look words up and ask the tutor.',
    ),
    ctaTranslate: twee('Probeer de vertaler', 'Try the translator'),
    ctaChat: twee('Praat met Profe', 'Talk to Profe'),
  },

  translator: {
    unavailableTitle: twee('De vertaler is niet beschikbaar.', 'The translator is unavailable.'),
    unavailable: twee(
      'Deze zin kon op dit moment niet vertaald worden. Probeer het over een poosje opnieuw; het woordenboek en de vervoeger werken intussen gewoon.',
      'This sentence could not be translated just now. Try again in a little while. The dictionary and the conjugator still work in the meantime.'),
    eyebrow: twee('Vertaler', 'Translator'),
    title: twee('Vertaler', 'Translator'),
    lead: twee(
      'Typ en vertaal meteen. De middelste knop wisselt de talen om.',
      'Type and translate instantly. The middle button swaps the languages.',
    ),
    button: twee('Vertaal', 'Translate'),
    clear: twee('Wis', 'Clear'),
    listen: twee('Luister naar de vertaling', 'Hear the translation'),
    copy: twee('Kopieer', 'Copy'),
    copied: twee('Gekopieerd', 'Copied'),
    copyFailed: twee('Niet gelukt', 'Could not copy'),
    ready: twee('Klaar', 'Ready'),
    working: twee('bezig met vertalen', 'translating'),
    done: twee('Vertaald', 'Translated'),
    sourceLabel: twee('Brontekst', 'Source text'),
    swap: twee('Wissel Nederlands en Engels om', 'Swap Dutch and English'),
    swapTitle: twee('Wissel de talen om', 'Swap languages'),
    studyName: twee('Nederlands', 'Nederlands'),
    englishName: twee('English', 'English'),
    placeholderStudy: twee('Typ iets in het Nederlands…', 'Typ iets in het Nederlands…'),
    placeholderEn: twee('Type something in English…', 'Type something in English…'),
    outStudy: twee('De vertaling verschijnt hier.', 'De vertaling verschijnt hier.'),
    outEn: twee('The translation will appear here.', 'The translation will appear here.'),
    engine: twee('vertaald met {engine}', 'translated with {engine}'),
  },

  finder: {
    eyebrow: twee('Woordenboek', 'Dictionary'),
    title: twee('Zoek een woord op', 'Look up a word'),
    lead: twee(
      'Definities met synoniemen en voorbeelden.',
      'Definitions with synonyms and examples.',
    ),
    button: twee('Zoek', 'Search'),
    label: twee('Zoek een woord in het woordenboek', 'Search for a word in the dictionary'),
  },

  features: {
    conjugation: twee('Vervoeging', 'Conjugation'),
    conjugationBody: twee(
      'De vervoeger heeft alle tijden en alle werkwoorden.',
      'The conjugator has every tense and every verb.',
    ),
    dictionary: twee('Woordenboek', 'Dictionary'),
    dictionaryBody: twee(
      'Een woordenboek met synoniemen en voorbeelden.',
      'A dictionary with synonyms and examples.',
    ),
    chat: twee('Chat', 'Chat'),
    chatBody: twee(
      'Een tutor die antwoordt met de gegevens van de site.',
      'A tutor that answers from the site’s own data.'),
  },

  conjugator: {
    eyebrow: twee('Vervoeging', 'Conjugation'),
    title: twee('Alle tijden, alle werkwoorden', 'Every tense, every verb'),
    lead: twee(
      'Begin bij een regelmatig voorbeeldwerkwoord of zoek een werkwoord. Onregelmatige vormen zijn gemarkeerd.',
      'Start from a regular model or search for a verb. Irregular forms are highlighted.',
    ),
    tab: twee('{ending}', '{ending}'),
    search: twee('Zoek een werkwoord', 'Search a verb'),
    searchLabel: twee('Zoek een werkwoord', 'Search for a verb'),
    highlight: twee('Markeer onregelmatige vormen', 'Highlight irregulars'),
    notAVerb: twee('Dit werkwoord ken ik niet', "I don't recognise that verb"),
    indicative: twee('Aantonende wijs', 'Indicative'),
    subjunctive: twee('Aanvoegende wijs', 'Subjunctive'),
    imperative: twee('Gebiedende wijs', 'Imperative'),
    simple: twee('Enkelvoudige tijden', 'Simple tenses'),
    compound: twee('Samengestelde tijden', 'Compound tenses'),
    affirmative: twee('Bevestigend', 'Affirmative'),
    negative: twee('Ontkennend', 'Negative'),
    gerund: twee('tegenwoordig deelwoord', 'present participle'),
    participle: twee('voltooid deelwoord', 'past participle'),
    compoundInf: twee('voltooide infinitief', 'perfect infinitive'),
    compoundGer: twee('infinitief met te', 'infinitive with te'),
    fullTable: twee('Volledige vervoeging', 'Full conjugation'),
    verbClass: twee('{ending}', '{ending}'),
    irregular: twee('onregelmatig', 'irregular'),
    stemChange: twee('klinkerwisseling {change}', 'vowel change {change}'),
    spelling: twee('spelling {change}', 'spelling {change}'),
    likeVerb: twee('wordt vervoegd als {verb}', 'conjugated like {verb}'),
    pronominal: twee('wederkerend: me, je, zich', 'reflexive: me, je, zich'),
    voseo: twee('{form}', '{form}'),
    auxiliary: twee('hulpwerkwoord {aux}', 'auxiliary {aux}'),
    separable: twee('scheidbaar: {prefix}', 'separable: {prefix}'),
  },

  dictionary: {
    eyebrow: twee('Woordenboek', 'Dictionary'),
    title: twee('Wat het woordenboek zegt', 'What the dictionary says'),
    lead: twee(
      'Elke betekenis, met synoniemen en een voorbeeld.',
      'Every sense, with synonyms and an example.',
    ),
    search: twee('Zoek een woord', 'Search a word'),
    button: twee('Zoek', 'Search'),
    emptyTitle: twee('Typ een woord', 'Type a word'),
    emptyBody: twee(
      'Probeer gezellig, uitwaaien, voorpret, of elk woord dat je is opgevallen.',
      'Try gezellig, uitwaaien, voorpret, or any word that has caught your eye.',
    ),
    looking: twee('Even opzoeken…', 'Looking it up…'),
    noResults: twee('Geen resultaten', 'No results'),
    didYouMean: twee('Bedoelde je?', 'Did you mean?'),
    corrected: twee('Resultaten voor «{to}». Bij «{from}» ontbreekt het accent.', 'Showing “{to}”. “{from}” is missing its accent.'),
    synonyms: twee('Synoniemen', 'Synonyms'),
    antonyms: twee('Antoniemen', 'Antonyms'),
    locutions: twee('Uitdrukkingen en zegswijzen', 'Phrases and expressions'),
    inUse: twee('In gebruik', 'In use'),
    speak: twee('Luister naar het woord', 'Hear the word'),
    speakFailed: twee('Uitspreken is niet gelukt.', 'Could not pronounce that.'),
    speakSpent: twee('De uitspraken van deze maand zijn op.', 'This month’s pronunciations are used up.'),
    templateNote: twee(
      'Voorbeeldzin volgens een sjabloon. Er is nog geen echte zin met dit woord.',
      'Template example. There is no published sentence with this word yet.'),
  },

  chat: {
    title: twee('Vraag het Profe', 'Ask Profe'),
    lead: twee(
      'Vervoegingen, definities, vertalingen en uitleg over grammatica.',
      'Conjugations, definitions, translations and grammar explanations.',
    ),
    placeholder: twee('Vraag wat je wilt…', 'Ask whatever you like…'),
    messageLabel: twee('Bericht', 'Message'),
    send: twee('Verstuur', 'Send'),
    you: twee('JIJ', 'YOU'),
    groundedOnly: twee(
      'Antwoorden uit de vervoeger, het woordenboek, de vertaler en de grammaticanotities, zonder enige AI',
      'Answers from the conjugator, the dictionary, the translator and the grammar notes, with no AI'),
    failed: twee('Ik kon geen antwoord geven: {error}', "I couldn't answer: {error}"),
    welcome: twee('Hallo. Ik kan elk werkwoord vervoegen, woorden uitleggen en grammaticavragen beantwoorden. Je kunt met een van deze vragen beginnen.', 'Hello. I can conjugate any verb, explain words and clear up grammar questions. You can start with one of these.'),
    starters: twee(
      'de of het|vervoeg gaan in de verleden tijd|wat betekent gezellig|welke vorm is «ging»|hoe zeg je "I\'m tired" in het Nederlands',
      'de of het|vervoeg gaan in de verleden tijd|wat betekent gezellig|welke vorm is «ging»|hoe zeg je "I\'m tired" in het Nederlands',
    ),
  },

  home: {
    title: twee('Profe', 'Profe'),
    lead: twee(
      'Een vertaler, vervoegingen, een woordenboek en een tutor voor elke taal. Kies er een om te beginnen.',
      'A translator, conjugation tables, a dictionary and a tutor for each language. Pick one to begin.'),
    choose: twee('Kies een taal', 'Choose a language'),
    enter: twee('Ga verder', 'Enter'),
    back: twee('Home', 'Home'),
  },

  word: {
    title: twee('woord van de dag', 'word of the day'),
    look: twee('woordenboek', 'dictionary'),
    story: twee('verhaal', 'story'),
    hide: twee('verbergen', 'hide'),
  },

  credits: {
    title: twee('Bronnen', 'Credits'),
    lead: twee('Profe bouwt op het werk van deze woordenboeken, zinnenverzamelingen en diensten. Met dank aan allemaal.', 'Profe is built on the work of these dictionaries, sentence collections and services. Thank you to all of them.'),
    dictionaries: twee('Woordenboeken', 'Dictionaries'),
    sentences: twee('Voorbeeldzinnen', 'Example sentences'),
    words: twee('Woordenlijst voor Tilde', 'Word list for Tilde'),
    translations: twee('Vertalingen', 'Translations'),
    pronunciation: twee('Uitspraak', 'Pronunciation'),
    photos: twee('Foto\'s', 'Photographs'),
    noAi: twee('Deze site gebruikt geen AI-chatbot of taalmodel.', 'No AI chatbot or language model runs on this site.'),
  },

  settings: {
    label: twee('Instellingen', 'Settings'),
    appearance: twee('Weergave', 'Appearance'),
    captions: twee('Namen bij foto\'s', 'Photo names'),
    captionsShow: twee('Tonen', 'Show'),
    captionsHide: twee('Verbergen', 'Hide'),
    light: twee('Lichte modus', 'Light mode'),
    dark: twee('Donkere modus', 'Dark mode'),
    classroom: twee('Klas', 'Classroom'),
  },
};

export const STRINGS = {
  es: SPANISH, fr: FRENCH, it: ITALIAN, de: GERMAN, nl: DUTCH, pt: PORTUGUESE,
};

/**
 * Reports (lib/report.js): one block for every side, [the side's language, English]. The English half is the same on
 * every side.
 */
const REPORT_EN = {
  link: 'Report',
  button: 'Report',
  title: 'Report this translation',
  chatTitle: 'Report a question Profe could not answer',
  question: 'Your question',
  when: 'Date',
  site: 'Site',
  note: 'Note (optional)',
  notePlaceholder: 'What answer did you expect?',
  send: 'Send',
  cancel: 'Cancel',
  sent: 'Sent',
  failed: 'The report could not be sent. Try again in a moment.',
};
const REPORT = {
  es: { link: 'Reportar', button: 'Reportar', title: 'Reportar esta traducción', chatTitle: 'Reportar una pregunta que Profe no supo responder', question: 'Tu pregunta', when: 'Fecha', site: 'Sitio', note: 'Nota (opcional)', notePlaceholder: '¿Qué respuesta esperabas?', send: 'Enviar', cancel: 'Cancelar', sent: 'Enviado', failed: 'No se pudo enviar el reporte. Inténtalo de nuevo en un momento.' },
  fr: { link: 'Signaler', button: 'Signaler', title: 'Signaler cette traduction', chatTitle: 'Signaler une question à laquelle Profe n’a pas su répondre', question: 'Ta question', when: 'Date', site: 'Site', note: 'Note (facultative)', notePlaceholder: 'Quelle réponse attendais-tu ?', send: 'Envoyer', cancel: 'Annuler', sent: 'Envoyé', failed: 'Le signalement n’a pas pu être envoyé. Réessaie dans un instant.' },
  it: { link: 'Segnala', button: 'Segnala', title: 'Segnala questa traduzione', chatTitle: 'Segnala una domanda a cui Profe non ha saputo rispondere', question: 'La tua domanda', when: 'Data', site: 'Sito', note: 'Nota (facoltativa)', notePlaceholder: 'Che risposta ti aspettavi?', send: 'Invia', cancel: 'Annulla', sent: 'Inviata', failed: 'Non è stato possibile inviare la segnalazione. Riprova tra un momento.' },
  de: { link: 'Melden', button: 'Melden', title: 'Diese Übersetzung melden', chatTitle: 'Eine Frage melden, die Profe nicht beantworten konnte', question: 'Deine Frage', when: 'Datum', site: 'Seite', note: 'Notiz (freiwillig)', notePlaceholder: 'Welche Antwort hast du erwartet?', send: 'Senden', cancel: 'Abbrechen', sent: 'Gesendet', failed: 'Die Meldung konnte nicht gesendet werden. Versuch es gleich noch einmal.' },
  nl: { link: 'Melden', button: 'Melden', title: 'Deze vertaling melden', chatTitle: 'Een vraag melden die Profe niet kon beantwoorden', question: 'Je vraag', when: 'Datum', site: 'Site', note: 'Notitie (optioneel)', notePlaceholder: 'Welk antwoord verwachtte je?', send: 'Versturen', cancel: 'Annuleren', sent: 'Verstuurd', failed: 'De melding kon niet worden verstuurd. Probeer het zo nog eens.' },
  pt: { link: 'Reportar', button: 'Reportar', title: 'Reportar esta tradução', chatTitle: 'Reportar uma pergunta que o Profe não soube responder', question: 'A tua pergunta', when: 'Data', site: 'Site', note: 'Nota (opcional)', notePlaceholder: 'Que resposta esperavas?', send: 'Enviar', cancel: 'Cancelar', sent: 'Enviado', failed: 'Não foi possível enviar o reporte. Tenta de novo daqui a pouco.' },
};
for (const [code, table] of Object.entries(STRINGS)) {
  table.report = Object.fromEntries(Object.keys(REPORT_EN).map((key) => [key, { [code]: REPORT[code][key], en: REPORT_EN[key] }]));
}

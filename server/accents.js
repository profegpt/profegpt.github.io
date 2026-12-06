/**
 * Finding the word someone meant when they left the accents off.
 *
 * Students type *jamon*, and *jamón* is what the dictionary has. Neither the
 * RAE nor the Wiktionnaire will match without the accent, so a perfectly
 * ordinary vocabulary question came back as "not found" when the dictionary
 * knew the word all along.
 *
 * The rule is deliberately narrow. It only runs when the word as typed was
 * **not found at all**, and it only accepts a candidate that is the same word
 * once accents are stripped. So *bebe* is never quietly turned into *bebé* —
 * both are words, so the first lookup succeeds and this never runs — and
 * *jamon* is never turned into *jabón*, which is a different word rather than
 * the same one spelled carelessly.
 */

/** Lowercase, and with every diacritic removed. */
export const foldAccents = (text) => String(text ?? '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '');

/** Whether a word actually carries an accent, as opposed to merely differing in case. */
const hasDiacritic = (word) => foldAccents(word) !== String(word).toLowerCase();

/**
 * The candidate that is the typed word with its accents put back, or null.
 *
 * Case-insensitive, because a suggestion list will happily offer "Ecole"
 * alongside "école" and only one of them is the answer.
 */
export function accentedForm(typed, candidates) {
  const target = foldAccents(typed);
  if (!target) return null;

  return (candidates ?? [])
    .map((candidate) => String(candidate ?? '').trim())
    .find((candidate) => candidate
      && foldAccents(candidate) === target
      && hasDiacritic(candidate)) ?? null;
}

/**
 * The typed word with ñ for n, most likely first. To the RAE ñ is a letter of its own, so its suggestions never offer
 * niña for nina; these are the same word once accents are folded, so the narrow rule above still holds. A ñ almost
 * always stands between vowels (niña, mañana, año, montaña) and hardly ever starts a word, so an n between vowels is
 * tried first, then one after a vowel, the first letter last. Only a few are worth a lookup.
 */
export function eneVariants(typed, limit = 2) {
  const word = String(typed ?? '');
  const vowel = (ch) => /[aeiouáéíóúü]/.test(ch ?? '');
  const places = [];
  for (let i = word.indexOf('n'); i >= 0; i = word.indexOf('n', i + 1)) {
    places.push({ i, rank: vowel(word[i - 1]) && vowel(word[i + 1]) ? 0 : vowel(word[i - 1]) ? 1 : i === 0 ? 3 : 2 });
  }
  return places.sort((a, b) => a.rank - b.rank || a.i - b.i).slice(0, limit)
    .map(({ i }) => `${word.slice(0, i)}ñ${word.slice(i + 1)}`);
}

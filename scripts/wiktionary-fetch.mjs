// Wiktionary's entry for a word (kaikki.org extract), cached in .cache/kaikki-<code>/. Shared by the check scripts.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const LANGUAGES = { es: 'Spanish', fr: 'French', it: 'Italian', pt: 'Portuguese', de: 'German', nl: 'Dutch' };
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function cached(code, word) {
  const file = path.join(ROOT, '.cache', `kaikki-${code}`, `${word}.jsonl`);
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, 'utf8').trim();
  return text ? text.split('\n').map((line) => JSON.parse(line)) : [];
}

/** Download every word not yet cached, one at a time. */
export async function fetchAll(code, words) {
  const dir = path.join(ROOT, '.cache', `kaikki-${code}`);
  fs.mkdirSync(dir, { recursive: true });
  const missing = [];
  for (const word of words) {
    const file = path.join(dir, `${word}.jsonl`);
    if (fs.existsSync(file)) continue;
    const chars = [...word];
    const url = `https://kaikki.org/dictionary/${LANGUAGES[code]}/meaning/${encodeURIComponent(chars[0])}/${encodeURIComponent(chars.slice(0, 2).join(''))}/${encodeURIComponent(word)}.jsonl`;
    let done = false;
    for (const wait of [0, 3000, 10000]) {
      await pause(wait);
      try {
        const response = await fetch(url, { headers: { 'User-Agent': 'verb-table-check/1.0' } });
        if (response.status === 404) { fs.writeFileSync(file, ''); done = true; missing.push(word); break; }
        if (response.ok) { fs.writeFileSync(file, await response.text()); done = true; break; }
      } catch { /* retry */ }
    }
    if (!done) missing.push(word);
    await pause(250);
  }
  return missing;
}

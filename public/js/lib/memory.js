import { studyLang } from './study.js';

/**
 * What was last entered on each page, kept for the visit and separately for each language studied: going from the
 * translator to the dictionary and back finds the sentence and its translation still there, and the dictionary its
 * word, the conjugator its verb. Kept in sessionStorage, so it lasts as long as the tab and no longer.
 */
const key = (name) => `profegpt:memory:${studyLang()}:${name}`;

export function remember(name, value) {
  try { sessionStorage.setItem(key(name), JSON.stringify(value)); } catch { /* blocked: not kept */ }
}

export function recall(name) {
  try { return JSON.parse(sessionStorage.getItem(key(name))); } catch { return null; }
}

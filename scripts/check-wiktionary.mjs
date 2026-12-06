#!/usr/bin/env node
/**
 * Check every form Profe's six conjugation engines give against Wiktionary's tables (the kaikki.org extract).
 *
 *   node scripts/check-wiktionary.mjs            all six languages
 *   node scripts/check-wiktionary.mjs fr it      some of them
 *
 * Downloads each verb once into .cache/kaikki-<code>/ (gitignored), then compares every listed verb (COMMON_VERBS,
 * MODEL_VERBS, IRREGULARS) cell by cell: the simple tenses, the imperative, the infinitive, gerund and participles.
 * A compound tense is right when its auxiliary is the one Wiktionary gives the verb, the auxiliary's form is the one
 * Wiktionary gives the auxiliary verb in the matching simple tense, and the participle is right. A form passes when it
 * is one of Wiktionary's forms for the cell (case aside; accents count, save Italian's stress marks on inner vowels,
 * which standard spelling does not write). The differences go to .cache/wiktionary-report-<code>.json.
 *
 * Not part of `npm test`, which stays offline. Run it after any change to a conjugator or its verb data.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchAll, cached } from './wiktionary-fetch.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const has = (tags, ...want) => want.every((w) => tags.includes(w));
const lower = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
// Italian: Wiktionary marks the stress everywhere (pàrlo); spelling writes an accent only on a final vowel (parlò)
const italian = (s) => lower(s).split(' ').map((word) => {
  const plain = word.normalize('NFD');
  const last = plain.replace(/[̀́]/g, '').length;
  let out = ''; let count = 0;
  for (const ch of plain) {
    if (/[̀́]/.test(ch)) { if (count === last) out += ch; continue; }
    out += ch; count += 1;
  }
  return out.normalize('NFC');
}).join(' ');
// the person a form's tags name, as an index 0..5
function person(tags) {
  const n = tags.includes('plural') ? 3 : tags.includes('singular') ? 0 : null;
  const p = tags.includes('first-person') ? 0 : tags.includes('second-person') ? 1 : tags.includes('third-person') ? 2 : null;
  return n === null || p === null ? null : n + p;
}
// Italian: Wiktionary also marks stress on monosyllables (hò), which spelling writes only on a few (è, dà, può, più).
// A word matches when its letters do and any written final accent of a longer word, or of those few, is the same.
const ACCENTED_ONE = new Set(['è', 'dà', 'dì', 'là', 'lì', 'né', 'sé', 'sì', 'tè', 'ché', 'più', 'può', 'già', 'giù', 'ciò', 'piè']);
const bareIt = (s) => s.normalize('NFD').replace(/[\u0300\u0301]/g, '').normalize('NFC');
const looseItalian = (got, want) => {
  const g = got.split(' '); const w = want.split(' ');
  if (g.length !== w.length) return false;
  return w.every((word, i) => {
    if (bareIt(word) !== bareIt(g[i])) return false;
    const finalAccent = /[\u0300\u0301]$/.test(word.normalize('NFD'));
    const syllables = (bareIt(word).match(/[aeiou]+/g) || []).length;
    return !finalAccent || (syllables < 2 && !ACCENTED_ONE.has(word)) ? true : word === g[i];
  });
};
const agreement = (s) => s.replace(/\((?:e|a|s|e?s)\)/g, '').replace(/\/(?:a|e|as|es|i)\b/g, '');

/** Per language: the engine, the verbs, and where each of Wiktionary's tags goes in the engine's table. */
const LANGS = {
  es: {
    engine: 'conjugator.js', data: 'verbs.js', persons: ['yo', 'tu', 'el', 'nosotros', 'vosotros', 'ellos'],
    norm: lower,
    simple(t) {
      if (t.includes('vos-form') || t.includes('combined-form')) return null;
      if (has(t, 'indicative', 'present')) return 'indicativo.presente';
      if (has(t, 'indicative', 'imperfect')) return 'indicativo.imperfecto';
      if (has(t, 'indicative', 'preterite')) return 'indicativo.preterito';
      if (has(t, 'indicative', 'future')) return 'indicativo.futuro';
      if (has(t, 'indicative', 'conditional')) return 'indicativo.condicional';
      if (has(t, 'subjunctive', 'present')) return 'subjuntivo.presente';
      if (has(t, 'subjunctive', 'imperfect-se')) return 'subjuntivo.imperfectoSe';
      if (has(t, 'subjunctive', 'imperfect')) return 'subjuntivo.imperfectoRa';
      if (has(t, 'subjunctive', 'future')) return 'subjuntivo.futuro';
      return null;
    },
    formalSkip: true,
    imperative(t, p) {
      if (t.includes('vos-form') || t.includes('combined-form')) return null;
      const mood = t.includes('negative') ? 'negativo' : 'afirmativo';
      const key = { 1: 'tu', 3: 'nosotros', 4: 'vosotros' }[p] ?? (p === 2 && t.includes('formal') ? 'usted' : p === 5 && t.includes('formal') ? 'ustedes' : null);
      return key ? `imperativo.${mood}.${key}` : null;
    },
    strip: (s) => s.replace(/^no /, ''),
    nonfinite(t) {
      if (t.includes('combined-form')) return null;
      if (t.length === 1 && t[0] === 'infinitive') return 'formas.infinitivo';
      if (t.length === 1 && t[0] === 'gerund') return 'formas.gerundio';
      if (has(t, 'participle', 'past', 'masculine') && !t.includes('plural')) return 'formas.participio';
      return null;
    },
    participle: 'formas.participio',
    aux: () => 'haber',
    compounds: {
      'indicativo.preteritoPerfecto': 'indicativo.presente', 'indicativo.pluscuamperfecto': 'indicativo.imperfecto',
      'indicativo.preteritoAnterior': 'indicativo.preterito', 'indicativo.futuroPerfecto': 'indicativo.futuro',
      'indicativo.condicionalPerfecto': 'indicativo.condicional', 'subjuntivo.perfecto': 'subjuntivo.presente',
      'subjuntivo.pluscuamperfectoRa': 'subjuntivo.imperfectoRa', 'subjuntivo.pluscuamperfectoSe': 'subjuntivo.imperfectoSe',
      'subjuntivo.futuroPerfecto': 'subjuntivo.futuro',
    },
  },
  fr: {
    engine: 'conjugator-fr.js', data: 'verbs-fr.js', persons: ['je', 'tu', 'il', 'nous', 'vous', 'ils'],
    norm: lower,
    simple(t) {
      if (t.includes('multiword-construction')) return null;
      if (has(t, 'indicative', 'present')) return 'indicatif.present';
      if (has(t, 'indicative', 'imperfect')) return 'indicatif.imparfait';
      if (has(t, 'historic', 'past')) return 'indicatif.passeSimple';
      if (has(t, 'indicative', 'future')) return 'indicatif.futur';
      if (has(t, 'conditional')) return 'indicatif.conditionnel';
      if (has(t, 'subjunctive', 'present')) return 'subjonctif.present';
      if (has(t, 'subjunctive', 'imperfect')) return 'subjonctif.imparfait';
      return null;
    },
    imperative(t, p) {
      if (t.includes('multiword-construction')) return null;
      const key = { 1: 'tu', 3: 'nous', 4: 'vous' }[p];
      return key ? `imperatif.affirmatif.${key}` : null;
    },
    strip: (s) => s,
    nonfinite(t) {
      if (t.includes('multiword-construction')) return null;
      if (t.length === 1 && t[0] === 'infinitive') return 'formes.infinitif';
      if (has(t, 'participle', 'present')) return 'formes.participePresent';
      if (has(t, 'participle', 'past')) return 'formes.participePasse';
      return null;
    },
    participle: 'formes.participePasse',
    aux(entry) {
      const m = entry.forms.map((f) => f.form).join(' ').match(/of (avoir|être) \+ past participle/);
      return m ? m[1] : null;
    },
    compounds: {
      'indicatif.passeCompose': 'indicatif.present', 'indicatif.plusQueParfait': 'indicatif.imparfait',
      'indicatif.passeAnterieur': 'indicatif.passeSimple', 'indicatif.futurAnterieur': 'indicatif.futur',
      'indicatif.conditionnelPasse': 'indicatif.conditionnel', 'subjonctif.passe': 'subjonctif.present',
      'subjonctif.plusQueParfait': 'subjonctif.imparfait',
    },
  },
  it: {
    engine: 'conjugator-it.js', data: 'verbs-it.js', persons: ['io', 'tu', 'lui', 'noi', 'voi', 'loro'],
    norm: italian,
    loose: looseItalian,
    simple(t) {
      if (has(t, 'indicative', 'present')) return 'indicativo.presente';
      if (has(t, 'indicative', 'imperfect')) return 'indicativo.imperfetto';
      if (has(t, 'historic', 'past')) return 'indicativo.passatoRemoto';
      if (has(t, 'indicative', 'future')) return 'indicativo.futuro';
      if (has(t, 'conditional')) return 'indicativo.condizionale';
      if (has(t, 'subjunctive', 'present')) return 'congiuntivo.presente';
      if (has(t, 'subjunctive', 'imperfect')) return 'congiuntivo.imperfetto';
      return null;
    },
    imperative(t, p) {
      const mood = t.includes('negative') ? 'negativo' : 'affermativo';
      const key = { 1: 'tu', 3: 'noi', 4: 'voi' }[p] ?? (p === 2 ? 'lei' : null);
      return key ? `imperativo.${mood}.${key}` : null;
    },
    strip: (s) => s.replace(/^non /, ''),
    nonfinite(t) {
      if (t.length === 1 && t[0] === 'infinitive') return 'forme.infinito';
      if (t.length === 1 && t[0] === 'gerund') return 'forme.gerundio';
      if (has(t, 'participle', 'present')) return 'forme.participioPresente';
      if (has(t, 'participle', 'past')) return 'forme.participioPassato';
      return null;
    },
    participle: 'forme.participioPassato',
    aux(entry) {
      const forms = entry.forms.filter((f) => (f.tags || []).includes('auxiliary')).map((f) => italian(f.form));
      return forms.length ? forms : null;
    },
    compounds: {
      'indicativo.passatoProssimo': 'indicativo.presente', 'indicativo.trapassatoProssimo': 'indicativo.imperfetto',
      'indicativo.trapassatoRemoto': 'indicativo.passatoRemoto', 'indicativo.futuroAnteriore': 'indicativo.futuro',
      'indicativo.condizionalePassato': 'indicativo.condizionale', 'congiuntivo.passato': 'congiuntivo.presente',
      'congiuntivo.trapassato': 'congiuntivo.imperfetto',
    },
  },
  pt: {
    engine: 'conjugator-pt.js', data: 'verbs-pt.js', persons: ['eu', 'tu', 'ele', 'nos', 'vos', 'eles'],
    norm: lower,
    simple(t) {
      if (has(t, 'personal', 'infinitive')) return 'infinitivo.pessoal';
      if (has(t, 'indicative', 'present')) return 'indicativo.presente';
      if (has(t, 'indicative', 'preterite')) return 'indicativo.preteritoPerfeito';
      if (has(t, 'indicative', 'imperfect')) return 'indicativo.preteritoImperfeito';
      if (has(t, 'indicative', 'pluperfect')) return 'indicativo.maisQuePerfeito';
      if (has(t, 'indicative', 'future')) return 'indicativo.futuro';
      if (has(t, 'conditional')) return 'indicativo.condicional';
      if (has(t, 'subjunctive', 'present')) return 'conjuntivo.presente';
      if (has(t, 'subjunctive', 'imperfect')) return 'conjuntivo.imperfeito';
      if (has(t, 'subjunctive', 'future')) return 'conjuntivo.futuro';
      return null;
    },
    imperative(t, p) {
      const mood = t.includes('negative') ? 'negativo' : 'afirmativo';
      const key = ['', 'tu', 'voce', 'nos', 'vos', 'voces'][p];
      return key ? `imperativo.${mood}.${key}` : null;
    },
    strip: (s) => s.replace(/^não /, ''),
    nonfinite(t) {
      if (t.length === 1 && t[0] === 'infinitive') return 'formas.infinitivo';
      if (t.length === 1 && t[0] === 'gerund') return 'formas.gerundio';
      if (has(t, 'participle', 'past', 'masculine') && !t.includes('plural')) return 'formas.participio';
      return null;
    },
    participle: 'formas.participio',
    aux: () => 'ter',
    compounds: {
      'indicativo.perfeitoComposto': 'indicativo.presente', 'indicativo.maisQuePerfeitoComposto': 'indicativo.preteritoImperfeito',
      'indicativo.futuroComposto': 'indicativo.futuro', 'indicativo.condicionalComposto': 'indicativo.condicional',
      'conjuntivo.perfeito': 'conjuntivo.presente', 'conjuntivo.maisQuePerfeito': 'conjuntivo.imperfeito',
      'conjuntivo.futuroComposto': 'conjuntivo.futuro',
    },
  },
  de: {
    engine: 'conjugator-de.js', data: 'verbs-de.js', persons: ['ich', 'du', 'er', 'wir', 'ihr', 'sie'],
    norm: lower,
    simple(t) {
      const multi = t.includes('multiword-construction');
      if (multi) {
        if (t.includes('future-ii')) return t.includes('indicative') ? 'indikativ.futur2' : null;
        if (t.includes('future-i')) return t.includes('indicative') ? 'indikativ.futur1' : t.includes('subjunctive-ii') ? 'konjunktiv.wuerde' : null;
        if (has(t, 'indicative', 'perfect')) return 'indikativ.perfekt';
        if (has(t, 'indicative', 'pluperfect')) return 'indikativ.plusquamperfekt';
        if (has(t, 'subjunctive', 'perfect')) return 'konjunktiv.konjunktiv1Perfekt';
        if (has(t, 'subjunctive', 'pluperfect')) return 'konjunktiv.konjunktiv2Plusquamperfekt';
        return null;
      }
      if (has(t, 'indicative', 'present')) return 'indikativ.praesens';
      if (has(t, 'indicative', 'preterite')) return 'indikativ.praeteritum';
      if (t.includes('subjunctive-i')) return 'konjunktiv.konjunktiv1';
      if (t.includes('subjunctive-ii')) return 'konjunktiv.konjunktiv2';
      return null;
    },
    imperative(t, p) {
      const key = { 1: 'du', 4: 'ihr' }[p];
      return key ? `imperativ.affirmativ.${key}` : null;
    },
    strip: (s) => s,
    nonfinite(t) {
      if (t.length === 1 && t[0] === 'infinitive') return 'formen.infinitiv';
      if (has(t, 'participle', 'present')) return 'formen.partizip1';
      if (has(t, 'participle', 'past')) return 'formen.partizip2';
      return null;
    },
  },
  nl: {
    engine: 'conjugator-nl.js', data: 'verbs-nl.js', persons: ['ik', 'jij', 'hij', 'wij', 'jullie', 'zij'],
    norm: lower,
    simple(t) {
      if (t.some((x) => /archaic|Flanders|colloquial|formal|majestic|dialectal/.test(x))) return null;
      if (t.includes('subjunctive') || t.includes('imperative')) return null;
      if (t.includes('present')) return 'indicatief.ott';
      if (t.includes('past') && !t.includes('participle')) return 'indicatief.ovt';
      return null;
    },
    // Dutch lists one plural form for wij, jullie and zij
    pluralAll: true,
    imperative(t) {
      if (t.some((x) => /archaic/.test(x)) || !has(t, 'imperative', 'singular')) return null;
      return 'imperatief.bevestigend.jij';
    },
    strip: (s) => s,
    nonfinite(t) {
      if (t.length === 1 && t[0] === 'infinitive') return 'vormen.infinitief';
      if (has(t, 'participle', 'present')) return 'vormen.tegenwoordigDeelwoord';
      if (has(t, 'participle', 'past')) return 'vormen.voltooidDeelwoord';
      return null;
    },
  },
};

const get = (table, key) => key.split('.').reduce((node, part) => node?.[part], table);

async function check(code) {
  const L = LANGS[code];
  const engine = await import(path.join(ROOT, 'public/js/lib', L.engine));
  const data = await import(path.join(ROOT, 'public/js/data', L.data));
  const verbs = new Set([
    ...data.COMMON_VERBS.map(([verb]) => verb),
    ...Object.values(data.MODEL_VERBS ?? {}).map((model) => (typeof model === 'string' ? model : model?.verb)).filter(Boolean),
    ...Object.keys(data.IRREGULARS ?? {}),
  ].map((v) => String(v).trim()).filter((v) => !/\s/.test(v)));
  const auxVerbs = { es: ['haber'], fr: ['avoir', 'être'], it: ['avere', 'essere'], pt: ['ter'], de: [], nl: [] }[code];
  const missing = await fetchAll(code, [...verbs, ...auxVerbs]);
  const entryOf = (verb) => {
    const all = (cached(code, verb) ?? []).filter((e) => e.pos === 'verb' && e.forms?.some((f) => (f.tags || []).includes('inflection-template')));
    return all.find((e) => e.forms.some((f) => (f.tags || []).length === 1 && f.tags[0] === 'infinitive' && L.norm(f.form) === L.norm(verb))) ?? all[0] ?? null;
  };
  // Wiktionary's simple forms of a verb, by engine cell
  let reflexive = false;
  const reference = (entry) => {
    const ref = new Map();
    const add = (key, form) => { if (!form || form === '-' || !key) return; (ref.get(key) ?? ref.set(key, new Set()).get(key)).add(L.norm(form)); };
    for (const f of entry.forms) {
      const t = f.tags || [];
      if (t.includes('table-tags') || t.includes('inflection-template') || t.includes('canonical')) continue;
      if (t.includes('imperative')) {
        const p = person(t) ?? (code === 'nl' ? 1 : null);
        if (p === null) continue;
        add(L.imperative(t, p), L.strip(L.norm(f.form)));
        continue;
      }
      const tense = L.simple(t);
      if (tense) {
        if (L.pluralAll && t.includes('plural') && person(t) === null) { for (const p of [3, 4, 5]) add(`${tense}.${L.persons[p]}`, f.form); continue; }
        const p = person(t);
        if (p === null) continue;
        if (L.formalSkip && t.includes('formal')) continue;
        add(`${tense}.${L.persons[p]}`, f.form);
        continue;
      }
      const key = L.nonfinite(t);
      add(key, key && reflexive && key !== `${L.nonfiniteRoot ?? 'forme'}.infinito` && !/gerundio/.test(key) ? f.form.replace(/si$/, '') : f.form);
    }
    return ref;
  };
  const auxRefs = Object.fromEntries(auxVerbs.map((a) => [a, entryOf(a) ? reference(entryOf(a)) : null]));

  const stats = { cells: 0, agree: 0 };
  const report = [];
  for (const verb of verbs) {
    const result = engine.conjugate(verb);
    const entry = entryOf(verb);
    if (!result?.ok) { report.push({ verb, problems: [`engine refused: ${result?.error}`] }); continue; }
    if (!entry) { report.push({ verb, problems: ['no Wiktionary table'] }); continue; }
    reflexive = code === 'it' && /rsi$/.test(verb);
    const ref = reference(entry);
    const problems = [];
    for (const [key, forms] of ref) {
      const got = get(result.table, key);
      stats.cells += 1;
      if (got == null || got === '') { problems.push(`${key}: missing (Wiktionary ${[...forms].join(' / ')})`); continue; }
      const fits = (one) => forms.has(one) || (L.loose && [...forms].some((form) => L.loose(one, form)));
      const mine = L.norm(L.strip(String(got)));
      if (fits(mine) || mine.split(' / ').every(fits)) stats.agree += 1;
      else problems.push(`${key}: Profe "${got}", Wiktionary ${[...forms].join(' / ')}`);
    }
    // compound tenses: the right auxiliary, its right form, the right participle
    if (L.compounds) {
      const wanted = L.aux(entry);
      const wantedList = Array.isArray(wanted) ? wanted.map((x) => bareIt(x)) : wanted ? [wanted] : null;
      const participles = L.norm(get(result.table, L.participle)).split(' / ');
      const participle = participles[0];
      for (const [tense, auxTense] of Object.entries(L.compounds)) {
        L.persons.forEach((p) => {
          const cell = get(result.table, `${tense}.${p}`);
          if (!cell) return;
          stats.cells += 1;
          const words = L.norm(agreement(String(cell))).split(' ');
          const part = words.pop();
          const auxForm = words.join(' ').replace(/^(?:mi|ti|si|ci|vi|me|te|se|nos|os) /, '');
          const used = auxVerbs.find((a) => { const set = auxRefs[a]?.get(`${auxTense}.${p}`); return set && (set.has(auxForm) || (L.loose && [...set].some((form) => L.loose(auxForm, form)))); });
          const okAux = used && (!wantedList || wantedList.includes(used));
          const partBase = part.replace(/i$/, 'o').replace(/e$/, code === 'it' ? 'a' : 'e');
          const okPart = participles.includes(part) || part === participle || partBase === participle || part.replace(/s$/, '') === participle
            || (code === 'it' && [participle.replace(/o$/, 'a'), participle.replace(/o$/, 'i'), participle.replace(/o$/, 'e')].includes(part));
          if (okAux && okPart) stats.agree += 1;
          else problems.push(`${tense}.${p}: Profe "${cell}"${!okAux ? ` (auxiliary should be ${wantedList?.join(' or ') ?? '?'}${used ? `, not ${used}` : ''})` : ''}${!okPart ? ` (participle ${participle})` : ''}`);
        });
      }
    }
    if (problems.length) report.push({ verb, problems });
  }
  fs.writeFileSync(path.join(ROOT, '.cache', `wiktionary-report-${code}.json`), JSON.stringify({ stats, missing, report }, null, 1));
  console.log(`${code}: ${verbs.size} verbs, ${stats.agree} of ${stats.cells} cells agree, ${report.length} verbs with a difference${missing.length ? `, not on Wiktionary: ${missing.join(' ')}` : ''}`);
}

for (const code of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LANGS)) await check(code);

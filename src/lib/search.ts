// Site search matching (docs/superpowers/specs/2026-12-18-site-search-design.md). Pure functions, shared by
// the nav search script (components/Search.astro) and tests/search.test.ts. Erasable TS only: node --test runs it.

export type SearchEntry = { url: string; section: string; title: string; tags: string[]; text: string };
export type SearchHit = {
  entry: SearchEntry;
  score: number;
  snippet: { before: string; match: string; after: string } | null;
};

/** Recruiter-facing synonym groups; any member finds the others. Written already normalized. */
export const SYNONYMS: string[][] = [
  ['ml', 'machine learning'],
  ['ai', 'artificial intelligence', 'llm', 'llms', 'genai', 'generative ai'],
  ['js', 'javascript'],
  ['ts', 'typescript'],
  ['aws', 'amazon web services'],
  ['k8s', 'kubernetes'],
  ['ci cd', 'ci', 'continuous integration', 'continuous delivery'],
  ['distributed systems', 'distributed system'],
  ['api', 'apis', 'rest', 'rest apis'],
  ['nlp', 'natural language processing'],
  ['db', 'database', 'databases'],
];

const SNIPPET = 60;
const MIN_TERM = 2;

/** Lowercase, no diacritics; only a-z 0-9 + # and in-word dots survive, as single-spaced words. */
export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, ' ')
    .replace(/(^|[^a-z0-9])\.+|\.+(?=[^a-z0-9]|$)/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

const groupOf = new Map<string, string[]>();
for (const g of SYNONYMS) for (const alt of g) groupOf.set(alt, g);
const phrases = SYNONYMS.flat()
  .filter((a) => a.includes(' '))
  .sort((a, b) => b.length - a.length);

/** Query → terms, each a list of alternatives. Known multi-word phrases stay whole. */
function terms(query: string): string[][] {
  let q = ` ${normalize(query)} `;
  const found: string[] = [];
  for (const p of phrases) {
    if (q.includes(` ${p} `)) {
      found.push(p);
      q = q.replace(` ${p} `, ' ');
    }
  }
  const words = q.split(' ').filter((w) => w.length >= MIN_TERM);
  return [...found, ...words].map((t) => groupOf.get(t) ?? [t]);
}

/** Does any alternative start a word (or, for a phrase, a run of words) in the normalized field? */
const hits = (field: string, alts: string[]) => alts.some((a) => ` ${field}`.includes(` ${a}`));

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function snippet(text: string, alts: string[]): SearchHit['snippet'] {
  for (const a of alts) {
    const pattern = a.split(' ').map(escape).join('[^\\p{L}\\p{N}]+');
    const m = new RegExp(`(?<![\\p{L}\\p{N}])${pattern}[\\p{L}\\p{N}]*`, 'iu').exec(text);
    if (!m) continue;
    const start = m.index;
    const end = start + m[0].length;
    const before = start > SNIPPET ? `…${text.slice(start - (SNIPPET - 1), start)}` : text.slice(0, start);
    const after = text.length - end > SNIPPET ? `${text.slice(end, end + SNIPPET - 1)}…` : text.slice(end);
    return { before, match: m[0], after };
  }
  return null;
}

type Prepared = { title: string; tags: string; text: string };
const cache = new WeakMap<SearchEntry, Prepared>();
function prepared(e: SearchEntry): Prepared {
  let p = cache.get(e);
  if (!p) {
    p = { title: normalize(e.title), tags: normalize(e.tags.join(' , ')), text: normalize(e.text) };
    cache.set(e, p);
  }
  return p;
}

/** Entries where every term matches; title 10, tag 6, text 1 per term. Ties keep index order. */
export function search(index: SearchEntry[], query: string, limit = 8): SearchHit[] {
  const ts = terms(query);
  if (ts.length === 0) return [];
  const out: SearchHit[] = [];
  for (const entry of index) {
    const p = prepared(entry);
    let score = 0;
    let textAlts: string[] | null = null;
    for (const alts of ts) {
      const s = (hits(p.title, alts) ? 10 : 0) + (hits(p.tags, alts) ? 6 : 0) + (hits(p.text, alts) ? 1 : 0);
      if (s === 0) {
        score = 0;
        break;
      }
      if (!textAlts && hits(p.text, alts)) textAlts = alts;
      score += s;
    }
    if (score > 0) out.push({ entry, score, snippet: textAlts ? snippet(entry.text, textAlts) : null });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}

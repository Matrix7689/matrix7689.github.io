import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, search, type SearchEntry } from '../src/lib/search.ts';

const ix: SearchEntry[] = [
  { url: '/#exp-a', section: '~/experience', title: 'Software Engineer · Amazon', tags: ['Java'], text: 'Built a distributed cache with machine learning based eviction in C++.' },
  { url: '/projects/ml/', section: '/projects/ml', title: 'Recommender', tags: ['ML', 'Python'], text: 'A model that ranks items.' },
  { url: '/projects/ts/', section: '/projects/ts', title: 'Planner app', tags: ['TypeScript', 'C#'], text: 'Tasks and notes, written in TypeScript.' },
  { url: '/blog/x/', section: '/blog/x', title: 'Notes on caching', tags: [], text: 'Caching patterns for carts.' },
];
const urls = (q: string) => search(ix, q).map((h) => h.entry.url);

test('normalize keeps symbols that matter', () => {
  assert.equal(normalize('Node.js, C++ & C#!'), 'node.js c++ c#');
});
test('short or blank queries return nothing', () => {
  assert.deepEqual(search(ix, 'a'), []);
  assert.deepEqual(search(ix, '   '), []);
});
test('every term must match', () => {
  assert.deepEqual(search(ix, 'kafka zebra'), []);
  assert.deepEqual(search(ix, 'cache zebra'), []);
});
test('synonyms work both ways', () => {
  assert.ok(urls('ml').includes('/#exp-a'));
  assert.ok(urls('machine learning').includes('/projects/ml/'));
});
test('c++ matches C++ but not C#', () => {
  assert.deepEqual(urls('c++'), ['/#exp-a']);
  assert.deepEqual(urls('c#'), ['/projects/ts/']);
});
test('title match ranks above body-only match', () => {
  assert.deepEqual(urls('caching'), ['/blog/x/']);
  const hits = urls('cach');
  assert.equal(hits[0], '/blog/x/');
  assert.ok(hits.includes('/#exp-a'));
});
test('word-prefix matching', () => {
  assert.ok(urls('type').includes('/projects/ts/'));
  assert.ok(!urls('ype').includes('/projects/ts/'));
});
test('snippet keeps original case and is bounded', () => {
  const long = { ...ix[3]!, text: 'x'.repeat(200) + ' Caching patterns ' + 'y'.repeat(200) };
  const [hit] = search([long], 'caching');
  assert.ok(hit?.snippet);
  assert.equal(hit.snippet.match, 'Caching');
  assert.ok(hit.snippet.before.length <= 60 && hit.snippet.after.length <= 60);
});
test('limit caps results', () => {
  assert.equal(search(ix, 'e', 2).length, 0);
  assert.ok(search(ix, 'ca', 1).length <= 1);
});

// Final review: short terms and synonyms match whole words only (no "ci" → "Circle", no "api" → "rest" as in sleep).
const noisy: SearchEntry[] = [
  { url: '/a/', section: 'a', title: 'Gaming', tags: [], text: 'Partnerships with Circle Gaming. Get some rest after work.' },
  { url: '/b/', section: 'b', title: 'Service', tags: [], text: 'Designed REST APIs and a CI pipeline.' },
];
const noisyUrls = (q: string) => search(noisy, q).map((h) => h.entry.url);
test('short typed terms match whole words only', () => {
  assert.deepEqual(noisyUrls('ci'), ['/b/']);
  assert.deepEqual(noisyUrls('ga'), []);
  assert.deepEqual(noisyUrls('gam'), ['/a/']);
});
test('synonyms match whole words only', () => {
  assert.deepEqual(noisyUrls('api'), ['/b/']);
  assert.deepEqual(noisyUrls('continuous integration'), ['/b/']);
});
test('no limit returns every hit', () => {
  assert.equal(search(noisy, 'service', Infinity).length, 1);
});

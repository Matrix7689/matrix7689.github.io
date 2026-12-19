// Checks the built search index (dist/search.json) against the built pages. Runs after `astro build`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const file = `${DIST}search.json`;

test('search index matches the built pages', { skip: !existsSync(DIST) && 'dist/ missing: run astro build first' }, () => {
  assert.ok(existsSync(file), 'dist/search.json is missing');
  assert.ok(statSync(file).size < 60 * 1024, 'search.json should stay under 60 KB');
  const index = JSON.parse(readFileSync(file, 'utf8'));
  assert.ok(Array.isArray(index) && index.length > 0);
  for (const e of index) {
    for (const k of ['url', 'section', 'title', 'text']) assert.equal(typeof e[k], 'string', `${e.url}: ${k}`);
    assert.ok(Array.isArray(e.tags), `${e.url}: tags`);
    assert.ok(!e.url.includes('level-design'), `${e.url}: map pages are not indexed`);
    const [path, anchor] = e.url.split('#');
    const html = readFileSync(`${DIST}${path.replace(/^\//, '')}index.html`, 'utf8');
    if (anchor) assert.ok(html.includes(`id="${anchor}"`), `${e.url}: no element with that id`);
    assert.ok(!/\*\*|\]\(|```/.test(e.text), `${e.url}: Markdown left in text`);
  }
  for (const prefix of ['/#exp-', '/about/#', '/projects/', '/blog/']) {
    assert.ok(index.some((e) => e.url.startsWith(prefix)), `no entry under ${prefix}`);
  }
});

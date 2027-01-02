import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pathSegments } from '../src/lib/breadcrumbs.ts';

test('home is just ~, the current page', () => {
  assert.deepEqual(pathSegments('/'), [{ text: '~', href: '/', current: true }]);
});

test('a map page: every segment links, the last is current', () => {
  assert.deepEqual(pathSegments('/projects/level-design/awp_lego/'), [
    { text: '~', href: '/', current: false },
    { text: 'projects', href: '/projects/', current: false },
    { text: 'level-design', href: '/projects/level-design/', current: false },
    { text: 'awp_lego', href: '/projects/level-design/awp_lego/', current: true },
  ]);
});

test('/blog/tags/ has no page, so "tags" is plain text', () => {
  assert.deepEqual(pathSegments('/blog/tags/ai/')[2], { text: 'tags', href: null, current: false });
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitSections, placeShots } from '../src/lib/sections.ts';

const html = '<p>Intro.</p>\n<h2 id="features">Features</h2>\n<ul><li>a</li></ul>\n<h2 id="phone-view">Phone view</h2>\n<p>b</p>';

test('splitSections: the text before the first h2, then one part per h2 with its heading text', () => {
  assert.deepEqual(splitSections(html), [
    { heading: null, html: '<p>Intro.</p>\n' },
    { heading: 'Features', html: '<h2 id="features">Features</h2>\n<ul><li>a</li></ul>\n' },
    { heading: 'Phone view', html: '<h2 id="phone-view">Phone view</h2>\n<p>b</p>' },
  ]);
});

test('splitSections: heading text is decoded and stripped of inner tags', () => {
  assert.equal(splitSections('<h2 id="x">Data &amp; <code>backups</code></h2>')[0]?.heading, 'Data & backups');
});

test('placeShots: "top" goes before the text, a heading after its section, in content order', () => {
  const shots = [
    { id: 'a', after: 'top' },
    { id: 'b', after: 'Phone view' },
    { id: 'c', after: 'Features' },
    { id: 'd', after: 'Phone view' },
  ];
  const { top, bySection, rest } = placeShots(splitSections(html), shots);
  assert.deepEqual(top.map((s) => s.id), ['a']);
  assert.deepEqual(bySection.map((g) => g.map((s) => s.id)), [[], ['c'], ['b', 'd']]);
  assert.deepEqual(rest, []);
});

test('placeShots: shots without `after` are left for the end gallery', () => {
  const { rest } = placeShots(splitSections(html), [{ id: 'x' }, { id: 'y', after: 'Features' }]);
  assert.deepEqual(rest.map((s) => s.id), ['x']);
});

test('placeShots: an `after` naming no heading throws, so a typo fails the build', () => {
  assert.throws(() => placeShots(splitSections(html), [{ after: 'Featurez' }]), /Featurez/);
});

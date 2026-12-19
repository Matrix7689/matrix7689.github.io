import { test } from 'node:test';
import assert from 'node:assert/strict';
import { breadcrumbTrail, breadcrumbJsonLd } from '../src/lib/breadcrumbs.ts';

test('home page has no trail', () => {
  assert.deepEqual(breadcrumbTrail('/', 'Jay Parekh · Software Engineer'), []);
});

test('top-level page: Home then the page, name from the title before " · "', () => {
  assert.deepEqual(breadcrumbTrail('/about/', 'About · Jay Parekh'), [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about/' },
  ]);
});

test('map page: section names for the parents, page title last', () => {
  assert.deepEqual(breadcrumbTrail('/projects/level-design/awp_lego/', 'awp_lego · Level design · Jay Parekh'), [
    { name: 'Home', path: '/' },
    { name: 'Projects', path: '/projects/' },
    { name: 'Level design', path: '/projects/level-design/' },
    { name: 'awp_lego', path: '/projects/level-design/awp_lego/' },
  ]);
});

test('tag page skips /blog/tags/, which has no page', () => {
  assert.deepEqual(
    breadcrumbTrail('/blog/tags/ai/', 'Posts tagged ai · Jay Parekh').map((c) => c.path),
    ['/', '/blog/', '/blog/tags/ai/'],
  );
});

test('a title with no " · " is used whole', () => {
  assert.equal(breadcrumbTrail('/blog/my-post/', 'My post: a story').at(-1)?.name, 'My post: a story');
});

test('JSON-LD: BreadcrumbList with 1-based positions and absolute URLs', () => {
  const site = new URL('https://matrix7689.github.io');
  assert.deepEqual(breadcrumbJsonLd(breadcrumbTrail('/blog/x/', 'X · Jay Parekh'), site), {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://matrix7689.github.io/' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://matrix7689.github.io/blog/' },
      { '@type': 'ListItem', position: 3, name: 'X', item: 'https://matrix7689.github.io/blog/x/' },
    ],
  });
});

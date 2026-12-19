// SEO checks on dist/ (SPEC Stage 9 acceptance criteria). Run after a build; part of `npm run check:html`.
// Every indexable page: a unique <title>, a unique meta description (1-155 chars), an absolute canonical
// (same-site ones end in "/"), an absolute og:image, and exactly one <h1>. The 404 page has no canonical.
// sitemap-0.xml lists every indexable page and nothing else.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const SITE = (process.env.SITE_URL ?? 'https://matrix7689.github.io').replace(/\/$/, '');
// Not indexed: the styleguide (and the fixture pages under it), the 404 page and the works-2.html redirect stub.
const EXCLUDED = (path) => path.startsWith('_styleguide/') || path === 'works-2.html';
// Indexable but left out of the sitemap: the blog tag pages.
const NOT_IN_SITEMAP = (url) => url.includes('/blog/tags/');

const pages = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name.endsWith('.html')) pages.push(relative(DIST, full).split(sep).join('/'));
  }
};
walk(DIST);

const errors = [];
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attr = (html, re) => {
  const m = html.match(re);
  return m ? decode(m[1]) : null;
};
const seen = { title: new Map(), description: new Map() };
const indexable = [];
const crumbPages = [];

for (const path of pages.sort()) {
  if (EXCLUDED(path)) continue;
  const html = readFileSync(join(DIST, path), 'utf8');
  const fail = (msg) => errors.push(`${path}: ${msg}`);
  const is404 = path === '404.html';
  if (!is404) indexable.push(`${SITE}/${path.replace(/index\.html$/, '')}`);

  const title = attr(html, /<title>([^<]*)<\/title>/);
  const description = attr(html, /<meta name="description" content="([^"]*)"/);
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  const ogImage = attr(html, /<meta property="og:image" content="([^"]*)"/);
  const h1s = (html.match(/<h1[\s>]/g) ?? []).length;

  if (!title) fail('no <title>');
  if (!description) fail('no meta description');
  else if (description.length > 155) fail(`meta description is ${description.length} chars (max 155)`);
  for (const [key, value] of [['title', title], ['description', description]]) {
    if (!value) continue;
    if (seen[key].has(value)) fail(`${key} duplicates ${seen[key].get(value)}`);
    else seen[key].set(value, path);
  }
  if (is404) {
    if (canonical) fail('the 404 page must not have a canonical (it is served at any URL)');
  } else if (!canonical || !/^https:\/\//.test(canonical)) fail(`canonical is not absolute: ${canonical}`);
  else if (canonical.startsWith(SITE) && !canonical.endsWith('/')) fail(`canonical has no trailing slash: ${canonical}`);
  if (!ogImage || !/^https:\/\//.test(ogImage)) fail(`og:image is not absolute: ${ogImage}`);
  if (h1s !== 1) fail(`${h1s} <h1> elements (want 1)`);
  if (!is404) crumbPages.push([path, html]);
}

// Breadcrumbs: every indexable page but home has one BreadcrumbList; it starts at home, ends at the page
// itself, and every crumb is a built page.
const pageUrls = new Set(indexable);
let crumbsOk = 0;
for (const [path, html] of crumbPages) {
  const fail = (msg) => errors.push(`${path}: ${msg}`);
  const self = `${SITE}/${path.replace(/index\.html$/, '')}`;
  const lists = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
    .map((m) => JSON.parse(m[1]))
    .filter((d) => d['@type'] === 'BreadcrumbList');
  if (self === `${SITE}/`) {
    if (lists.length) fail('the home page must not have a BreadcrumbList');
    continue;
  }
  if (lists.length !== 1) { fail(`${lists.length} BreadcrumbList blocks (want 1)`); continue; }
  const items = lists[0].itemListElement;
  if (items[0]?.item !== `${SITE}/`) fail('breadcrumbs do not start at the home page');
  if (items.at(-1)?.item !== self) fail(`breadcrumbs end at ${items.at(-1)?.item}, not this page`);
  items.forEach((it, i) => {
    if (it.position !== i + 1) fail(`breadcrumb ${i + 1} has position ${it.position}`);
    if (!it.name) fail(`breadcrumb ${i + 1} has no name`);
    if (!pageUrls.has(it.item)) fail(`breadcrumb ${it.item} is not a built page`);
  });
  crumbsOk++;
}

// Sitemap: exactly the indexable pages.
const sitemapFile = join(DIST, 'sitemap-0.xml');
if (!existsSync(join(DIST, 'sitemap-index.xml')) || !existsSync(sitemapFile)) errors.push('sitemap-index.xml or sitemap-0.xml is missing');
else {
  const listed = new Set([...readFileSync(sitemapFile, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  const wanted = new Set(indexable.filter((url) => !NOT_IN_SITEMAP(url)));
  for (const url of wanted) if (!listed.has(url)) errors.push(`sitemap: missing ${url}`);
  for (const url of listed) if (!wanted.has(url)) errors.push(`sitemap: lists ${url}, which is not an indexable page`);
}
if (!existsSync(join(DIST, 'robots.txt'))) errors.push('robots.txt is missing');

if (errors.length) {
  console.error(`SEO check: ${errors.length} problem(s)\n  ${errors.join('\n  ')}`);
  process.exitCode = 1;
} else console.log(`SEO check: ${indexable.length + 1} pages ok (titles, descriptions, canonicals, og:image, one h1); sitemap lists all ${indexable.filter((url) => !NOT_IN_SITEMAP(url)).length} indexable pages outside /blog/tags/; ${crumbsOk} pages have valid breadcrumbs`);

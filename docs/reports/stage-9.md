# Stage 9 report: SEO, feeds and metadata

Date: Dec 16, 2026 · Branch: `master` (local commit, not pushed) · Status: **waiting at the human checkpoint**

Jay asked for the sitemap, then for the site to be "SEO friendly". That is this stage's tasks 1–4 and 6. Task 5 (the
manual accessibility sweep) was not redone by hand: Lighthouse accessibility is 100 on every audited URL (below).

## What changed

### Metadata on every page (`src/components/Seo.astro`, used by `src/layouts/Base.astro`)
- `<title>` and meta description (as before), canonical, RSS `alternate` link, `theme-color` for light and dark.
- Open Graph: `og:type` (`article` on posts, `website` elsewhere), `og:site_name`, `og:title`, `og:description`,
  `og:url` (the page's own address), `og:image` (absolute, `/og/default.png`, with width, height and alt), `og:locale`.
  Posts also get `article:published_time` and `article:modified_time`.
- Twitter: `summary_large_image`, `twitter:site` and `twitter:creator` (`@jayp_or_jp`, from `SITE.links.x`).
- The 404 page has no canonical now: it is served at any missing URL, so `https://…/404/` was wrong.

### Structured data (JSON-LD)
- `Person` on home and `/about/` (`src/lib/person.ts`; it was inline on home only). Adds `image`.
- `BlogPosting` on each post: headline, description, datePublished, dateModified, author, url, image, keywords,
  `mainEntityOfPage` = the canonical (Medium for the 3 cross-posts, D6), `sameAs` = the Medium URL.

### Sitemap and robots.txt
- `@astrojs/sitemap` 3.7.8: `sitemap-index.xml` → `sitemap-0.xml`, 67 URLs. Excluded: `/_styleguide/` (and the fixture
  pages under it), `/404`, `/works-2.html`. Drafts never get a production page, so they are never listed.
- `robots.txt`: `Allow: /`, `Disallow: /_styleguide/`, `Sitemap: https://matrix7689.github.io/sitemap-index.xml`.

### Default social image (`npm run og:default`, `scripts/og-default.mjs`)
- `src/assets/og/default.svg` → `public/og/default.png`: 1200×630, **6.9 KB** (cap 60 KB). Black, the footer's `JP`
  block-letter wordmark, "Jay Parekh" in bold and "Software Engineer · Amazon · Seattle" (the home tags) in grey.
- Text is outlined from Geist Mono with `harfbuzzjs` (now pinned as a direct dev dependency), so the SVG has only
  shapes and no font dependency. Name and tags are read from `site.config.ts` and `pages.ts`.

### Descriptions (proposed, for Jay to approve)
| Page | Before | After |
|---|---|---|
| `/` | Portfolio and blog of Jay Parekh, software engineer. | Jay Parekh, software engineer on Amazon's Shopping Cart team in Seattle. Experience, projects, blog posts on software engineering and a map design archive. |
| `/blog/` | Posts by Jay Parekh on software engineering. | Blog posts by Jay Parekh, software engineer at Amazon, on software engineering, working with AI, critical thinking and handling burnout. |
| `/projects/` | Software projects by Jay Parekh, plus an archive of his level designs. | Software projects by Jay Parekh, software engineer at Amazon: web apps, an Android game and AI agents, plus an archive of his Counter-Strike maps. |

All other titles and descriptions are unchanged; every one is unique and ≤ 155 characters.

### Checks
- `scripts/check-seo.mjs` (`npm run check:seo`, and part of `npm run check:html`, so `verify` runs it): every page has
  a unique title, a unique description ≤ 155 chars, an absolute canonical (same-site ones end in `/`; none on 404), an
  absolute `og:image` and exactly one `<h1>`; the sitemap lists exactly the indexable pages; `robots.txt` exists.
  Tested to fail on a wrong `SITE_URL` and on a page with two `<h1>`.

### Other
- Overplanner: the two `NEEDS INPUT` markers (public repo, vibe-coded disclosure) are removed; the December 2026 resume
  confirms both. 9 → 7 markers.

## Verification

### `npm run verify`: exit 0
```
- 0 errors / 0 warnings / 0 hints
/   12.4 KB html  6.9 KB css  1.0 KB js  16.9 KB initial (<50)
all budgets pass, 0 third-party references
0 raw originals in dist/, 0 GIFs, every image ≤ 450 KB
SEO check: 68 pages ok (titles, descriptions, canonicals, og:image, one h1); sitemap lists all 67 indexable pages
internal link check: 70 seed pages, 1984 ok, 0 broken, 605 skipped
```

### `npm run lhci`: all assertions pass (14 URLs, 3 runs each)
```
Checking assertions against 14 URL(s), 42 total run(s)
lowest across 42 runs: performance 100, accessibility 100, best-practices 100, seo 100
```

### Acceptance criteria
- Unique title, description, canonical, og:image and one h1 on every page: **pass** (`check-seo.mjs`).
- `sitemap-index.xml` lists all public pages and none of the excluded ones: **pass** (67 URLs).
- Lighthouse SEO = 100 and Accessibility ≥ 95 on all audited URLs: **pass** (100 / 100).
- `og/default.png` is 1200×630 and ≤ 60 KB: **pass** (6.9 KB).

### `npm run check:inputs -- --strict` (reported, not enforced)
7 markers: N9 ×4 (project course context), N12 (blog subtitle), N14 (credentials details), N15 (text summarization link).

## Deviations from the spec
- **`robots.txt` is built** by `src/pages/robots.txt.ts`, not kept as `public/robots.txt`, so its sitemap URL follows
  `SITE_URL` (D1) like `rss.xml`.
- **404 has no canonical** (see above).
- **Fixture builds** (`build:fixtures`, never deployed) list the draft fixture posts in their sitemap, because drafts
  get pages there. Production builds have no draft pages.

## Human checkpoint
1. Approve the OG image (`public/og/default.png`).
2. Approve the three rewritten descriptions above.
3. ~~Decision on blog canonicals (D6).~~ **Decided (Jay, Dec 16, 2026): this site.** `preferMediumCanonical` is now
   `false`. Each post's canonical, `og:url` and BlogPosting `mainEntityOfPage` are its own URL here; the Medium copy is
   `sameAs`, and the notice reads "Also published on Medium →". To finish the switch, use Medium's
   "Import a story" on each post (or set its canonical link) so the Medium copies point back here.
4. After deploy: submit `https://matrix7689.github.io/sitemap-index.xml` in Google Search Console and Bing Webmaster
   Tools (needs Jay's account).

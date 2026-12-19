# Site Search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a nav search to every page that finds technical terms in home and About sections, software projects and blog posts, and jumps to the matching section.

**Architecture:** At build time, an Astro endpoint writes `/search.json`, a list of sections with their page, anchor, title, tags and text. A pure TypeScript module does the matching: normalize, expand synonyms, score and pick a snippet. A Nav component with one bundled `<script>` imports that module, fetches the index the first time the search opens, and renders result links (`/path/#anchor`). Same-page links scroll natively with no reload, and CSS `:target` highlights the section.

**Tech Stack:** Astro 7 (static), TypeScript strict, `node --test` (Node 24+ runs `.ts` with type stripping), no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-18-site-search-design.md`

## Global Constraints
- No third-party requests and no API keys. The index is first-party (`/search.json`).
- Script JS budgets (gzip) in `budgets.json`: home page `jsKB` goes from 1 to 3, `global.jsKB` from 2 to 3.
- With JS off, the search control is hidden (a `<noscript>` style, as for `.theme-toggle`), and every page reads as today.
- Map pages (`/projects/level-design/**`) and map names are never in the index.
- `src/lib/search.ts` uses only erasable TS syntax (no enums or namespaces), so `node --test` can run it directly.
- CSS motion only under `prefers-reduced-motion: no-preference`. Visual tokens come from `docs/DesignSpec.md`.
- `npm run verify` must exit 0. Commit on `master` locally and don't push.

## Review Focus
- A query with no matches, or one of under 2 characters, shows "no matches" or nothing, and never throws.
- Synonyms work both ways: `ml` finds "machine learning" text, and `machine learning` finds a section tagged `ML`.
- Terms with symbols (`c++`, `c#`, `node.js`) match their exact text.
- A same-page result lands below the sticky header, not hidden behind it, and closes the panel.
- If the index fetch fails (offline), the panel says so and the page doesn't break.

---

### Task 1: Matching core

**Files:**
- Create: `src/lib/search.ts`, `tests/search.test.ts`
- Modify: `package.json` (`"test": "node --test tests/"`, and `npm test` appended to `verify` after the build)

**Interfaces:**
- Produces:
  - `type SearchEntry = { url: string; section: string; title: string; tags: string[]; text: string }`, where `url` is a path plus an optional `#anchor` and `section` is the label shown, e.g. `~/experience` or `/projects/overplanner`.
  - `type SearchHit = { entry: SearchEntry; score: number; snippet: { before: string; match: string; after: string } | null }`
  - `normalize(s: string): string`: lowercase, diacritics removed, everything except `a-z0-9+#.` turned into spaces and collapsed. A `.` is kept only between word characters.
  - `SYNONYMS: string[][]`: groups such as `['ml','machine learning']`, `['ai','artificial intelligence','llm','llms']`, `['js','javascript']`, `['ts','typescript']`, `['aws','amazon web services']`, `['k8s','kubernetes']`, `['ci','cd','ci/cd','continuous integration']`, `['distributed systems','distributed system']`, `['api','apis','rest']`. Recruiter-facing terms only.
  - `search(index: SearchEntry[], query: string, limit = 8): SearchHit[]`

- [ ] **Step 1: Write the failing tests** in `tests/search.test.ts`, using a fixture index of 4 entries:
  - `normalize('Node.js, C++ & C#!') === 'node.js c++ c#'`
  - `search(ix, 'a')` and `search(ix, '   ')` return `[]`
  - `search(ix, 'kafka zebra')` returns `[]` (every term must match)
  - `search(ix, 'ml')` finds the entry whose text says "machine learning", and `search(ix, 'machine learning')` finds the entry tagged `ML`
  - `search(ix, 'c++')` finds the "C++" entry but not a "C#" entry
  - A title match ranks above a body-only match for the same term
  - `snippet.match` is the matched text in its original case, and `before`/`after` are at most 60 characters each
  - `search(ix, 'type')` matches "TypeScript" (word-prefix matching)
- [ ] **Step 2: Run `npm test`.** Expected: FAIL (module not found).
- [ ] **Step 3: Implement `src/lib/search.ts`.**
  - Each query term (after `normalize`, with known multi-word phrases kept whole) expands to its synonym group.
  - A term matches a field if any alternative is a word prefix of it (a single word) or a substring at a word boundary (a phrase).
  - Score per term: title 10, tags 6, text 1. Ties keep index order.
  - The snippet comes from the first text match.
- [ ] **Step 4: Run `npm test`.** Expected: all pass.
- [ ] **Step 5: Commit** `feat(search): matching core with synonyms`.

### Task 2: Section anchors and the `/search.json` index

**Files:**
- Modify: `src/components/ExperienceItem.astro` (an optional `id?: string` prop on the root element), `src/pages/index.astro` (pass `id={`exp-${r.id}`}` for roles and `id={`edu-${i + 1}`}` for education), `src/pages/about.astro` (story sections get `id={slug(s.heading)}`; the intro section gets `id="intro"`)
- Create: `src/pages/search.json.ts`, `tests/search-index.test.mjs`

**Interfaces:**
- Consumes: `SearchEntry` from Task 1.
- Produces: `GET /search.json` returning `SearchEntry[]`, in page order: home, about, projects, then posts. Entries:
  - Home `/#about` (summary): section `~/about`
  - Home `/#highlights`: `~/highlights`
  - Each role `/#exp-<id>`: `~/experience`. Title is `title · company`; text is the bullets shown on home (respect `homeBulletLimit`), with Markdown stripped.
  - Each school `/#edu-<n>`: `~/education`
  - Home `/#skills`: `~/skills`. Tags are all skill items.
  - Each About story part `/about/#<id>`: `/about`
  - Each project with a detail page `/projects/<slug>/`: section `/projects/<slug>`. Tags are the stack; text is the summary plus the body.
  - Each published post `/blog/<slug>/`: section `/blog/<slug>`. Tags are the post tags; text is the description plus the body with Markdown stripped.

- [ ] **Step 1: Write the failing test** `tests/search-index.test.mjs`. It reads `dist/search.json` and skips with a message if `dist` is missing. It asserts:
  - Every entry's `#anchor` exists as `id="anchor"` in the built page.
  - No `url` contains `level-design`.
  - At least one entry exists for each of `/#exp-`, `/about/#`, `/projects/` and `/blog/`.
  - The file is under 60 KB.
- [ ] **Step 2: Run `npm run build && npm test`.** Expected: FAIL (no `search.json`).
- [ ] **Step 3: Implement** the anchors and the endpoint, reusing `getPosts`/`postSlug`, `getCollection` and `fillYears`. Strip Markdown with a small local helper that removes `**`, links and code fences.
- [ ] **Step 4: Run `npm run build && npm test`.** Expected: PASS. `check:seo` still lists only HTML pages in the sitemap.
- [ ] **Step 5: Commit** `feat(search): section anchors and /search.json index`.

### Task 3: Nav search UI, budgets and rules

**Files:**
- Create: `src/components/Search.astro`
- Modify: `src/components/Nav.astro` (render `<Search />` before `<ThemeToggle />`), `src/layouts/Base.astro` (noscript hides `.search`), `src/styles/*` (`:target` highlight plus `scroll-margin-top` for `[id]` sections), `budgets.json`, `CLAUDE.md` (add search to the approved JS list), `SPEC.md` (a note on the backlog and §6.1 budgets), `docs/superpowers/specs/2026-12-18-site-search-design.md` (nothing unless something changed)

**Interfaces:**
- Consumes: `search()` and `SearchHit` from Task 1, and `/search.json` from Task 2.

- [ ] **Step 1: Build the component.**
  - A `[/] search` button in the toggle's style, with `aria-expanded` and `aria-controls`.
  - A panel below the header containing `<input type="search" aria-label="Search the site">` and a `role="listbox"` results list.
  - Each result is a link: the section label, the title, and the snippet with `<mark>` around the match. Results are built with DOM APIs, never `innerHTML` from data.
  - Keys: `/` opens the panel (unless focus is in a field), Esc closes it, Up/Down move through results, and Enter follows the active one.
  - The index is fetched once on first open. On failure the panel shows "search unavailable offline".
  - Results show as you type with no debounce. With no results it shows "no matches".
  - Clicking a result closes the panel.
- [ ] **Step 2: Add the highlight.**
  - A `:target` outline on `[id]` sections that fades over the token duration, under `prefers-reduced-motion: no-preference`.
  - `scroll-margin-top` clears the sticky header.
- [ ] **Step 3: Update the budgets and rules.** Set home `jsKB` to 3 and global `jsKB` to 3, and update the `CLAUDE.md` approved list and `SPEC.md`.
- [ ] **Step 4: Run `npm run verify`.** Expected: exit 0, and `check:budgets` shows JS ≤ 3 KB on `/`.
- [ ] **Step 5: Check it in the browser (preview), desktop and 375 px, light and dark:**
  - On `/`, `ml` and `distributed` scroll in place to the right role, and the URL hash changes with no reload.
  - From `/about/`, `typescript` opens the right page.
  - `zzz` shows "no matches".
  - Esc closes the panel and `/` opens it.
  - The nav doesn't wrap at 375 px.
- [ ] **Step 6: Run `npm run lhci`.** Expected: all categories ≥ 95 (target 100, as before).
- [ ] **Step 7: Commit** `feat(search): nav search on every page`.

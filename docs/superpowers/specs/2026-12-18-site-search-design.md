# Site search: design

Approved by Jay on Dec 18, 2026 ("Skip JEV. I want the search bar on the top nav on every page. Go for it.").

## Intent
Recruiters type a technical term ("AI", "machine learning", "distributed systems", "TypeScript") and land on the exact spot that shows it. Few people will search, so it must be simple, instant, and cost nothing on pages where nobody uses it.

## Goals
- A search control in the top nav on every page.
- Results while typing, with keyboard support (arrows, Enter, Esc).
- A result on the current page scrolls there in place, with no reload, and briefly highlights the section. A result on another page opens that page at the section.
- It searches technical content: home sections (each job, education, skills, highlights), About sections, each software project and each blog post. Matching covers headings, text and tags, plus a hand-written synonym list (ML ↔ machine learning, AI ↔ artificial intelligence, LLM, JS ↔ JavaScript, …).

## Non-goals
- No map pages and no map names in the index.
- No full-text ranking engine and no fuzzy typo correction beyond prefix matching.

## Anti-goals
- No third-party requests and no API key in the page. JEV (TypeSafe AI) is rejected: there is no server, so the key would be public, a network round trip is slower than local search, and it breaks the no-third-party rule.
- No content gated behind JS: with JS off, the control is hidden and everything else works as today.
- No measurable cost to pages where nobody searches: the index loads only when the search opens.

## Approaches
1. **Pagefind** (from the backlog): full-text and ready-made, but over 25 KB of script plus its own UI to restyle. Too heavy for about 40 entries and the 2 KB per-page script budget.
2. **JEV classifier** (Jay's suggestion): rejected, for the reasons under Anti-goals.
3. **Custom search (picked):** a build-time JSON index of sections and a small inline script. It fits the budgets and the site's look, and it is instant for an index this size.

## Decided
- Placement: in the nav on every page (Jay).
- No JEV (Jay).
- The script is added to the approved client-JS list in `CLAUDE.md` and `SPEC.md`. The home page JS budget rises from 1 KB to 3 KB and the global per-page cap from 2 KB to 3 KB (gzip). Map detail pages get 4 KB, since they also carry the slideshow (approved by Jay on Dec 18, 2026).
- The index is a first-party static file (`/search.json`), fetched on first open.

## Left to the builder
- The exact UI: a terminal-style `search` button in the nav that opens a panel below the header, with `/` as a keyboard shortcut. The look follows `docs/DesignSpec.md` tokens.
- Index shape, the scoring order (title before tag before body) and the snippet length.
- The synonym list's contents, kept to recruiter-facing technical terms.

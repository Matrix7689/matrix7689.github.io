# Sticky secondary bar (sub-page navigation): design

Approved by Jay on Jan 1, 2027 (option A for top-level pages: their sections).

## Intent

A second, thinner bar that sticks under the main nav on every page, for moving within a section: up the
path, to the previous or next item, or to a part of the page. One pattern everywhere.

## Goals

- Detail pages (software projects, maps, blog posts, tag pages): a clickable path on the left
  (`~/projects/halma-ai`, the visible twin of the BreadcrumbList data), previous and next on the right.
- Top-level pages (home, about, projects, level-design archive): links to the page's sections.
  The blog index has no sections, so it shows its path (`~/blog`).
- No JS; fully usable with JS off. Same colors, hairline border and font as the main nav.

## Non-goals and anti-goals

- No scroll-spy or active-section highlight (that needs JS).
- No animation beyond the site's existing hover states.
- The 404 page and the styleguide get no bar.

## Approaches

1. **Inside the sticky header (chosen):** Nav renders the bar under its own row, so both stick as one
   block and nothing can slide between them.
2. A separate sticky element under the header, with `top: 3.5rem`: two sticky elements must agree on the
   header height at every width, and the search panel (positioned below the header) would sit under it.
3. Per-page bars in each page: duplicates markup, drifts apart.

## Decisions

- Path segments come from the URL; a segment links to its page when one exists (`/blog/tags/` has none,
  so `tags` is plain text). The last segment is the current page (`aria-current="page"`).
- Previous/next: `← title` and `title →`, cut short with an ellipsis; on phones just `← prev` and
  `next →`, with the full title in the link's accessible name.
- Section links scroll sideways on narrow screens (a plain overflow row, never auto-scrolling).
- The big previous/next boxes go back to the bottom of project pages (reverts f22ec22): the bar covers
  quick jumps, the boxes are for readers who reach the end.
- Sticky offsets (scroll padding, anchor margins, the post TOC, the about photo, project facts) use one
  `--sticky-top` custom property: 3.5rem, or 5.75rem when the page has the bar.
- Home keeps its section rail for now (Jay asked for it at Stage 5); it can go if the bar makes it redundant.

## Left to the builder

Exact spacing within the bar, the truncation widths, and the sections' labels (reuse each page's own
section names: `~/about`, the about page's headings, `~/software`, "featured maps").

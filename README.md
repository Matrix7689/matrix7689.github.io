# matrix7689.github.io

Source code for my personal portfolio website: **https://matrix7689.github.io**

It covers my work experience, software projects, blog posts and an archive of the Counter-Strike maps I've made.

## Tech stack

- **[Astro](https://astro.build)**: static site, TypeScript (strict), content collections for blog posts, projects, maps and experience
- **Hand-written CSS** with design tokens, no frameworks, and self-hosted Geist Mono fonts
- **Almost no client-side JavaScript**: a few small inline scripts (theme toggle, copy button, map slideshow), under 2 KB per page
- **Images** in AVIF/WebP via `astro:assets` and sharp
- **Checks**: `astro check`, html-validate, linkinator, size budgets, SEO checks and Lighthouse CI
- **Hosting**: GitHub Pages, deployed by GitHub Actions on every push to `master`

## Run locally

Requires Node 24 (see `.nvmrc`).

```sh
npm ci
npm run dev       # dev server at http://localhost:4321
npm run verify    # type check, build and all site checks
```

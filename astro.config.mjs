// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { readingTimePlugin } from './src/lib/remark-reading-time.ts';
import { codeBlocksPlugin, imagesPlugin } from './src/lib/markdown-plugins.ts';
import pruneOriginals from './src/integrations/prune-originals.mjs';
import sitemap from '@astrojs/sitemap';

// The one place the site URL is set (SPEC D1). A custom domain only needs SITE_URL.
const SITE_URL = process.env.SITE_URL ?? 'https://matrix7689.github.io';

// SPEC D15: one token-class Shiki theme; colours come from CSS variables (see markdown-plugins.ts).
const monoTheme = JSON.parse(readFileSync(new URL('./src/styles/shiki/mono.json', import.meta.url), 'utf8'));

/** Fixture-only pages from tests/fixtures/pages, added only for `npm run build:fixtures`. */
function fixtureRoutes() {
  return {
    name: 'fixture-routes',
    hooks: {
      /** @param {{ injectRoute: (route: { pattern: string; entrypoint: string }) => void }} options */
      'astro:config:setup': ({ injectRoute }) => {
        if (!process.env.INCLUDE_FIXTURES) return;
        injectRoute({ pattern: '/_styleguide/images', entrypoint: './tests/fixtures/pages/image-audit.astro' });
        injectRoute({ pattern: '/_styleguide/content', entrypoint: './tests/fixtures/pages/content-audit.astro' });
      },
    },
  };
}


/**
 * <lastmod> for the sitemap (Jay, Dec 17, 2026). Blog posts use their front matter (`updated`, else `date`).
 * Project and map pages use the last commit that touched their source file. Pages built from many sources
 * (home, about, the indexes) get none. In a shallow clone every file has the same commit date, so git dates
 * are skipped there: the deploy workflow checks out full history for this.
 */
const gitDates = (() => {
  try {
    return execFileSync('git', ['rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).trim() === 'false';
  } catch {
    return false;
  }
})();
const blogFiles = readdirSync('src/content/blog').filter((f) => f.endsWith('.md'));
/** @param {string} pathname */
function lastmodFor(pathname) {
  let m = pathname.match(/^\/blog\/([^/]+)\/$/);
  if (m && m[1] !== 'tags') {
    const slug = m[1];
    const file = blogFiles.find((f) => f === `${slug}.md` || f.endsWith(`-${slug}.md`));
    if (!file) return undefined;
    const fm = readFileSync(`src/content/blog/${file}`, 'utf8').split(/^---$/m)[1] ?? '';
    const date = fm.match(/^updated:\s*["']?([\d-]+)/m)?.[1] ?? fm.match(/^date:\s*["']?([\d-]+)/m)?.[1];
    return date ? new Date(date).toISOString() : undefined;
  }
  m = pathname.match(/^\/projects\/level-design\/([^/]+)\/$/) ?? pathname.match(/^\/projects\/([^/]+)\/$/);
  if (!m || !gitDates) return undefined;
  const file = pathname.startsWith('/projects/level-design/') ? `src/content/levels/${m[1]}.md` : `src/content/projects/${m[1]}.md`;
  if (!existsSync(file)) return undefined;
  const iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], { encoding: 'utf8' }).trim();
  return iso ? new Date(iso).toISOString() : undefined;
}

export default defineConfig({
  site: SITE_URL,
  base: '/',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  // Encoder options for every getImage/<Img> output; per-preset qualities are in src/lib/image-presets.ts.
  image: {
    // Only for layout-based images (blog Markdown, markdown-plugins.ts); <Img> passes explicit widths.
    breakpoints: [800, 1280],
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: { jpeg: { mozjpeg: true }, webp: { effort: 6 }, avif: { effort: 4 } },
    },
  },
  markdown: {
    processor: satteri({ mdastPlugins: [readingTimePlugin], hastPlugins: [codeBlocksPlugin, imagesPlugin] }),
    shikiConfig: { theme: monoTheme },
  },
  // SPEC D13 / Stage 9 task 3: sitemap-index.xml, without the styleguide (and the fixture pages under it), the 404
  // page or the works-2.html redirect stub. Drafts never get a page, so they are never listed. robots.txt is src/pages/robots.txt.ts.
  // Blog tag pages stay on the site but are left out of the sitemap: each lists only a few posts (Jay, Dec 17, 2026).
  integrations: [
    fixtureRoutes(),
    pruneOriginals(),
    sitemap({
      filter: (page) => !/\/(_styleguide\/|404\/?$|works-2(\.html)?\/?$|blog\/tags\/)/.test(new URL(page).pathname),
      serialize: (item) => {
        const lastmod = lastmodFor(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  devToolbar: { enabled: false },
});

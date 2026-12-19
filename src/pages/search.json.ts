// Site search index (docs/superpowers/specs/2026-12-18-site-search-design.md): technical sections only, never
// the map archive. Fetched by components/Search.astro the first time the search opens; checked by
// tests/search-index.test.mjs against the built pages. Order: home, about, projects, posts.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { HOME, ABOUT, fillYears } from '../data/pages';
import { getPosts, postSlug } from '../lib/posts';
import { anchorId } from '../lib/anchor';
import type { SearchEntry } from '../lib/search';

/** Markdown → plain text: drops code blocks, images and HTML; keeps link and emphasis text. */
const plain = (md: string) =>
  md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/[*_`~]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const GET: APIRoute = async () => {
  const index: SearchEntry[] = [];
  const add = (e: SearchEntry) => index.push({ ...e, text: plain(e.text) });

  add({ url: '/#about', section: '~/about', title: 'About', tags: HOME.tags, text: ABOUT.summary.map(fillYears).join(' ') });
  add({
    url: '/#highlights',
    section: '~/highlights',
    title: 'Highlights',
    tags: HOME.highlights.map((g) => g.group),
    text: HOME.highlights.flatMap((g) => g.items.map((i) => ('value' in i ? `${i.value} ${i.caption}` : i.caption))).join('. '),
  });
  const roles = (await getCollection('experience', (r) => r.data.showOnHome)).sort((a, b) => a.data.order - b.data.order);
  for (const r of roles) {
    const bullets = r.data.homeBulletLimit ? r.data.bullets.slice(0, r.data.homeBulletLimit) : r.data.bullets;
    add({ url: `/#exp-${r.id}`, section: '~/experience', title: `${r.data.title} · ${r.data.company}`, tags: [], text: bullets.join(' ') });
  }
  ABOUT.education.forEach((e, i) =>
    add({ url: `/#edu-${i + 1}`, section: '~/education', title: `${e.degree} · ${e.school}`, tags: e.coursework, text: e.coursework.join(', ') }),
  );
  add({
    url: '/#skills',
    section: '~/skills',
    title: 'Skills',
    tags: HOME.skillGroups.flatMap((g) => g.items),
    text: HOME.skillGroups.map((g) => `${g.label}: ${g.items.join(', ')}`).join('. '),
  });

  for (const s of ABOUT.story) {
    const id = s.heading ? anchorId(s.heading) : 'intro';
    add({ url: `/about/#${id}`, section: '/about', title: s.heading ?? 'About me', tags: [], text: s.paragraphs.map(fillYears).join(' ') });
  }

  const projects = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
  for (const p of projects) {
    add({ url: `/projects/${p.id}/`, section: `/projects/${p.id}`, title: p.data.title, tags: p.data.stack, text: `${p.data.summary} ${p.body ?? ''}` });
  }

  for (const post of await getPosts()) {
    const slug = postSlug(post);
    add({ url: `/blog/${slug}/`, section: `/blog/${slug}`, title: post.data.title, tags: post.data.tags, text: `${post.data.summary} ${post.body ?? ''}` });
  }

  return new Response(JSON.stringify(index), { headers: { 'Content-Type': 'application/json' } });
};

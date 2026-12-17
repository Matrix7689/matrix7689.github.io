// JSON-LD Person (SPEC Stage 4 task 5, Stage 9 task 2), on the home and About pages and as the author of
// each BlogPosting. sameAs = every non-null profile link.
import { SITE } from '../site.config';
import { ABOUT, CREDENTIALS } from '../data/pages';

export function personJsonLd(site: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: SITE.name,
    url: new URL('/', site).href,
    image: new URL('/og/default.png', site).href,
    jobTitle: 'Software Development Engineer II',
    worksFor: { '@type': 'Organization', name: 'Amazon' },
    alumniOf: ABOUT.education
      .filter((e) => e.level === 'university')
      .map((e) => ({ '@type': 'CollegeOrUniversity', name: e.school })),
    knowsLanguage: CREDENTIALS.languages.map((l) => l.name),
    sameAs: Object.values(SITE.links).filter((l): l is string => l !== null),
  };
}

/** The short form used as a post's author. */
export const personRef = (site: URL) => ({ '@type': 'Person', name: SITE.name, url: new URL('/', site).href });

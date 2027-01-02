// Breadcrumb trail for Google's BreadcrumbList rich result, built from the page's URL path.
// Parents are named from SECTION_NAMES; the last crumb is the page title up to the first " · ".
export interface Crumb {
  name: string;
  path: string;
}

const SECTION_NAMES: Record<string, string> = {
  blog: 'Blog',
  projects: 'Projects',
  'level-design': 'Level design',
};
// Path segments with no page of their own (there is no /blog/tags/ index).
const NO_PAGE = new Set(['tags']);

export function breadcrumbTrail(pathname: string, title: string): Crumb[] {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) return [];
  const trail: Crumb[] = [{ name: 'Home', path: '/' }];
  segments.forEach((segment, i) => {
    const path = `/${segments.slice(0, i + 1).join('/')}/`;
    if (i === segments.length - 1) trail.push({ name: title.split(' · ')[0]!.trim(), path });
    else if (!NO_PAGE.has(segment)) trail.push({ name: SECTION_NAMES[segment] ?? segment, path });
  });
  return trail;
}

export function breadcrumbJsonLd(trail: Crumb[], site: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: new URL(c.path, site).href,
    })),
  };
}

export interface PathSegment {
  text: string;
  /** null for a segment with no page of its own (tags). */
  href: string | null;
  current: boolean;
}

/** The URL as a terminal path for the secondary bar: "~" then one segment per folder, each linking to its page. */
export function pathSegments(pathname: string): PathSegment[] {
  const segments = pathname.split('/').filter(Boolean);
  return [
    { text: '~', href: '/', current: segments.length === 0 },
    ...segments.map((segment, i) => ({
      text: segment,
      href: NO_PAGE.has(segment) && i < segments.length - 1 ? null : `/${segments.slice(0, i + 1).join('/')}/`,
      current: i === segments.length - 1,
    })),
  ];
}

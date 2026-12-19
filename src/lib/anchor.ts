/** Heading → URL fragment id ("How I work" → "how-i-work"). Used by /about/ and the search index. */
export const anchorId = (heading: string) =>
  heading
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

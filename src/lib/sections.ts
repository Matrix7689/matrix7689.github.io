// Splits a rendered Markdown body at its <h2> headings, so the project page can place screenshots between
// sections (blog style). A screenshot's `after` names the heading it follows, or "top" for before the text.
export interface Section {
  /** Plain text of the section's h2; null for any text before the first heading. */
  heading: string | null;
  html: string;
}

const decode = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

export function splitSections(html: string): Section[] {
  return html
    .split(/(?=<h2[\s>])/)
    .filter((part) => part.length > 0)
    .map((part) => {
      const m = part.match(/^<h2[^>]*>([\s\S]*?)<\/h2>/);
      return { heading: m ? decode(m[1]!.replace(/<[^>]+>/g, '')).trim() : null, html: part };
    });
}

/** Sorts shots into: before the text, after each section (same order as `sections`), and the end gallery. */
export function placeShots<T extends { after?: string | undefined }>(sections: Section[], shots: T[]) {
  const top: T[] = [];
  const rest: T[] = [];
  const bySection: T[][] = sections.map(() => []);
  for (const shot of shots) {
    if (shot.after === undefined) rest.push(shot);
    else if (shot.after === 'top') top.push(shot);
    else {
      const i = sections.findIndex((s) => s.heading === shot.after);
      if (i === -1) throw new Error(`Screenshot placed after "${shot.after}", but the body has no such heading`);
      bySection[i]!.push(shot);
    }
  }
  return { top, bySection, rest };
}

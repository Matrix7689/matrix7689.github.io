// Default Open Graph image (SPEC D12, Stage 9 task 4). Usage: npm run og:default
// Writes src/assets/og/default.svg (shapes and outlined text only, so it never depends on a system
// font) and renders it to public/og/default.png (1200×630, ≤ 60 KB) with sharp. Commit both files.
// Text is outlined from Geist Mono (the `geist` package, SIL OFL 1.1) with harfbuzzjs.
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Blob, Face, Font, Buffer as HbBuffer, shape } from 'harfbuzzjs';
import sharp from 'sharp';
import { SITE } from '../src/site.config.ts';
import { HOME } from '../src/data/pages.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const FONTS = join(ROOT, 'node_modules/geist/dist/fonts/geist-mono');
const SVG_OUT = join(ROOT, 'src/assets/og/default.svg');
const PNG_OUT = join(ROOT, 'public/og/default.png');
const W = 1200;
const H = 630;
const MAX_BYTES = 60 * 1024;

const load = (file) => {
  const face = new Face(new Blob(readFileSync(join(FONTS, file))));
  return { face, font: new Font(face) };
};
const regular = load('GeistMono-Regular.ttf');
const bold = load('GeistMono-Bold.ttf');

/** One line of text as SVG path data, with its baseline-left corner at (x, y) and the given font size in px. */
function textPath({ font, face }, text, x, y, size) {
  const buffer = new HbBuffer();
  buffer.addText(text);
  buffer.guessSegmentProperties();
  shape(font, buffer);
  const s = size / face.upem;
  let pen = 0;
  const parts = [];
  for (const g of buffer.getGlyphInfosAndPositions()) {
    const d = font.glyphToPath(g.codepoint);
    // Font units are y-up; flip into SVG space and place each glyph at the pen position.
    if (d) parts.push(`<path transform="translate(${(x + (pen + (g.xOffset ?? 0)) * s).toFixed(2)} ${(y - (g.yOffset ?? 0) * s).toFixed(2)}) scale(${s.toFixed(5)} ${(-s).toFixed(5)})" d="${d}"/>`);
    pen += g.xAdvance ?? 0;
  }
  return parts.join('');
}

// The footer's block-letter wordmark (AsciiWordmark.astro), drawn with the same box-drawing glyphs.
const GLYPHS = {
  J: ['     ██╗', '     ██║', '     ██║', '██   ██║', '╚█████╔╝', ' ╚════╝ '],
  P: ['██████╗ ', '██╔══██╗', '██████╔╝', '██╔═══╝ ', '██║     ', '╚═╝     '],
};
const rows = Array.from({ length: 6 }, (_, r) => [...SITE.wordmark].map((ch) => GLYPHS[ch][r]).join(''));

const PAD = 80;
const WORD_SIZE = 40;
const WORD_LINE = WORD_SIZE * 1.15; // the footer's line-height
const wordmark = rows.map((row, i) => textPath(regular, row, PAD, PAD + WORD_SIZE + i * WORD_LINE, WORD_SIZE)).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#000000"/>
  <g fill="#ffffff">${wordmark}</g>
  <g fill="#ffffff">${textPath(bold, SITE.name, PAD, 470, 84)}</g>
  <g fill="#a3a3a3">${textPath(regular, HOME.tags.join(' · '), PAD, 530, 34)}</g>
  <rect x="${PAD}" y="${H - 50}" width="${W - 2 * PAD}" height="2" fill="#404040"/>
</svg>
`;

mkdirSync(join(ROOT, 'src/assets/og'), { recursive: true });
mkdirSync(join(ROOT, 'public/og'), { recursive: true });
writeFileSync(SVG_OUT, svg);
await sharp(Buffer.from(svg))
  .png({ palette: true, colours: 16, compressionLevel: 9 })
  .toFile(PNG_OUT);

const { width, height } = await sharp(PNG_OUT).metadata();
const bytes = statSync(PNG_OUT).size;
const ok = width === W && height === H && bytes <= MAX_BYTES;
console.log(`${ok ? 'ok  ' : 'FAIL'} public/og/default.png ${width}×${height}, ${(bytes / 1024).toFixed(1)} KB (cap 60 KB)`);
if (!ok) process.exitCode = 1;

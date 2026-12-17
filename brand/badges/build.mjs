// node brand/badges/build.mjs <path to the kormcrete website repo>
// Writes the profile README's badges to brand/badges/*.svg, in the site's look (docs/design-system in the website repo):
// contact badges shaped like the site's buttons (Nunito Sans 700, 10px corners), technologies like its stack chips
// (Nunito Sans 600, sky tint, navy text, no logos). The fonts are embedded (subset to the badge's letters is not needed:
// one latin woff2 each), because GitHub shows SVGs as images, where web fonts do not load.
// Text is measured in headless Chrome with the same fonts, so each badge is as wide as its label.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const site = resolve(process.argv[2] ?? '../website');
const here = dirname(new URL(import.meta.url).pathname);
const font = (w) => join(site, `node_modules/@fontsource/nunito-sans/files/nunito-sans-latin-${w}-normal.woff2`);
const b64 = (w) => readFileSync(font(w)).toString('base64');

// Tokens (website src/styles/global.css). Chip ground: sky #B2D8FF at 40% on white.
const navy = '#1A4A6B', ink = '#111213', hairline = '#D5DEE6', chip = '#E0EFFF';

const contact = [
  { file: 'website', label: 'kormcrete.at', icon: 'site', fill: navy, text: '#FFFFFF' },
  { file: 'linkedin', label: 'LinkedIn', icon: 'linkedin', fill: '#FFFFFF', text: navy, border: hairline },
  { file: 'email', label: 'hello@kormcrete.at', icon: 'mail', fill: '#FFFFFF', text: navy, border: hairline },
];
const tech = ['Java', 'Kotlin', 'TypeScript', 'Spring Boot', 'React', 'Swing', 'Compose Multiplatform', 'MCP'];

// Measure every label in Chrome.
const labels = [...contact.map((c) => ['700', 15, c.label]), ...tech.map((t) => ['600', 13, t])];
const page = join(tmpdir(), 'kormcrete-badges-measure.html');
writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:N;font-weight:600;src:url("file://${font(600)}")}
@font-face{font-family:N;font-weight:700;src:url("file://${font(700)}")}</style><body><pre id="out"></pre><script>
const labels = ${JSON.stringify(labels)};
Promise.all([document.fonts.load('600 13px N'), document.fonts.load('700 15px N')]).then(() => {
  const c = document.createElement('canvas').getContext('2d');
  document.getElementById('out').textContent = JSON.stringify(labels.map(([w, s, t]) => { c.font = w + ' ' + s + 'px N'; return c.measureText(t).width; }));
});</script>`);
const dom = execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--virtual-time-budget=3000', '--dump-dom', `file://${page}`]).toString();
const widths = JSON.parse(dom.match(/<pre id="out">(.*?)<\/pre>/s)[1]);

const style = (w) => `<style>@font-face{font-family:"Nunito Sans";font-weight:${w};src:url(data:font/woff2;base64,${b64(w)}) format("woff2")}</style>`;
const icons = {
  // The site's "website" icon (website src/components/Icon.astro), white. Not the k: the wordmark above already carries
  // the one cyan block of the view.
  site: (x, y) => `<g transform="translate(${x} ${y}) scale(0.75)" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.6 3.8 6 3.8 9.5s-1.2 6.9-3.8 9.5c-2.6-2.6-3.8-6-3.8-9.5s1.2-6.9 3.8-9.5z"/></g>`,
  // LinkedIn's mark in the site's near-black (allowed: black, white or blue, never recoloured otherwise).
  linkedin: (x, y) => `<g transform="translate(${x} ${y}) scale(0.6667)"><path fill="${ink}" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.063 2.063 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></g>`,
  mail: (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="${navy}" stroke-width="1.6" stroke-linejoin="round"><rect x="0.8" y="2.3" width="16.4" height="12.4" rx="2"/><path d="M1.5 3.5 9 9.5l7.5-6"/></g>`,
};
const iconW = { site: 18, linkedin: 16, mail: 18 };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const r1 = (n) => Math.round(n * 10) / 10;

contact.forEach((c, i) => {
  const h = 40, pad = 16, gap = 9, tw = widths[i], iw = iconW[c.icon];
  const w = Math.ceil(pad + iw + gap + tw + pad);
  const iy = c.icon === 'site' ? 11 : c.icon === 'mail' ? 11.5 : 12;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(c.label)}">${style(700)}
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="9.5" fill="${c.fill}"${c.border ? ` stroke="${c.border}"` : ''}/>
${icons[c.icon](pad, iy)}
<text x="${r1(pad + iw + gap)}" y="25.4" font-family="Nunito Sans" font-weight="700" font-size="15" fill="${c.text}">${esc(c.label)}</text></svg>\n`;
  writeFileSync(join(here, `${c.file}.svg`), svg);
});

tech.forEach((t, j) => {
  const h = 26, pad = 10, tw = widths[contact.length + j];
  const w = Math.ceil(pad + tw + pad);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t)}">${style(600)}
<rect width="${w}" height="${h}" rx="6" fill="${chip}"/>
<text x="${pad}" y="17.6" font-family="Nunito Sans" font-weight="600" font-size="13" fill="${navy}">${esc(t)}</text></svg>\n`;
  writeFileSync(join(here, `tech-${t.toLowerCase().replace(/\s+/g, '-')}.svg`), svg);
});
console.log('badges written', widths.map((x) => Math.round(x)).join(' '));

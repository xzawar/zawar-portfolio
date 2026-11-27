// Checks the built site: every internal link, script, stylesheet and image points at a file that exists.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = '_site';
const pages = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) pages.push(p);
  }
})(OUT);

const resolve = (url) => {
  const clean = url.split('#')[0].split('?')[0];
  if (!clean) return true;
  const p = join(OUT, clean);
  return existsSync(p) && statSync(p).isFile() ? true
    : existsSync(p + '.html') || existsSync(join(p, 'index.html'));
};

let bad = 0;
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    if (!resolve(m[1])) { console.log(`✗ ${page}: ${m[1]}`); bad++; }
  }
  if (!/<title>[^<]+<\/title>/.test(html)) { console.log(`✗ ${page}: no <title>`); bad++; }
  if ((html.match(/<h1[\s>]/g) || []).length !== 1 && !page.endsWith('404.html')) { console.log(`✗ ${page}: expected one <h1>`); bad++; }
}
console.log(`${pages.length} pages checked, ${bad} problem(s).`);
process.exit(bad ? 1 : 0);

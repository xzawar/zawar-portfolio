// Hand-drawn doodle shapes (from the KeyKraft doodle set) plus a seeded scatter for the footer.
export const SHAPES = {
  loop: ['0 0 320 140', 'M8 110C50 108 70 30 120 34c50 4 48 78 8 78-36 0-32-60 22-72 64-14 102 58 162 18'],
  underline: ['0 0 240 24', 'M4 16c34-10 66 6 100-4s64-8 100 2 32 4 32-2'],
  circle: ['0 0 260 110', 'M150 10C82 4 16 22 10 52s62 50 136 48c68-2 106-24 102-50-4-28-66-42-144-34'],
  arrow: ['0 0 170 110', 'M8 96C30 40 82 14 150 30M126 14l26 16-24 18'],
  arrowDown: ['0 0 90 150', 'M40 6C10 40 70 70 40 110c-6 9-10 18-12 30M14 120l14 22 18-18'],
  star: ['0 0 100 100', 'M50 6c3 28 14 40 44 44-30 4-41 16-44 44-3-28-14-40-44-44 30-4 41-16 44-44Z'],
  spiral: ['0 0 120 120', 'M62 60c0-6 8-6 8 0 0 10-16 12-18 0-2-16 24-20 28-2 4 22-30 28-38 4-8-26 28-38 48-22'],
  zigzag: ['0 0 160 40', 'M4 30 24 10l20 20 20-20 20 20 20-20 20 20 20-20 12 12'],
  cloud: ['0 0 140 90', 'M34 76c-20 0-26-24-6-30-4-22 24-32 36-16 8-18 40-16 42 8 22-2 30 32 4 38Z'],
  brackets: ['0 0 130 100', 'M42 18 14 50l28 32M88 18l28 32-28 32M74 12 56 88'],
  heart: ['0 0 120 110', 'M60 100C22 74 6 50 20 28 34 8 56 14 60 34c4-20 26-26 40-6 14 22-2 46-40 72Z'],
  pulse: ['0 0 200 60', 'M4 34h46l12-24 16 44 14-32 12 12h92'],
  browser: ['0 0 140 100', 'M18 10h104c4 0 6 2 6 6v70c0 4-2 6-6 6H18c-4 0-6-2-6-6V16c0-4 2-6 6-6ZM12 28h116M25 19h1M35 19h1M45 19h1'],
  phone: ['0 0 80 130', 'M18 6h44c6 0 10 4 10 10v98c0 6-4 10-10 10H18c-6 0-10-4-10-10V16c0-6 4-10 10-10ZM32 112h16'],
  bubble: ['0 0 130 100', 'M20 14h90c8 0 12 4 12 12v34c0 8-4 12-12 12H58L34 92l4-20H20c-8 0-12-4-12-12V26c0-8 4-12 12-12Z'],
  squiggle: ['0 0 300 40', 'M4 20c20-24 30 24 50 0s30 24 50 0 30 24 50 0 30 24 50 0 30 24 50 0 20 12 40 0'],
  sparkle: ['0 0 100 100', 'M36 8c2 18 8 24 26 26-18 2-24 8-26 26-2-18-8-24-26-26 18-2 24-8 26-26ZM76 54c1 10 5 14 15 15-10 1-14 5-15 15-1-10-5-14-15-15 10-1 14-5 15-15Z'],
  smile: ['0 0 100 100', 'M50 8a42 42 0 1 0 .1 0M35 40v5M65 40v5M30 60c10 15 30 15 40 0'],
  bolt: ['0 0 80 120', 'M48 6 14 68h26l-8 46 36-64H42Z'],
  swirl: ['0 0 140 80', 'M8 60c20 0 30-40 60-40s30 36 10 36-14-30 14-34 34 18 40 30'],
  sun: ['0 0 60 60', 'M30 18a12 12 0 1 0 .1 0M30 2v8M30 50v8M2 30h8M50 30h8M10 10l6 6M44 44l6 6M10 50l6-6M44 16l6-6'],
  plus: ['0 0 40 40', 'M20 4v32M4 20h32'],
  check: ['0 0 60 50', 'M6 26c8 6 14 12 18 18C32 28 42 14 54 6'],
  leaf: ['0 0 100 100', 'M18 84C14 44 40 14 86 12c2 46-26 72-68 72ZM18 84c16-20 32-36 52-52'],
  receipt: ['0 0 90 120', 'M14 6h62v104l-10-8-10 8-10-8-10 8-10-8-12 8ZM28 30h34M28 46h34M28 62h20M28 82h34'],
  pin: ['0 0 80 110', 'M40 102C14 70 8 54 8 40a32 32 0 0 1 64 0c0 14-6 30-32 62ZM40 28a12 12 0 1 0 .1 0'],
  cap: ['0 0 130 90', 'M6 34 65 8l59 26-59 26ZM30 46v22c18 14 52 14 70 0V46M118 38v28'],
  sparkles: ['0 0 100 100', 'M50 10v18M50 72v18M10 50h18M72 50h18M22 22l12 12M66 66l12 12M22 78l12-12M66 34l12-12'],
};

function seedFrom(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const SCATTER = ['loop', 'star', 'spiral', 'zigzag', 'heart', 'arrow', 'cloud', 'circle', 'bubble', 'plus', 'smile', 'bolt', 'sun', 'squiggle', 'sparkle', 'swirl', 'leaf', 'brackets'];

export function doodleSvg(name, cls = '', draw = true) {
  const s = SHAPES[name];
  if (!s) return '';
  return `<svg class="doodle doodle-${name}${cls ? ' ' + cls : ''}" viewBox="${s[0]}" aria-hidden="true" focusable="false"><path${draw ? ' data-draw' : ''} d="${s[1]}"/></svg>`;
}

// Scatter a stable, random-looking set of doodles over the footer (seeded by page path).
export function footerDoodles(path = '/') {
  const rnd = mulberry32(seedFrom(String(path)));
  const cols = 6, rows = 4;
  const bag = [...SCATTER].sort(() => rnd() - 0.5);
  let out = '';
  let k = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rnd() < 0.28) continue;
      const name = bag[k++ % bag.length];
      const [vb, d] = SHAPES[name];
      const wide = ['loop', 'squiggle', 'circle', 'zigzag', 'swirl'].includes(name);
      const w = Math.round(34 + rnd() * (wide ? 130 : 66));
      const x = ((c + 0.1 + rnd() * 0.7) / cols) * 100;
      const y = ((r + 0.1 + rnd() * 0.75) / rows) * 100;
      const rot = Math.round(rnd() * 60 - 30);
      const sw = (2.4 + rnd() * 2).toFixed(1);
      const bold = rnd() < 0.18 ? ' bold' : '';
      const fl = ['float', 'float-2', 'float-3', ''][Math.floor(rnd() * 4)];
      out += `<svg class="fd${bold} ${fl}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${w}px;--rot:${rot}deg" viewBox="${vb}" aria-hidden="true" focusable="false"><path d="${d}" style="stroke-width:${sw}"/></svg>`;
    }
  }
  return `<div class="ftr-doodles" aria-hidden="true">${out}</div>`;
}

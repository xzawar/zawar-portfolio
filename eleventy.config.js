import { doodleSvg, footerDoodles } from './lib/doodles.js';
import site from './src/_data/site.js';

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ assets: 'assets' });
  eleventyConfig.addPassthroughCopy({ 'src/css': 'css', 'src/js': 'js', 'src/static': '/' });
  eleventyConfig.addPassthroughCopy({
    'node_modules/gsap/dist/gsap.min.js': 'vendor/gsap.min.js',
    'node_modules/gsap/dist/ScrollTrigger.min.js': 'vendor/ScrollTrigger.min.js',
    'node_modules/gsap/dist/DrawSVGPlugin.min.js': 'vendor/DrawSVGPlugin.min.js',
    'node_modules/gsap/dist/SplitText.min.js': 'vendor/SplitText.min.js',
    'node_modules/gsap/dist/Draggable.min.js': 'vendor/Draggable.min.js',
    'node_modules/gsap/dist/InertiaPlugin.min.js': 'vendor/InertiaPlugin.min.js',
    'node_modules/lenis/dist/lenis.min.js': 'vendor/lenis.min.js',
    'node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2': 'fonts/bricolage.woff2',
    'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2': 'fonts/geist.woff2',
    'node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2': 'fonts/geist-mono.woff2',
    'node_modules/@fontsource/caveat/files/caveat-latin-600-normal.woff2': 'fonts/caveat.woff2',
  });

  eleventyConfig.addShortcode('doodle', (name, cls = '', draw = true) => doodleSvg(name, cls, draw));
  eleventyConfig.addShortcode('footerDoodles', (path) => footerDoodles(path));

  eleventyConfig.addFilter('absUrl', (p = '/') => site.origin + (p.startsWith('/') ? p : '/' + p));
  eleventyConfig.addFilter('letters', (s = '') => String(s).split('').map((c) => `<span class="ltr">${c}</span>`).join(''));
  eleventyConfig.addFilter('pad2', (n) => String(n).padStart(2, '0'));
  eleventyConfig.addFilter('jsonLd', (obj) => JSON.stringify(obj).replace(/</g, '\\u003c'));
  eleventyConfig.addFilter('host', (u = '') => String(u).replace(/^https?:\/\//, '').replace(/\/.*$/, ''));
  eleventyConfig.addFilter('nextOf', (list, slug) => {
    const i = list.findIndex((p) => p.slug === slug);
    return list[(i + 1) % list.length];
  });
  eleventyConfig.addFilter('related', (list, cat, n = 3) => list.filter((p) => p.cats.includes(cat)).slice(0, n));

  return {
    dir: { input: 'src', includes: '_includes', data: '_data', output: '_site' },
    templateFormats: ['njk', 'md', 'html'],
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk',
  };
}

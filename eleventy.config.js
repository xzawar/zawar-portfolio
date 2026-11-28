import site from './src/_data/site.js';

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ assets: 'assets' });
  eleventyConfig.addPassthroughCopy({ 'src/css': 'css', 'src/js': 'js', 'src/static': '/' });
  eleventyConfig.addPassthroughCopy({
    'node_modules/gsap/dist/gsap.min.js': 'vendor/gsap.min.js',
    'node_modules/gsap/dist/ScrollTrigger.min.js': 'vendor/ScrollTrigger.min.js',
    'node_modules/lenis/dist/lenis.min.js': 'vendor/lenis.min.js',
    'node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2': 'fonts/archivo.woff2',
    'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2': 'fonts/geist.woff2',
    'node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2': 'fonts/geist-mono.woff2',
  });

  eleventyConfig.addFilter('absUrl', (p = '/') => site.origin + (p.startsWith('/') ? p : '/' + p));
  eleventyConfig.addFilter('pad2', (n) => String(n).padStart(2, '0'));
  eleventyConfig.addFilter('jsonLd', (obj) => JSON.stringify(obj).replace(/</g, '\\u003c'));
  eleventyConfig.addFilter('host', (u = '') => String(u).replace(/^https?:\/\//, '').replace(/\/.*$/, ''));
  eleventyConfig.addFilter('nextOf', (list, slug) => {
    const i = list.findIndex((p) => p.slug === slug);
    return list[(i + 1) % list.length];
  });
  eleventyConfig.addFilter('indexOf', (list, slug) => list.findIndex((p) => p.slug === slug) + 1);
  eleventyConfig.addFilter('inCat', (list, cat) => list.filter((p) => p.cats.includes(cat)));

  return {
    dir: { input: 'src', includes: '_includes', data: '_data', output: '_site' },
    templateFormats: ['njk', 'md', 'html'],
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk',
  };
}

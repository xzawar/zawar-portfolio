# zawar-portfolio

My portfolio: a full-stack developer who builds web apps, Android apps, offline software and AI features.

Built with [Eleventy](https://www.11ty.dev/), [GSAP](https://gsap.com/) and [Lenis](https://lenis.darkroom.engineering/), deployed on Vercel. The look is a studio-style layout: light grey paper with a dark mode, one electric blue, condensed capital headlines, monospace labels and real project imagery.

## Run it

```bash
npm install
npm run dev      # http://localhost:8080
npm test         # build, then check every internal link and image
```

## Change things

| What | Where |
|---|---|
| Name, role, city, availability, email, phone, LinkedIn, CV link | `src/_data/site.js` (empty contact fields are hidden on the site) |
| Projects, write-ups, images and measured palettes | `src/_data/projects.js` |
| Project screenshots and covers | `assets/img/work/` |
| Colours (light and dark) | the two token blocks at the top of `src/css/site.css` (`--brand` is the blue) |
| Fonts | `@font-face` rules at the top of `src/css/site.css` |
| Animations | `src/js/site.js` |

To add a CV, put the PDF in `assets/` and set `cv: '/assets/your-cv.pdf'` in `src/_data/site.js`. The download links appear by themselves.

## What moves

- A short blue intro on the first visit of each browser session, and a blue sheet with the page name between pages
- Project screenshots floating around the headline, following the pointer by depth and drifting apart as you scroll
- A blue statement band that stays put while its words light up one by one
- Images that open from the bottom as they arrive and drift inside their frames
- Services set in stacked capitals that turn blue and reveal details on hover
- A work list with a preview that trails the pointer, and "keep scrolling" to open the next project
- A dot cursor with labels, magnetic buttons, a live Lahore clock, dark mode and a full-screen menu

Everything respects `prefers-reduced-motion`, and every page reads fine with JavaScript off.

## Credits

Fonts: Archivo, Geist and Geist Mono (all under the SIL Open Font License, via Fontsource).

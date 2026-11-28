# zawar-portfolio

My portfolio: a full-stack developer who builds web apps, Android apps, offline software and AI features.

Built with [Eleventy](https://www.11ty.dev/), [GSAP](https://gsap.com/) and [Lenis](https://lenis.darkroom.engineering/), deployed on Vercel. The look is a rainy night: a storm sky over a wet floor, one red light, condensed capital headlines, monospace labels and real project imagery. There is a light "overcast" mode too.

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
| Colours (night, overcast and the storm surfaces) | the token blocks at the top of `src/css/site.css` (`--brand` is the red light) |
| Storm artwork (sky, treelines) | `assets/img/storm/` |
| Fonts | `@font-face` rules at the top of `src/css/site.css` |
| Animations, rain and lightning | `src/js/site.js` |

To add a CV, put the PDF in `assets/` and set `cv: '/assets/your-cv.pdf'` in `src/_data/site.js`. The download links appear by themselves.

## What moves

- Rain on the hero, the story bands and the next-project band, with ripples where it lands on the floor. The wind leans the way the pointer goes
- A soft lightning glow behind the clouds every so often. It stays well under flash-safety limits and is off for reduced motion
- The headline stands on the horizon and shows faintly in the wet floor, with a treeline and drifting fog behind it
- A red line that lights up under the name on the first visit and under the page name between pages
- A red glowing progress line, cursor and "keep scrolling" bar, and project titles that glow on hover
- Project screenshots floating around the headline, following the pointer by depth and drifting apart as you scroll
- A statement band that stays put while its words light up one by one, a work list with a trailing preview, magnetic buttons, a live Lahore clock and a full-screen menu

Everything respects `prefers-reduced-motion` (the rain becomes a still frame), and every page reads fine with JavaScript off.

## Credits

Fonts: Archivo, Geist and Geist Mono (all under the SIL Open Font License, via Fontsource). The sky and treeline artwork is generated from noise by code for this site.

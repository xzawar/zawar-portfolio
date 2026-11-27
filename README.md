# zawar-portfolio

My portfolio: a full-stack developer who builds web apps, mobile apps and AI tools.

Built with [Eleventy](https://www.11ty.dev/), [GSAP](https://gsap.com/) and [Lenis](https://lenis.darkroom.engineering/), deployed on Vercel. The hand-drawn doodles, sticker headlines, tilted ribbons and doodle footer share their design DNA with the KeyKraft site.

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
| Projects and their write-ups | `src/_data/projects.js` |
| Project screenshots | `assets/img/work/` |
| Colours | the tokens block at the top of `src/css/site.css` (`--blue` is the main colour) |
| Fonts | `@font-face` rules at the top of `src/css/site.css` |
| Animations | `src/js/site.js` |

To add a CV, put the PDF in `assets/` and set `cv: '/assets/your-cv.pdf'` in `src/_data/site.js`. The download buttons appear by themselves.

## What moves

- A short intro on the first visit of each browser session, and a blue wipe between pages
- Doodles that draw themselves, stickers that pop, headlines that rise
- Draggable tool stickers in the hero and a tuggable developer pass (desktop)
- A pinned, sideways-scrolling project gallery on wide screens (a swipe carousel on phones)
- Text that colours in word by word as you scroll
- A dot cursor with labels, magnetic buttons, and a doodle footer with a giant wordmark

Everything respects `prefers-reduced-motion`, and every page reads fine with JavaScript off.

## Credits

Fonts: Bricolage Grotesque, Geist, Geist Mono and Caveat (all under the SIL Open Font License, via Fontsource).

# HYELZOR 3.0

A cinematic cyberpunk portfolio: one page, no frameworks, built to feel like a
futuristic digital identity rather than a template. A neon city, an astronaut
loop, an oversized wordmark, a command center that actually works, and a project
explorer that reads straight from the markup.

![HYELZOR](assets/img/og.jpg)

## Run it

No dependencies, no build step required to preview.

```bash
npm run dev        # http://localhost:3000
```

`server.mjs` is a small static server with gzip and range requests. Any static
host works too: open `index.html`, or drop the folder on GitHub Pages, Netlify,
Vercel or Cloudflare Pages.

## Keyboard and hidden interactions

| Shortcut | Action |
| --- | --- |
| `⌘K` / `Ctrl K` | Open or close the command center |
| `↑` `↓` | Move through commands |
| `Enter` | Run the selected command |
| `Esc` | Close the command center, project explorer or lab viewer |
| `←` `→` | Previous / next artwork or project |
| `Z` or click | Zoom the artwork in the lab viewer |
| typing `2077` | Something answers |
| five clicks on the logo | The same something |

Every command in the palette is real: `home`, `about`, `skills`, `projects`,
`laboratory`, `journey`, `contact`, `system.info`, `theme.toggle`,
`effects.toggle`, plus one hidden command that only appears when you type it.

## Structure

```
index.html                 all content + section markup
server.mjs                 zero-dependency dev server (gzip, range requests)
sitemap.xml, robots.txt    crawl metadata
assets/
  css/
    tokens.css             colour, type, space, motion, z-index tokens
    base.css               reset, document defaults, utilities
    components.css         header, nav, buttons, preloader, lightbox, footer
    sections.css           hero, identity, matrix, work, lab, journey, contact
    hud.css                command center, project explorer, sound, skills, toasts
    motion.css             reveals, entrance choreography, glitch, reduced motion
    styles.css             generated bundle — the only stylesheet the page loads
  js/
    main.js                entry point, wires the modules below
    core.js                DOM helpers, shared rAF ticker, effects state
    preloader.js           load sequence tied to fonts + hero image
    cursor.js              scanner cursor + magnetic buttons
    reveal.js              scroll reveals, scroll progress, mouse parallax
    nav.js                 header state, nav indicator, scroll spy, mobile menu
    tilt.js                project card tilt + glare
    radar.js               discipline map drawn from tier data
    journey.js             timeline progress rail
    projects.js            project explorer dialog
    lightbox.js            laboratory viewer with zoom + pan
    commands.js            command center
    sound.js               optional WebAudio ambient system
    transitions.js         section scan + navigation
    secrets.js             hidden signals
    terminal.js            contact form: validation, endpoint or mailto
    glitch.js              occasional glitch accents
    toast.js               shared status messages
  img/                     responsive WebP artwork + AVIF hero
  video/                   astronaut loop (WebM + MP4, ~512 KB)
  fonts/                   self-hosted variable fonts (62 KB total)
tools/build-assets.sh      reproducible image/video pipeline
tools/build-css.mjs        stylesheet bundler
```

### Editing styles

Sources live in `assets/css`. The page loads the generated bundle, so run:

```bash
npm run build:css
```

after changing any of them. Cascade order is tokens → base → components →
sections → hud → motion.

## Editing content

Everything is plain HTML. Sections use stable ids: `#identity`, `#matrix`,
`#work`, `#lab`, `#journey`, `#contact`.

**Placeholders to replace**

| What | Where | Notes |
| --- | --- | --- |
| Email address | `index.html` — `mailto:hello@hyelzor.dev` (contact + footer) | The form reads this address for its mailto fallback. |
| Form delivery | `<form class="form" data-endpoint="">` | Add a Formspree/Basin/API URL to post for real. With no endpoint the form opens a pre-filled email — it never fakes a successful send. |
| Project cards | `.work-card` blocks | The project explorer reads title, description, tags and the `[data-detail]` fields from each card, so one edit updates both card and dialog. No live/source links ship by default; add a real `.work-card__link` and the explorer picks it up. |
| Timeline dates | `.journey__year` in each `.journey__node` | Empty by default and hidden by CSS. Add `2024`, `Phase II`, etc. |
| Social links | `.footer__col` in the footer | A commented example is ready. |
| Metadata | `<head>`, `sitemap.xml`, `robots.txt` | Canonical URLs point at `https://hyelzor.github.io/hyelzor/`. Update if you deploy elsewhere. |

Skills are described by `data-tier` (`core`, `working`, `exploring`). They drive
the discipline map and the neon indicator with no invented percentages.

## Art direction

Colour, type and motion live in `assets/css/tokens.css`:

- Background `#030309`, panels `#080817`, text `#F5F5FF`
- Electric blue `#164BFF`, neon purple `#8000FF`, cyan `#00E5FF`, magenta `#FF20C8`
- Display and body: Space Grotesk; HUD and terminal: JetBrains Mono
- Fluid type scale with a dedicated 4K step at `min-width: 2200px`

`theme.toggle` switches to an ember accent set by overriding the three accent
tokens, so every gradient, border and glow follows.

## Visual assets

`tools/build-assets.sh` derives every image and video from the original HYELZOR
1.0 export (`SOURCE_DIR` must contain `a02.png`, `a03.webp`, `a06.webp`,
`a08.webp`, `a09.webp`, `a16.webm`):

- Hero city exported at 1280 / 1920 / 2560 / 3840 wide, plus AVIF at each size
- Work and laboratory artwork at 800 / 1200 / 1600 (1600 square for the lab)
- Logo lockup at 2x, lossy WebP with alpha (37 KB)
- Astronaut loop re-encoded from 3.6 MB to ~512 KB (VP9 + H.264 fallback) with a
  separate poster image used as the LCP element

The astronaut is composited with `mix-blend-mode: screen` and a radial mask, so
the loop needs a dark frame — the supplied clip already has one.

## Performance

Lighthouse (local, gzip enabled): **Performance 95 · Accessibility 100 · Best
Practices 100 · SEO 100**.

- One stylesheet request (89 KB source, 16 KB gzipped), ~25 KB of JS, no trackers
- One shared `requestAnimationFrame` loop; scroll work is batched per frame
- AVIF hero with WebP fallback and a poster element flagged `fetchpriority="high"`
- The astronaut video is `preload="none"`, starts only on capable screens and
  pauses when it leaves the viewport
- Images are lazy, responsive and sized with `width`/`height` (CLS stays 0)
- `prefers-reduced-motion` disables reveals, parallax, the cursor, glitch, scan
  transitions and video playback; `effects.toggle` does the same on demand

## Accessibility

Skip link, landmarks, a single `h1`, focus-visible styles, labelled fields with
`aria-describedby` errors, an `aria-live` status, keyboard-operable cards, a
native `<dialog>` explorer and viewer, and a command palette with arrow-key
navigation and focus return. axe reports no violations.

## Known limitations

- The supplied logo is a 231×78 raster; it is used at 2x for display. The hero
  wordmark is live text, so it stays sharp at any resolution, but there is no
  vector source for the lockup itself.
- The contact form needs an endpoint or a real address; both are placeholders.
- GitHub Pages is not enabled on the repository, so the canonical URLs and
  sitemap point at the intended deployment path until it is.

# HYELZOR 2.0

A cinematic cyberpunk portfolio: one page, no frameworks, built to feel like a
futuristic digital identity rather than a template. The hero composites a neon
city, an oversized wordmark and a live astronaut loop; the rest of the page
carries that atmosphere through identity, skills, work, experiments, journey
and contact.

![HYELZOR](assets/img/og.jpg)

## Run it

No dependencies, no build step.

```bash
npm run dev        # http://localhost:3000
```

`server.mjs` is a small static server with range requests for video. Any static
host works too: open `index.html`, or drop the folder on GitHub Pages, Netlify,
Vercel or Cloudflare Pages.

## Structure

```
index.html                 all content + section markup
server.mjs                 zero-dependency dev server
assets/
  css/
    tokens.css             colour, type, space, motion, z-index tokens
    base.css               reset, document defaults, utilities
    components.css         header, nav, buttons, preloader, lightbox, footer
    sections.css           hero, identity, matrix, work, lab, journey, contact
    motion.css             reveals, entrance choreography, glitch, reduced motion
  js/
    main.js                entry point, wires the modules below
    core.js                DOM helpers, shared rAF ticker, scroll bus
    preloader.js           load sequence tied to fonts + hero image
    cursor.js              scanner cursor + magnetic buttons
    reveal.js              scroll reveals, scroll progress, mouse parallax
    nav.js                 header state, nav indicator, scroll spy, mobile menu
    tilt.js                project card tilt + glare
    radar.js               skill radar drawn from the list markup
    journey.js             timeline progress rail
    cards.js               project card details
    lightbox.js            laboratory viewer
    terminal.js            contact form: validation, endpoint or mailto
    glitch.js              occasional glitch accents
    commands.js            command center: navigation + system commands
  img/                     responsive WebP artwork (1280 → 3840 wide)
  video/                   astronaut loop (WebM + MP4, 512 KB)
  fonts/                   self-hosted variable fonts (62 KB total)
tools/build-assets.sh      reproducible image/video pipeline
```

## Editing content

Everything is plain HTML. Sections are marked with comments and stable ids:
`#identity`, `#matrix`, `#work`, `#lab`, `#journey`, `#contact`.

**Placeholders to replace**

| What | Where | Notes |
| --- | --- | --- |
| Email address | `index.html` — `mailto:hello@hyelzor.dev` (contact + footer) | The form reads this address for its mailto fallback. |
| Form delivery | `<form class="form" data-endpoint="">` | Add a Formspree/Basin/API URL to post for real. With no endpoint the form opens a pre-filled email — it never fakes a successful send. |
| Project cards | `.work-card` blocks | Titles, copy, tags and details are editable. No live/source links ship by default: add a real `<a class="work-card__link">` inside `.work-card__actions` when a build exists. |
| Timeline dates | `.journey__year` in each `.journey__node` | Empty by default and hidden by CSS. Add `2024`, `Phase II`, etc. |
| Social links | `.footer__col` in the footer | A commented example is ready. |
| Metadata | `<head>` | Title, description, Open Graph image (`assets/img/og.jpg`). |

## Command center

`Cmd K` / `Ctrl K`, the header chip or the footer link opens the palette. It
lists the seven sections plus three commands that do real work:

| Command | Effect |
| --- | --- |
| `system.info` | Viewport, pointer, motion, theme, load time and request weight for the current session |
| `theme.toggle` | Swaps the palette for the flat "noir" variant; remembered in `localStorage` |
| `effects.toggle` | Pauses decorative motion, parallax and the custom cursor; remembered too |

Commands live at the top of `assets/js/commands.js`. Each entry needs a `run`
handler, so nothing in the list can be decorative.

## Art direction

Colour, type and motion live in `assets/css/tokens.css`:

- Background `#030309`, panels `#080817`, text `#F5F5FF`
- Electric blue `#164BFF`, neon purple `#8000FF`, cyan `#00E5FF`, magenta `#FF20C8`
- Display and body: Space Grotesk; HUD and terminal: JetBrains Mono
- Fluid type scale with a dedicated 4K step at `min-width: 2200px`

Change the tokens and the whole site — buttons, radar, rails, glows — follows.

## Visual assets

`tools/build-assets.sh` derives every image and video from the original HYELZOR
1.0 export (`SOURCE_DIR` must contain `a02.png`, `a03.webp`, `a06.webp`,
`a08.webp`, `a09.webp`, `a16.webm`):

- Hero city exported at 1280 / 1920 / 2560 / 3840 wide, Lanczos upscale plus a
  light unsharp pass for the 4K sizes
- Work and laboratory artwork at 800 / 1200 / 1600 (and 1600 square for the lab)
- Logo lockup at 2x and 3x, lossless WebP with alpha
- Astronaut loop re-encoded from 3.6 MB to ~512 KB (VP9 + H.264 fallback) with a
  poster frame

The astronaut is composited with `mix-blend-mode: screen` and a radial mask, so
the loop needs a dark frame — the supplied clip already has one.

## Performance notes

- No frameworks, no trackers, no third-party requests: ~25 KB of JS and ~40 KB of CSS
- One shared `requestAnimationFrame` loop; scroll work is batched per frame
- The astronaut video is `preload="none"`, starts only on capable screens, and
  pauses when it leaves the viewport
- Images are lazy, responsive and sized with `width`/`height` (CLS stays at 0)
- All animation is transform/opacity, and `prefers-reduced-motion` disables
  reveals, parallax, the cursor, glitch and video playback

## Accessibility

Skip link, landmarks, a single `h1`, focus-visible styles, labelled fields with
`aria-describedby` errors, an `aria-live` form status, keyboard-operable cards
and a native `<dialog>` lightbox. Verified with axe: no violations.

# AI Strategy Solutions — website

Next.js 15 (App Router) · React 19 · Tailwind CSS v4 · shadcn-style UI · three.js /
react-three-fiber · GSAP · next-themes.

## Run

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
```

## Pages

| Route | Notes |
| --- | --- |
| `/` | Cube-field hero with pinned service tour, 3D services bento, neon roadmap, principles, CTA |
| `/services` | All six services |
| `/services/[slug]` | One page per service: own 3D workflow object, capabilities, FAQ, next-service link |
| `/work` | Case studies |
| `/about` | Mission, approach, expertise |
| `/contact` | Working form → `POST /api/contact` |
| `/privacy`, `/terms` | Legal templates |
| 404 | Custom not-found page |

## Typography

Follows intrinsicamerica.com: Playfair Display for headings and nav, DM Sans for body, DM Mono for
eyebrows and the primary CTA. next/font exposes them as `--font-playfair`, `--font-dm-sans` and
`--font-dm-mono`, mapped onto Tailwind's `font-display` / `font-sans` / `font-mono`.

## Theming

Dark is the default; light and dark are driven by CSS custom properties in `app/globals.css` and switched by
`next-themes` (class strategy). `components/theme-toggle.tsx` adds a temporary
`.theme-transition` class to `<html>` so colours crossfade over 420 ms instead of snapping;
`prefers-reduced-motion` disables it. The 3D scenes receive the resolved theme as a prop and
recolour their materials and environment to match.

## 3D

Visual direction follows the Luntra reference: dark monoliths, a glowing glass core, violet and
amber rim light, neon edges, ember glow. Light mode renders the same scenes in ceramic tones.

- `components/three/CubeFieldScene.tsx` — the hero. A bowl-shaped field of etched metal monoliths
  with neon edge strips, and a clear glass core (`MeshTransmissionMaterial`) holding a lit orb
  whose point light spills onto the surrounding cubes. The six cubes around the core are the six
  services: the live one rises, its edges and top light up, and it sends a packet into the core.
  The camera orbits the core as the tour advances and leans toward the live cube. Bloom +
  vignette; phones drop MSAA.
- `components/sections/gpu-stage.tsx` — pins the hero for the service tour (intro 0.6 vh, then
  0.55 vh per service), swaps the copy panel, and resolves clicks: a hovered service cube jumps
  to that service, the core steps the tour forward. Clicks are handled at the DOM level from the
  hover state the scene reports, because R3F's own click events did not fire reliably here.
- `components/three/service-icons.tsx` + `components/three/IconCanvas.tsx` — one 3D icon per
  service (split core, glass grid cube, ring cube, waveform slab, stacked panels, prism), drawn
  through drei `View`s into a single fixed, transparent canvas mounted in the layout: six icons,
  one WebGL context. Hovering a card energises its icon. Used by `ServiceCard` on the home bento
  and `/services`.
- `components/three/RoadmapScene.tsx` + `components/sections/workflow-roadmap.tsx` — the neon
  workflow line. An orthographic camera works in section pixels, so the 3D tube and the DOM stage
  labels share one grid; the tube's draw range follows scroll and a hot tip leads it.
- `components/three/WorkflowScene.tsx` — the per-service pipeline on service pages: hover lifts a
  card, click eases the camera to it. Also supports a scroll-scrubbed mode (`scrub` prop).

Labels in the workflow scene are a DOM layer projected from world space (not `drei/Html`, which
dropped the first label on mount).

## Motion

- `components/smooth-scroll.tsx` — Lenis inertial scrolling driven by GSAP's ticker, with
  `ScrollTrigger.update` wired in and a refresh on route change.
- `components/reveal.tsx` — `Reveal` (fade/blur up, optional stagger and scrub parallax) and
  `RevealHeading` (word-by-word rise).
- `components/magnetic.tsx` — buttons ease toward the cursor; `components/tilt.tsx` — cards tip
  with a cursor-tracking glare.
- `components/scroll-progress.tsx` — progress bar; `app/template.tsx` — route transition.
- Buttons carry a hover sheen, lift and press-scale; nav links a sweeping underline.

Every effect checks `prefers-reduced-motion` and `hover: hover` before running.

## Before launch

- `lib/services.ts`, `app/work/page.tsx` — case studies, client logos and metrics are
  illustrative placeholders. Replace with real, approved figures.
- `app/api/contact/route.ts` — validates and logs submissions; connect Resend/Postmark/your CRM
  at the marked TODO.
- `app/privacy/page.tsx`, `app/terms/page.tsx` — template wording, needs legal review.

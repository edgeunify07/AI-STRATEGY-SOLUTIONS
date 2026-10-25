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
| `/` | GPU stage (pinned 3D centrepiece + service tour), 3D agent pipeline, principles, CTA |
| `/services` | All six services |
| `/services/[slug]` | One page per service: own 3D workflow object, capabilities, FAQ, next-service link |
| `/work` | Case studies |
| `/about` | Mission, approach, expertise |
| `/contact` | Working form → `POST /api/contact` |
| `/privacy`, `/terms` | Legal templates |
| 404 | Custom not-found page |

## Theming

Light and dark are driven by CSS custom properties in `app/globals.css` and switched by
`next-themes` (class strategy). `components/theme-toggle.tsx` adds a temporary
`.theme-transition` class to `<html>` so colours crossfade over 420 ms instead of snapping;
`prefers-reduced-motion` disables it. The 3D scenes receive the resolved theme as a prop and
recolour their materials and environment to match.

## 3D

- `components/three/GpuScene.tsx` — the centrepiece: a layered chip package seen from a steep
  isometric angle, built procedurally — a field of silicon packages running past the frame, a
  stepped package base and platform, a glowing retaining wall, a green interposer with lit
  traces, and a stacked die carrying 14x14 instanced compute cores. Scene fog fades the field
  into the page for depth. Each service owns a vertical band of the die; the active band runs a
  travelling wave while the rest of the die blinks over, a radial sprite spills heat onto the
  board, and the matching signal trace lights up and carries a packet into the die. The board
  turns with scroll progress and leans toward the live side. Driven by `components/sections/
  gpu-stage.tsx`, which pins for one viewport per service, swaps the copy panel, and offers a
  rail that jumps (and previews on hover).
- `components/three/WorkflowScene.tsx` — the workflow object. Cards are connected by tube
  connectors with packets that run the chain segment by segment; the card the packet reaches
  lights up. Hover lifts and brightens a card, clicking it eases the camera in (click the
  background to pull back), and dragging orbits the model. Three layouts (`shape` 0/1/2) give
  each service page a distinct object; steps come from `lib/services.ts`. Camera distance and
  model scale adapt to canvas width so nothing crops on phones.

Labels are a DOM layer projected from world space each frame (not `drei/Html`, which dropped
the first label on mount), so they stay crisp and themeable.

Both scenes are loaded with `next/dynamic` (`ssr: false`) and mount only after the theme resolves.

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

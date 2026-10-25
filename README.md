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
| `/` | Hero (3D glass lens), services grid, 3D agent pipeline, principles, CTA |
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

- `components/three/HeroLens.tsx` — refractive glass lens (`MeshTransmissionMaterial`) over an
  animated instanced field, with pointer-follow motion.
- `components/three/WorkflowScene.tsx` — reusable workflow object: nodes, tube connectors and
  travelling pulses, orbit-draggable. Three layouts (`shape` 0/1/2) so each service page has a
  distinct object; steps come from `lib/services.ts`.

Both are loaded with `next/dynamic` (`ssr: false`) and mount only after the theme resolves.

## Before launch

- `lib/services.ts`, `app/work/page.tsx` — case studies, client logos and metrics are
  illustrative placeholders. Replace with real, approved figures.
- `app/api/contact/route.ts` — validates and logs submissions; connect Resend/Postmark/your CRM
  at the marked TODO.
- `app/privacy/page.tsx`, `app/terms/page.tsx` — template wording, needs legal review.

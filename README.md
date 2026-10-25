# AI Strategy Solutions — Next.js redesign

A redesign of aistrategysolution.com built with Next.js 15 (App Router), React 19,
Tailwind CSS v4, react-three-fiber / drei for the 3D scenes, and Framer Motion.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Structure

- `app/page.tsx` — single-page composition
- `components/NeuralScene.tsx` — hero 3D scene (glass core, orbital rings, neural node graph, particles)
- `components/ShapesScene.tsx` — 3D backdrop for the About section
- `components/WorkflowDiagram.tsx` — animated AI agent pipeline (SVG, flowing data packets)
- `components/{Nav,Hero,Services,WorkflowSection,About,Work,Contact,Footer}.tsx`

Both 3D scenes are client-only (`next/dynamic`, `ssr: false`) and all motion respects
`prefers-reduced-motion`.

## Placeholder content to replace

Stats in the hero, the three case studies and the logo marquee in `components/Work.tsx`
are illustrative placeholders — swap in real numbers and clients before going live.
The contact form currently only shows a local confirmation; wire it to your form
endpoint or CRM in `components/Contact.tsx`.

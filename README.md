# Entropy

![Node.js 22](https://img.shields.io/badge/Node.js-22-43853D?logo=nodedotjs&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-111827?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
[![Next.js CI](https://github.com/BasuGM/Procedural-Designs/actions/workflows/nextjs.yml/badge.svg?branch=main&event=push)](https://github.com/BasuGM/Procedural-Designs/actions/workflows/nextjs.yml)

**Play with chaos. Create with order.** Move a few controls and a new composition appears. Every piece has a seed, so the same artwork can be opened again.

- **Fourteen families.** Truchet tiles, Bauhaus shapes, kaleidoscopes, Voronoi cells, honeycombs, Islamic stars, labyrinths, orbits, mosaics, Art Deco, Penrose tilings, circuitry, optical bands, and patchwork.
- **The seed is the piece.** The same seed and the same controls draw the same picture, in this browser and in a shared link.
- **A studio you can play.** Mutate a piece, fuse a second pattern over it, or push the drawing around with the pointer.

![The home page. Red Circle, a featured Bauhaus piece, sits beside the title, and the catalog starts underneath.](docs/images/hero.jpg)

The home page. **Red Circle**, a featured Bauhaus piece, sits beside the title. **Create** starts a new composition. **Remix featured** opens that piece in the studio. The catalog starts underneath.

## Quick start

Use npm and Node.js 22.

```sh
npm ci
npm run dev
```

Open [Entropy locally](http://localhost:3000). Choose **Create** for a new piece, or [remix the featured Bauhaus](http://localhost:3000/studio).

## Screens

![The studio. A Truchet tiling fills the canvas, with Surprise Me, Mutate, export, and share along the bottom, and the pattern families in a side panel.](docs/images/studio.jpg)

The studio is one canvas and a panel of controls. Density, chaos, curvature, palette, symmetry, and motion all rewrite the same seed. **Surprise Me** jumps to a new composition. **Mutate** nudges the unlocked controls. Gravity and Brush are pointer modes: drag to bias the next mutation, or draw a stroke that becomes part of the seed. Export writes a PNG, an SVG when the family allows it, or a short WebM.

![Explore. Family, mood, and palette filters sit above a wall of seeded pieces.](docs/images/explore.jpg)

Explore is an endless wall. Filter by family, mood, or palette, then open a piece. Remix sends it to the studio. Copy keeps a link. Save stores it in this browser.

![Evolve. One Truchet parent and a row of children, each a single mutation of that parent.](docs/images/evolve.jpg)

Evolve shows one parent and nine children. Each child is one operator: density, chaos, complexity, flow, rotation, symmetry, palette, seed, or layering. Pick a child and it becomes the next parent.

![Learn. Six demos: seeds, a Truchet tile, Voronoi cells, rotational symmetry, domain-warped noise, and a labyrinth filling by wave-function collapse.](docs/images/learn.jpg)

Learn is six short demos of the same engines the studio uses: seeds, a single Truchet tile, Voronoi sites, rotational symmetry, domain-warped noise, and a wave-function collapse that fills a labyrinth one cell at a time.

![Collections. Six of the nine curated studies, including Geometry in Motion, Beautiful Chaos, and Architectural Patterns.](docs/images/collections.jpg)

Collections are nine edited sets. A card still opens in the studio with its seed intact.

## One picture

A seed picks the numbers. A family turns those numbers into geometry. The canvas paints that geometry, then a light post pass can add grain, glow, or warp.

```mermaid
flowchart TD
    accTitle: How a piece is drawn
    accDescr: A seed and the studio controls choose a pattern family. The family builds geometry. The canvas paints it, and an optional post pass adds grain, glow, or warp. The same inputs draw the same picture.
    seed["Seed and controls"] --> family["Pattern family"]
    family --> geometry["Geometry"]
    geometry --> paint["Canvas paint"]
    paint --> post["Grain, glow, warp"]
```

Labyrinth and Circuitry can take a second path. Direct mode draws the mesh immediately. Collapse mode fills the grid with wave-function collapse, and falls back to the direct mesh if the solver contradicts itself. [Solver](lib/engine/wfc.ts) · [Pipeline](lib/engine/pipeline.ts)

<details>
<summary>What stays fixed when you share a piece</summary>

- **Family.** One of the fourteen engines.
- **Seed.** A short string. Change it and the picture changes. Keep it and the picture returns.
- **Geometry.** Density, chaos, curvature, thickness, spacing, rotation, and the other sliders that family exposes.
- **Symmetry.** None, mirror, radial, rotational, kaleidoscopic, and the rest. Copies and angle apply when the mode folds around a center.
- **Appearance.** Palette, background, contrast, grain, glow, and warp.
- **Fusion.** An optional second family, painted over the first at a blend.
- **Motion.** Rotate, breathe, color cycle, wave, pulse, or evolve, plus a speed.

[Config schema](lib/config/schema.ts) · [Share links](lib/config/url.ts) · [Mutations](lib/evolve/mutate.ts)

</details>

## Places

| Route | What you can do |
| --- | --- |
| [`/`](http://localhost:3000/) | Featured piece, the catalog, collection covers, and three mood rows. |
| [`/explore`](http://localhost:3000/explore) | An endless wall. Filter by family, mood, or palette, then remix, copy, or save. |
| [`/collections`](http://localhost:3000/collections) | Nine studies, from Geometry in Motion to Minimal Compositions. |
| [`/saved`](http://localhost:3000/saved) | Favorites, recent studio edits, and palettes kept in this browser. |
| [`/evolve`](http://localhost:3000/evolve) | Nine mutations from one parent. Pick a child and branch again. |
| [`/learn`](http://localhost:3000/learn) | Six demos: seeds, Truchet, Voronoi, symmetry, noise, and collapse. |
| [`/studio`](http://localhost:3000/studio) | Draw, mutate, fuse, and export. The panel locks any control you want a mutation to leave alone. |

## Shareable views

A link carries the piece. The query `c` is the configuration, encoded so it can live in a URL. Invalid payloads fall back to a safe default. The studio opens on Truchet when `c` is missing.

Studio and Evolve both read `c`. Explore, a collection, and Saved can also carry `piece`, which opens that artwork over the page you were on.

## Interface

The home page is a title, one featured canvas, and rows you can scroll sideways, then a masonry wall. From 1024px up, the studio keeps the controls in a side panel. Below that, the header collapses to a menu and the tools sit under the canvas. Geist and Geist Mono carry the type.

Drawing is Canvas 2D, so a seed paints the same way in every browser. Grain, glow, warp, and pointer gravity can run as a WebGL pass over that bitmap. Favorites, recent edits, and saved palettes stay in this browser. No account.

## Developer notes

<details>
<summary>Commands</summary>

- `npm run dev` starts the development server. `npm run build` and `npm start` build and serve the production app.
- `npm run typecheck` generates route types, then runs `tsc --noEmit`. `npm run lint` runs ESLint.
- `npm test` runs the Vitest suite.
- `npm run test:e2e` runs Playwright against Chromium. The config starts the app on port 3456.

```sh
npm test
npx playwright install chromium
npm run test:e2e
```

</details>

<details>
<summary>Architecture</summary>

- **Routes.** `app/` is the App Router. Studio and Evolve read the share link with `useSearchParams`, so those pages can be prerendered.
- **Engines.** `lib/engine/registry.ts` lists the families. Each engine builds geometry and paints it. `lib/engine/pipeline.ts` is the shared paint path, including an optional fusion overlay.
- **State.** A Zustand store holds the open piece, the undo stack, and the pointer mode. Saved pieces live in `localStorage` on this browser.
- **Play.** `lib/evolve/mutate.ts` is the nine operators. Locked controls are left alone. `lib/engine/wfc.ts` is the optional collapse solver for labyrinths and circuitry.

</details>

<details>
<summary>GitHub Actions and Pages</summary>

[Next.js CI](https://github.com/BasuGM/Procedural-Designs/actions/workflows/nextjs.yml) runs typecheck, lint, unit tests, a production build, and Chromium tests on pushes and pull requests to `main`.

The [Pages workflow](https://github.com/BasuGM/Procedural-Designs/actions/workflows/pages.yml) exports the site under the repository base path and deploys it through the `github-pages` environment. Set the Pages source to **GitHub Actions** before the first deployment. The published address is `https://basugm.github.io/Procedural-Designs/`.

```sh
ENTROPY_STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/Procedural-Designs npm run build
```

The static files land in `out/`. A normal `npm run build` leaves the app as a server build and does not export.

</details>

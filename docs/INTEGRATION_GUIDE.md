# INTEGRATION_GUIDE.md

## Phase 07 verified package installation

The package is prepared but **not published**. Install the locally generated tarball:

```bash
npm pack                        # in Digital Network Earth
npm install ./digital-network-earth-0.1.0-dev.0.tgz three@0.180.0
```

The tarball includes `dist/*.js`, `dist/**/*.d.ts`, and `assets/geography/runtime/land-particles.bin` + manifest. Core import (`digital-network-earth`) needs only `three`. The `./react` entry exports `<DigitalEarth />` and `<DigitalEarthScene />`; the R3F implementation is loaded lazily, but consumers importing this entry should install `@react-three/fiber` (plus `react`/`react-dom`) to satisfy the optional peer. `./standalone` maps to `dist/standalone.js` with declarations at `dist/standalone/mount.d.ts`.

Next.js 15 App Router consumers must add the following to `next.config.ts` (verified with Next 15.5.7):

```ts
const config = {
  outputFileTracingRoot: process.cwd(),
  transpilePackages: ["digital-network-earth"],
  webpack: (cfg) => {
    cfg.resolve.alias["@react-three/fiber"] =
      require("node:path").resolve(process.cwd(), "node_modules/@react-three/fiber");
    return cfg;
  },
};
```

Use a `"use client"` component with `dynamic(() => import("./earth-client"), { ssr: false })`; copy `land-particles.bin` and its manifest into `public/`. Without the webpack alias, Next externalizes the optional R3F peer into a browser `require` that throws at runtime.

## Phase 05 verified integration patterns

Vanilla: `import { mountDigitalEarth } from "digital-network-earth"; const handle = await mountDigitalEarth(container, { assetUrl, preset: "reference-network" });` — handle exposes `updateConfig`, `pause`, `resume`, `reset`, `getStats`, `getContextState`, `dispose`. Asset is local/bundled; no CDN or runtime Natural Earth download.

React standalone: `import { DigitalEarth } from "digital-network-earth/react"; <DigitalEarth config={{ assetUrl, preset: "cyber-cyan" }} />` — Strict Mode safe, disposes cleanly.

R3F scene-only: `import { DigitalEarthScene } from "digital-network-earth/react"; <Canvas><DigitalEarthScene config={{ assetUrl }} /></Canvas>` — reuses existing Canvas, scene, camera and frame loop; no second WebGL context.

Next.js client: fixture in `examples/nextjs-client` uses a `"use client"` component and `next/dynamic` with `ssr: false`. Fixture build was not executed (Next.js not installed); compatibility is source-level only.

Animated space background (Phase 06): set `background: { enabled: true, mode: "transparent", starDensity: 0.6, movementSpeed: 0.1, starColors: ["#22D3EE", "#8B5CF6"], galaxyGlow: false }`. The background is a separate shader-driven layer with three parallax depth layers; it counter-rotates against the Earth so its motion is independent. `mode: "consumer"` disables built-in stars so the consumer's own background is preserved; `mode: "builtin"` enables galaxy illumination. Reduced-motion freezes background animation. A full interactive control panel demonstrating every option is available at `demo/premium.html`.

Transparent mode: `background.mode: "transparent"` is the default; the Earth does not set a page background.

The portfolio is not modified. Future consumer integration patterns below remain documented for context.

## Vanilla JavaScript / TypeScript

Use the core entry point with an existing Three.js renderer and scene, or the standalone adapter that owns its renderer. Consumers retain ownership of their renderer/camera when using scene injection. Must work without React installed.

## React standalone

`<DigitalEarth config={...} />` owns one Canvas and container. Suitable for pages without an existing R3F scene.

## React Three Fiber scene-only

`<DigitalEarthScene config={...} />` must be rendered inside an existing Canvas. It reads scene/camera from R3F context and adds the engine group. It must never create a nested Canvas or a second WebGL context.

## Next.js client components

React adapters must be imported behind a `'use client'` boundary. Module scope must not access `window`/`document`. Verified in Phase 17.

## Existing Three.js scene

Inject `instance.group` into the consumer scene; call `instance.update`, `pause`, `resume`, `reset` and `dispose` explicitly. The library never disposes consumer-owned resources.

## Multiple instances

Each instance has its own clock, group and resources. Verify renderer capacity and measure in Phase 15.

## Portfolio-specific integration (Phase 21 only)

Existing component: `D:\projets\hariombalang\src\components\canvas\Earth.jsx`. It currently loads `./planet/scene.gltf` with `useGLTF` and owns an R3F `<Canvas>` with `fov 45`, `position [-4,3,6]`, `dpr [1,1.5]`, `autoRotate` via Drei `OrbitControls`, `enableZoom={false}`, polar angles locked to `Math.PI / 2`, WebGL recovery and near-viewport deferred loading. Used in `src/components/Contact.jsx` inside a responsive container (`h-[350px]`, `md:h-[550px]`, `xl:flex-1`).

Portfolio baseline: React 19, React DOM 19, Three.js 0.180.0, R3F 9, Drei 10, Vite 8.

Future integration must preserve: Contact section layout, responsive behavior, technology balls, animated stars, typewriter effects, rotating borders, unrelated 3D components and animations, owner-approved visual behavior. No nested Canvas, no unnecessary WebGL context, no duplicate Three.js copy, no added startup latency.

### Migration and rollback strategy (planned)

1. Branch in the portfolio only after explicit Phase 21 approval.
2. Replace the GLTF `<primitive>` inside the **existing** Canvas with the scene-only adapter; keep camera, controls wrapper, loader and recovery behavior intact.
3. Verify visual parity and all preserved effects at the responsive matrix widths.
4. Roll back by restoring the original `Earth.jsx` from Git; no library files are changed in rollback.
5. Do not remove or disable the original Earth until owner approval after verification.

## CSP and transparency notes

Library runtime requires no inline scripts or external services. README badge/banner services are presentation only. Transparent background must be verified in the host page layout, not only in an isolated demo.

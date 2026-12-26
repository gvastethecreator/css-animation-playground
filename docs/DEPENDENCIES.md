# Dependency notes

Use Node 26 and the pinned pnpm 12.30.1. Run `pnpm install --frozen-lockfile` to reproduce the versions in the lockfile. Keep Vite+ and its Vite core alias in the workspace catalog in sync with the Vite+ package.

## Editor

- React renders the editor. Zustand holds view settings and playback state. The undo history owns the animation.
- Tailwind runs as a Vite plugin. Host Grotesk and Spline Sans Mono are self-hosted with Fontsource. Lucide supplies the toolbar icons.
- Three.js and its GLTF loader load on demand for 3D models. Keep the runtime and its types on the same revision.

## Export and verification

The player and the generators share curve functions. A CSS export needs no library. GSAP, Anime.js and Three.js snippets use the corresponding engine in the receiving page. Keep Anime.js at 3.2.2 for the exported `anime()` API. Its newer major versions use different APIs.

Vite+ runs the dev server, build, Oxfmt, Oxlint and Vitest. TypeScript checks the app and tests. Testing Library renders controls in jsdom. Use a browser to verify pointer capture, geometry, playback and WebGL.

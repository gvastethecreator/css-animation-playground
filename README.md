<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/header/document.svg?title=CSS+Animation+Playground&subtitle=Design%2C+animate%2C+and+export+spatial+motion&logo=css3&theme=violet&align=center&mode=dark" />
    <img alt="CSS Animation Playground — design, animate, and export spatial motion" src="https://shieldcn.dev/header/document.svg?title=CSS+Animation+Playground&subtitle=Design%2C+animate%2C+and+export+spatial+motion&logo=css3&theme=violet&align=center&mode=light" />
  </picture>
</p>

<p align="center">
  <a href="https://github.com/gvastethecreator/css-animation-playground/actions/workflows/ci.yml"><img alt="CI status" src="https://shieldcn.dev/github/ci/gvastethecreator/css-animation-playground.svg?workflow=CI&branch=main&variant=secondary&size=xs" /></a>
  <a href="https://gvastethecreator.github.io/css-animation-playground/"><img alt="Open the live playground" src="https://shieldcn.dev/badge/live-playground-7c3aed.svg?logo=githubpages&variant=branded&size=xs" /></a>
  <a href="https://nodejs.org/"><img alt="Node.js 22 or newer" src="https://shieldcn.dev/badge/runtime-Node.js%2022%2B-339933.svg?logo=nodedotjs&logoColor=fff&variant=branded&size=xs" /></a>
  <a href="https://github.com/gvastethecreator/css-animation-playground/stargazers"><img alt="GitHub stars" src="https://shieldcn.dev/github/stars/gvastethecreator/css-animation-playground.svg?variant=secondary&size=xs" /></a>
  <a href="LICENSE"><img alt="MIT license" src="https://shieldcn.dev/github/license/gvastethecreator/css-animation-playground.svg?variant=secondary&size=xs" /></a>
</p>

Record a movement by dragging an object, then tune each key and curve in the same editor. Copy the result as CSS, GSAP, Anime.js or Three.js.

[Open the live playground](https://gvastethecreator.github.io/css-animation-playground/) ·
[Source and issues](https://github.com/gvastethecreator/css-animation-playground)

The project uses **pnpm on Node.js** with **Vite+ on Vite 8**,
**React 19 + TypeScript**, **Tailwind CSS 4**, **Vitest 5**, **OXC**
(`oxlint` + `oxfmt`).

## Product tour

| Card workbench                                                                                         | Image playground                                                                                                    |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/assets/screenshots/card-workbench.webp" alt="CSS 3D card editor with stage controls" /> | <img src="docs/assets/screenshots/paper-media.webp" alt="Generated paper mechanism loaded into the image editor" /> |
| **GSAP export**                                                                                        | **Responsive editor**                                                                                               |
| <img src="docs/assets/screenshots/gsap-export.webp" alt="GSAP timeline beside the animated card" />    | <img src="docs/assets/screenshots/mobile-editor.webp" alt="Full mode on a phone" />                                 |

## Features

- Easy mode shows the whole motion as a trail of poses. Record with the pointer, touch or arrow keys, or start from one of 57 moves.
- Full mode adds numeric controls, axis handles, grouped tracks, multi-selection and a speed editor. Switching modes preserves the document and undo history.
- Animate a card, cube, text, image, WebM video or GLB/GLTF model. The 3D viewer loads on demand.
- Save the current document and uploaded media in local storage. Undo and redo keep up to 50 snapshots during the session.
- Export CSS, GSAP, Anime.js or Three.js using the same timeline and track controls as playback.

## Stack

| Layer                     | Tool                                                        |
| ------------------------- | ----------------------------------------------------------- |
| Runtime                   | React 19 + TypeScript                                       |
| Dev / build               | Vite+ on Vite 8                                             |
| Styling                   | Tailwind CSS 4                                              |
| UI state                  | Zustand 5 (small, UI-only state)                            |
| History / persistence     | Local hooks (`useHistoryManager`, `useStageElementManager`) |
| 3D                        | Three.js                                                    |
| Recommended animation lib | GSAP                                                        |
| Tests                     | Vitest 5 + Testing Library + jsdom                          |
| Lint / format             | OXC (`oxlint`, `oxfmt`)                                     |
| Package manager           | pnpm                                                        |

## Quick start

### Requirements

- **pnpm** `>=12.10.0`
- **Node.js** 26 LTS (see `engines` for other supported versions)

### Install

```bash
pnpm install
```

### Develop

```bash
pnpm run dev
```

The local server defaults to `http://127.0.0.1:3000`. Set `VITE_HOST` only
when the development server must be reachable from another interface.

The editor stores the current document and uploaded media in this browser.
Undo history lasts for the session. There are no accounts, analytics or
application telemetry.

## Scripts

The most important scripts are listed below. Several of them also write
timestamped logs to `logs/` via `scripts/run-with-log.mjs`.

| Script                   | Description                                         |
| ------------------------ | --------------------------------------------------- |
| `pnpm run dev`           | Start the dev server with Vite+                     |
| `pnpm run tray`          | Open the optional local server tray icon on Windows |
| `pnpm run check`         | Run the integrated Vite+ checks                     |
| `pnpm run typecheck`     | Run `tsc --noEmit`                                  |
| `pnpm run lint`          | Run `oxlint --deny-warnings`                        |
| `pnpm run lint:fix`      | Auto-fix lint issues with OXC                       |
| `pnpm run format`        | Format the project with `oxfmt`                     |
| `pnpm run format:check`  | Verify formatting without writing                   |
| `pnpm run test`          | Run the Vitest suite                                |
| `pnpm run test:watch`    | Run the suite in watch mode                         |
| `pnpm run test:coverage` | Generate coverage reports in `coverage/`            |
| `pnpm run build`         | Build for production into `dist/`                   |
| `pnpm run preview`       | Preview the local production build                  |
| `pnpm run clean`         | Remove `dist/`, `coverage/`, and `logs/`            |

## Usage flow

1. Choose an object and a move, or press **R** to record a gesture.
2. Select a pose to change its values. Select a curve to change the speed of that stretch.
3. Press **M** for Full mode. Drag numbers, add keys with the diamonds or box-select keys in the timeline.
4. Press **Space** to play. Select **Code**, choose a format and use **Copy code**.

See the [usage guide](docs/USAGE.md) for keyboard shortcuts and setup for each export.

## Documentation

- `docs/README.md`: index of project documentation.
- `docs/USAGE.md`: how to run the local editor.
- `docs/DEPENDENCIES.md`: dependency notes and migrations.
- `CONTRIBUTING.md`: how to contribute.
- `CHANGELOG.md`: release notes.
- `SECURITY.md`: how to report vulnerabilities.

## Support

If this playground helps your work, you can support its maintenance through
[GitHub Sponsors](https://github.com/sponsors/gvastethecreator) or
[Ko-fi](https://ko-fi.com/gvaste).

## License

[MIT](./LICENSE).

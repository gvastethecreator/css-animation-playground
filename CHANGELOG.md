# Changelog

All notable changes to **CSS Animation Playground** are documented here. The format
is based on [Keep a Changelog](https://keepachangelog.com/) and the project
adheres to [Semantic Versioning](https://semver.org/) as far as the
application surface allows.

## [Unreleased]

### Added

- Easy and Full modes share the same document, poses, clipboard and undo history. Record gestures with a pointer, touch or keyboard.
- Explore 57 illustrated moves, edit values with arithmetic, select grouped keys and adjust individual speed curves.
- Export CSS, GSAP, Anime.js and Three.js with per-track timing, elastic controls and the same transform order as the preview. Three.js now rotates around Y in the same direction as CSS.
- Safe `clean` command and dependency maintenance VS Code tasks.
- Minimal GitHub Actions CI running `typecheck`, `lint`, `test`, and `build`.
- `CONTRIBUTING.md`, `SECURITY.md`, and `CODE_OF_CONDUCT.md`.
- MIT `LICENSE`.
- Export checks cover copy fidelity and the generated timeline for each engine.

### Changed

- Updated Vite+ to 1.12, TypeScript to 7.1, Three.js to r188 and jsdom to 31. Tests use the Vitest 5 runner in Vite+.
- Kept the pnpm 12.0.0 pin and disabled the global virtual store.
- Refreshed the social preview and added an optional tray launcher for local development.
- Vite, Vitest, Oxlint, and Oxfmt now come from the integrated Vite+
  toolchain; `pnpm-workspace.yaml` keeps Vite core and Vite+ aligned.
- The development server now binds to `127.0.0.1` by default.
- Documented Node 26 as the recommended runtime and aligned the supported ranges with the test stack.
- README and remaining live docs translated to English.
- Header "View source on GitHub" link now points to
  `https://github.com/gvastethecreator/css-animation-playground`.
- `.vscode/settings.json` no longer carries a personal local path.
- `package.json` now declares the project name, description, keywords,
  `repository`, `homepage`, and `bugs` fields for the public repository.
- Anime.js exports use the version 3 API.

### Fixed

- The Node `--localstorage-file` warning that surfaced once per Vitest
  worker under Node 25 is now suppressed via `NODE_NO_WARNINGS=1` in
  `scripts/run-with-log.mjs` for `test`, `coverage`, `lint`, `lint-fix`,
  and `check` labels.

### Removed

- Removed the superseded editor panels and their independent resize and preview code.
- Removed duplicate lint and format configuration.

## [0.2.0] - 2026

### Added

- Lazy-loaded Three.js canvas with suspense fallback.
- Track solo/mute controls, multi-keyframe selection, and a condensed
  timeline view.
- `useResourceLoader` and `useThreeSetup` hooks.
- Resource loaders for images, video (`webm`), and `.glb` / `.gltf` models.

### Changed

- Stack upgraded to Bun-first tooling on top of Vite+ / Vite 8, React 19,
  TypeScript 5.8, Tailwind CSS 4, Vitest 4, and OXC (`oxlint`, `oxfmt`).
- `tsconfig.json` switched to `moduleResolution: "bundler"`.
- Source maps disabled in production builds.

### Fixed

- Localstorage polyfill for Node 25+ in `tests/setup.ts`.

## [0.1.0] - Initial prototype

- Interactive stage for CSS 3D transforms.
- Visual sidebar, keyframe timeline, and code export.

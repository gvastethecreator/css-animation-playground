# Agent rules

Always-on rules for CSS Animation Playground.

## Stack and workspace

- Keep `packageManager` at `pnpm@12.30.1`. Do not change manager, bundler, or framework without approval.
- Log sink is `logs/` via `scripts/run-with-log.mjs`. Other folders must not collect logs.
- Do not write tickets under tracked `docs/`. Live operator notes belong in `.scratch/`. Never print or commit secrets.

## Core mandate

Act as a careful senior frontend engineer. Add features, refactor, and fix bugs. Keep changes small, typed, and consistent with the rules below.

## Architecture

- Root component: `App.tsx` and `hooks/useEditor.ts` orchestrate editable state, timeline, stage, and export. State flows down. Events flow up.
- History-backed document state: `useHistoryManager` (`hooks/useHistoryManager.ts`). Owns undo/redo, snapshots, and `localStorage` for the editable document (`transforms`, `animationData`, `timelineDuration`, `trackControls`, `engineConfig`, and related fields). Any undoable user action must end in `commitChanges`.
- Timeline document (duration, looping, direction, easing, play-on-click) is undoable. Timeline runtime (playhead, playing, preview FPS) stays in the Zustand store and does not create undo entries.
- Stage element and media: `useStageElementManager` (`hooks/useStageElementManager.ts`). Owns the selected stage element and upload/persistence of images, video, and `.glb` / `.gltf` models.
- Ephemeral UI and runtime: Zustand at `store/useAppStore.ts` (editor mode, selected engine, scene settings, playhead). Do not put document state here.
- Reusable UI lives in `components/`. The filmstrip lives in `components/easy/` and the timeline in `components/full/`.
- Deterministic policy lives in `utils/`. Effectful hooks and UI adapters call those modules. Playback time mapping is `utils/playbackClock.ts`. Document-to-Three pose is `utils/threeTransform.ts`. Transform/filter CSS strings are `utils/styleUtils.ts`.
- `.glb` / `.gltf` visualization is correct only in Three.js mode. `ThreeCanvas` loads on demand.

## Code rules

### State and logic

- Do not add a global reducer store (Redux, MobX, and similar). Zustand is UI-only. Document state goes through `useHistoryManager`.
- Do not call `localStorage` from a React component. Persistence goes through `useHistoryManager` or `useStageElementManager`.
- For undoable actions, call `commitChanges` at interaction end (mouse up, change commit).
- Put new shared complex logic in `hooks/`. Shared types go in `types.ts`. Component props stay in the component file.

### Components

- New components live in `components/`.
- Use functional components with React Hooks.
- Type every props object with a TypeScript interface.
- Use `React.memo` on pure components that re-render often with the same props.
- Style with Tailwind CSS. Do not add CSS-in-JS or new `.css` files.

### Quality gates

- Format: `pnpm run format` (oxfmt).
- Lint: `pnpm run lint` (oxlint `--deny-warnings`).
- Tests: `pnpm run test` (Vitest 5 + Testing Library + jsdom). Add or update tests when behavior changes. For new export branches, extend the nearest `CodeOutputPanel` test.
- Typecheck: `pnpm run typecheck` (`tsc --noEmit`).
- Build: `pnpm run build`.

# Usage guide

How to run the local editor and the quality scripts.

## Record a movement

Choose a card, cube, text, image, video or model from **Object**. Drop files on the stage or use **Choose a file** in Full mode. Images, WebM video and self-contained GLB or GLTF files are supported. Browser storage limits apply. **Random model** downloads a sample.

Pick Move, Turn, Scale or Skew. Press **R**, drag the object and release. For keyboard recording, hold the arrow keys and finish with Enter. Escape cancels. Each take lasts up to ten seconds and produces up to eight poses. A new take replaces only the two properties you recorded.

In Easy mode, drag a pose to retime it or use the arrow keys to move it by 10 ms (100 ms with Shift). Click a stretch to change its speed. **Several speeds** means its tracks have different curves. Choosing a speed applies it to all of them.

## Refine the animation

Press **M** to switch modes. Full mode shows the same keys, values and undo history. On phones, switch between Numbers, Time, Speed and Code below the stage. Swipe a track label to reach Solo and Mute.

- Drag a number to adjust it. Shift gives finer control and Alt gives larger steps. Click to type arithmetic such as `360/8` or `+=5`. Press Enter to accept or Escape to cancel.
- Use a diamond to animate a property. Editing an animated value writes a key at the current time. Removing the last key keeps the displayed value.
- Drag a key, group marker or pose. Hold Alt to duplicate or Shift to snap to frames. Drag an empty area to select several keys. Right-click or press Delete to remove them.
- Click a key to edit the speed that follows it. Drag the curve handles or use the arrow keys. Click the ruler to clear the selection and edit the default speed.
- Ctrl + wheel zooms the timeline under the pointer. Shift + wheel scrolls. Drag the end flag to change the duration, holding Alt to stretch all tracks. Double-click the top edge to collapse the timeline.
- Press Space to play, L to loop, Home or End to seek, and J or K to jump between keys. Press **?** for all shortcuts. With reduced motion enabled, press Play to start a preview.
- Ctrl C and Ctrl V work across modes. Ctrl Z undoes an edit, including Start over. Ctrl Shift Z redoes it.

## Use the code

Choose a format in **Code**. Copy code uses the current format even while the Speed panel is open. Solo and mute apply to the exported animation. The editor camera, backdrop, guides and separated layers stay in the playground.

For CSS, GSAP and Anime.js, place a centered `.element` inside a `.parent` with the same dimensions. Set both to the size of your artwork. The sample card measures 300 by 380 CSS pixels. Apply the CSS to the page or run the JavaScript as a module after the elements exist. Resolve the imports with your bundler. The Anime.js export targets version 3.2.2.

The Three.js module uses GSAP for timing. Add `mover` to your scene, attach your centered mesh to `shape` and render the scene with the generated camera. One unit equals one CSS pixel. The module handles rotation, pivot, scale, skew and opacity. The camera also follows saved perspective origins. CSS filters, shadows and rounded corners have no direct Three.js equivalent.

## Local development

### Install

Use Node.js 26 and the pinned pnpm 12.30.1. Other supported Node versions are listed in `package.json`.

```bash
pnpm install
```

### Develop

```bash
pnpm run dev
```

The server binds to `127.0.0.1:3000` by default. Set `VITE_HOST` if the server must listen on another interface.

### Quick validation

```bash
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
```

## Logs

The main scripts write output to `logs/`:

- `typecheck.latest.log`
- `lint.latest.log`
- `test.latest.log`
- `build.latest.log`

Timestamped copies stay on disk for local audit.

## VS Code tasks

`.vscode/tasks.json` lists daily tasks first: Dev, Tray, Test, Watch, Lint, Format, Types, Check, Build. Preview, Coverage, Clean, Install, Outdated, and Audit follow.

## Notes

- The Three.js engine loads on demand.
- 3D models visualize correctly only in Three.js mode.
- Local storage keeps the current document, configuration and selected media. Undo history lasts for the session.

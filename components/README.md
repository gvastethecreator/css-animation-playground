# Components

The editor hook supplies one history-backed document to the stage and both modes. The Easy film and Full timeline use the same key IDs, sampling and clipboard. Changes made during a captured gesture commit together.

- `Stage.tsx` lays out the object, `Chrono.tsx` projects its corners, and `full/AxisHandles.tsx` draws the controls.
- `easy/` contains pose editing. `full/` contains the numeric controls, speed editor and tracks.
- `ThreeCanvas.tsx` loads only for a 3D model.
- `CodeOutputPanel.tsx` displays the same string that goes to the clipboard.

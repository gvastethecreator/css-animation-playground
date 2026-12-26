import { Maximize } from 'lucide-react';
import type { EditorProps } from '../../hooks/useEditor';
import { Tools } from '../ModeSwitch';
interface Props extends EditorProps {
  scale: number;
  zoom: (s: number) => void;
}
export function StageStrip({ ed, scale, zoom }: Props) {
  const { uiState: ui, setUiState: set } = ed.app;
  return (
    <div className="strip">
      <Tools ed={ed} />
      <button aria-pressed={ed.moments} onClick={() => ed.showMoments(!ed.moments)}>
        Moments
      </button>
      <button aria-pressed={ed.guides} onClick={() => ed.showGuides(!ed.guides)}>
        Guides
      </button>
      <button aria-pressed={ui.showGrid} onClick={() => set({ showGrid: !ui.showGrid })}>
        Grid
      </button>
      {ui.showGrid && (
        <button onClick={() => set({ alignGridToView: !ui.alignGridToView })}>
          {ui.alignGridToView ? 'Facing you' : 'On the floor'}
        </button>
      )}
      <div className="sp" />
      <div className="zm">
        <button onClick={() => zoom(scale / 1.2)} title="Zoom out">
          −
        </button>
        <output>{Math.round(scale * 100)}%</output>
        <button onClick={() => zoom(scale * 1.2)} title="Zoom in">
          +
        </button>
      </div>
      <button onClick={() => ed.view(undefined)}>Fit</button>
      <button onClick={() => zoom(1)}>100%</button>
      <button onClick={() => ed.hide(!ed.bare)}>{ed.bare ? 'Show panels' : 'Hide panels'}</button>
      <button
        className="ib"
        title="Fullscreen"
        onClick={() =>
          document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
        }
      >
        <Maximize size={16} />
      </button>
    </div>
  );
}

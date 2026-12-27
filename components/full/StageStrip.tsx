import { useWords } from '@/components/Language';
import { Maximize } from 'lucide-react';
import type { EditorProps } from '../../hooks/useEditor';
import { Tools } from '../ModeSwitch';
interface Props extends EditorProps {
  scale: number;
  zoom: (s: number) => void;
}
export function StageStrip({ ed, scale, zoom }: Props) {
  const { word } = useWords();
  const { uiState: ui, setUiState: set } = ed.app;
  return (
    <div className="strip">
      <Tools ed={ed} />
      <button aria-pressed={ed.moments} onClick={() => ed.showMoments(!ed.moments)}>
        {word('Moments')}
      </button>
      <button aria-pressed={ed.guides} onClick={() => ed.showGuides(!ed.guides)}>
        {word('Guides')}
      </button>
      <button aria-pressed={ui.showGrid} onClick={() => set({ showGrid: !ui.showGrid })}>
        {word('Grid')}
      </button>
      {ui.showGrid && (
        <button onClick={() => set({ alignGridToView: !ui.alignGridToView })}>
          {ui.alignGridToView ? word('Facing you') : word('On the floor')}
        </button>
      )}
      <div className="sp" />
      <div className="zm">
        <button onClick={() => zoom(scale / 1.2)} title={word('Zoom out')}>
          −
        </button>
        <output>{Math.round(scale * 100)}%</output>
        <button onClick={() => zoom(scale * 1.2)} title={word('Zoom in')}>
          +
        </button>
      </div>
      <button onClick={() => ed.view(undefined)}>{word('Fit')}</button>
      <button onClick={() => zoom(1)}>100%</button>
      <button onClick={() => ed.hide(!ed.bare)}>{ed.bare ? word('Show panels') : word('Hide panels')}</button>
      <button
        className="ib"
        title={word('Fullscreen')}
        onClick={() =>
          document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
        }
      >
        <Maximize size={16} />
      </button>
    </div>
  );
}

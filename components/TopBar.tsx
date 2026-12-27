import { useWords, Language } from '@/components/Language';
import { Undo2, Redo2, RotateCcw, Code, HelpCircle } from 'lucide-react';
import type { EditorProps } from '../hooks/useEditor';
import { STAGE_STYLES, VIEW_PRESETS, type StageElement, type StageStyleName } from '../types';
import { ModeSwitch } from './ModeSwitch';
export const objects = { card: 'Card', cube: 'Cube', text: 'Text', image: 'Your image or video', model: '3D model' };
export function TopBar({ ed }: EditorProps) {
  const { word, term } = useWords();
  const { media, app } = ed;
  return (
    <header>
      <div className="brand">
        <svg width="34" height="24" viewBox="0 0 34 24" aria-hidden>
          <path d="M1 6l9-2v16l-9-2z" fill="none" stroke="#f0eeeb" strokeOpacity=".4" strokeWidth="1.5" />
          <path d="M9 5l10-2v18L9 19z" fill="none" stroke="#f0eeeb" strokeOpacity=".7" strokeWidth="1.5" />
          <path d="M19 3h13v18H19z" fill="var(--now)" />
        </svg>
        <span>css-animation-playground</span>
      </div>
      <Language />
      <ModeSwitch ed={ed} />
      <button
        className="movesb"
        aria-expanded={ed.overlay === 'moves'}
        onClick={() => ed.open(ed.overlay === 'moves' ? null : 'moves')}
      >
        {word('Moves')}
      </button>
      <label className="menu">
        <span className="l">{word('Object')}</span>
        <select
          aria-label={word('Object')}
          value={media.stageElement}
          onChange={(e) => media.setStageElement(e.target.value as StageElement)}
        >
          {Object.entries(objects).map(([k, v]) => (
            <option value={k} key={k}>
              {term(v)}
            </option>
          ))}
        </select>
      </label>
      {!ed.full && (
        <label className="menu">
          <span className="l">{word('Seen from')}</span>
          <select
            aria-label={word('Seen from')}
            value={app.uiState.isExploded ? 'Layers apart' : ed.seen}
            onChange={(e) => ed.preset(e.target.value)}
          >
            <option value="">{word('As posed')}</option>
            {Object.keys(VIEW_PRESETS).map((k) => (
              <option value={k} key={k}>
                {term(k)}
              </option>
            ))}
            <option value="Layers apart">{word('Layers apart')}</option>
          </select>
        </label>
      )}
      <label className="menu">
        <span className="l">{word('Backdrop')}</span>
        <select
          aria-label={word('Backdrop')}
          value={app.stageStyle}
          onChange={(e) => app.setStageStyle(e.target.value as StageStyleName)}
        >
          {Object.keys(STAGE_STYLES).map((k) => (
            <option key={k} value={k}>
              {k === 'Default' ? word('Black') : term(k)}
            </option>
          ))}
        </select>
      </label>
      <div className="right">
        <button className="ib" disabled={!ed.history.canUndo} title={word('Undo (Ctrl Z)')} onClick={() => ed.undo()}>
          <Undo2 size={19} />
        </button>
        <button
          className="ib"
          disabled={!ed.history.canRedo}
          title={word('Redo (Ctrl Shift Z)')}
          onClick={() => ed.undo(true)}
        >
          <Redo2 size={19} />
        </button>
        <button className="ib" title={word('Start over')} onClick={() => ed.load()}>
          <RotateCcw size={18} />
        </button>
        <button className="ib" data-help title={word('Keyboard shortcuts (?)')} onClick={() => ed.open('keys')}>
          <HelpCircle size={18} />
        </button>
        <a
          className="ib"
          href="https://github.com/gvastethecreator/css-animation-playground"
          title={word('Source on GitHub')}
          target="_blank"
          rel="noreferrer"
        >
          <Code size={19} />
        </a>
      </div>
    </header>
  );
}

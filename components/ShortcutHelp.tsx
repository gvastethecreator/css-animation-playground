import { useWords } from '@/components/Language';
import { Fragment } from 'react';
import type { EditorProps } from '../hooks/useEditor';
export function ShortcutHelp({ ed }: EditorProps) {
  const { word } = useWords();
  const shortcuts = [
    [word('Space'), word('Play or pause')],
    ['R', word('Record a movement')],
    [word('Arrows · Enter'), word('Move while recording and finish')],
    ['← → · , .', word('One frame back or forward')],
    ['Home · End', word('First or last moment')],
    ['L', word('Loop')],
    ['1 2 3 4', word('Move, turn, scale, skew')],
    ['M', word('Easy or full')],
    ['Ctrl C · Ctrl V', word('Copy and paste a pose, or the chosen keys')],
    ['J · K', word('Key before or after')],
    ['I', word('A key on every row')],
    ['Shift ← →', word('Ten frames')],
    ['Ctrl D', word('Repeat the chosen keys')],
    ['Ctrl A', word('Choose every key')],
    ['Ctrl X', word('Cut the chosen keys')],
    ['F', word('Fit the stage')],
    ['G', word('Grid')],
    ['H', word('Hide panels')],
    [word('Delete'), word('Remove the chosen pose or keys')],
    ['Ctrl Z', word('Undo')],
    ['Ctrl Shift Z · Ctrl Y', word('Redo')],
    ['Esc', word('Close this')],
  ];
  return (
    <div className="keys" role="dialog" aria-label={word('Keyboard shortcuts')}>
      <button className="ib absolute right-4 top-4" autoFocus title={word('Close')} onClick={() => ed.open(null)}>
        ×
      </button>
      {shortcuts.map(([key, action]) => (
        <Fragment key={key}>
          <b>{key}</b>
          <span>{action}</span>
        </Fragment>
      ))}
    </div>
  );
}

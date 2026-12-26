import { Fragment } from 'react';
import type { EditorProps } from '../hooks/useEditor';
const shortcuts = [
  ['Space', 'Play or pause'],
  ['R', 'Record a movement'],
  ['Arrows · Enter', 'Move while recording and finish'],
  ['← → · , .', 'One frame back or forward'],
  ['Home · End', 'First or last moment'],
  ['L', 'Loop'],
  ['1 2 3 4', 'Move, turn, scale, skew'],
  ['M', 'Easy or full'],
  ['Ctrl C · Ctrl V', 'Copy and paste a pose, or the chosen keys'],
  ['J · K', 'Key before or after'],
  ['I', 'A key on every row'],
  ['Shift ← →', 'Ten frames'],
  ['Ctrl D', 'Repeat the chosen keys'],
  ['Ctrl A', 'Choose every key'],
  ['Ctrl X', 'Cut the chosen keys'],
  ['F', 'Fit the stage'],
  ['G', 'Grid'],
  ['H', 'Hide panels'],
  ['Delete', 'Remove the chosen pose or keys'],
  ['Ctrl Z', 'Undo'],
  ['Ctrl Shift Z · Ctrl Y', 'Redo'],
  ['Esc', 'Close this'],
];
export function ShortcutHelp({ ed }: EditorProps) {
  return (
    <div className="keys" role="dialog" aria-label="Keyboard shortcuts">
      <button className="ib absolute right-4 top-4" autoFocus title="Close" onClick={() => ed.open(null)}>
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

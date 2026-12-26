import type { EditorProps } from '../hooks/useEditor';
import { tools, KIND, vars } from '../utils/tones';
import { KindIcon } from './KindIcon';
export function ModeSwitch({ ed }: EditorProps) {
  return (
    <div className="two" role="group" aria-label="Mode">
      {(['easy', 'full'] as const).map((m) => (
        <button key={m} data-mode={m} aria-pressed={ed.app.mode === m} onClick={() => ed.mode(m)}>
          {m === 'easy' ? 'Easy' : 'Full'}
        </button>
      ))}
    </div>
  );
}
export function Tools({ ed }: EditorProps) {
  return (
    <div className={ed.full ? 'md' : 'modes'} role="group" aria-label="What dragging does">
      {tools.map((k) => (
        <button
          key={k}
          style={vars({ '--c': KIND[k][1] })}
          title={KIND[k][0]}
          aria-label={KIND[k][0]}
          aria-pressed={ed.tool === k}
          onClick={() => ed.setTool(k)}
        >
          <KindIcon kind={k} size={ed.full ? 17 : 22} />
          <span>{KIND[k][0]}</span>
        </button>
      ))}
    </div>
  );
}

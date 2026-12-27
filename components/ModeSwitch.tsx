import { useWords } from '@/components/Language';
import type { EditorProps } from '../hooks/useEditor';
import { tools, KIND, vars } from '../utils/tones';
import { KindIcon } from './KindIcon';
export function ModeSwitch({ ed }: EditorProps) {
  const { word } = useWords();
  return (
    <div className="two" role="group" aria-label={word('Mode')}>
      {(['easy', 'full'] as const).map((m) => (
        <button key={m} data-mode={m} aria-pressed={ed.app.mode === m} onClick={() => ed.mode(m)}>
          {m === 'easy' ? word('Easy') : word('Full')}
        </button>
      ))}
    </div>
  );
}
export function Tools({ ed }: EditorProps) {
  const { word, term } = useWords();
  return (
    <div className={ed.full ? 'md' : 'modes'} role="group" aria-label={word('What dragging does')}>
      {tools.map((k) => (
        <button
          key={k}
          style={vars({ '--c': KIND[k][1] })}
          title={term(KIND[k][0])}
          aria-label={term(KIND[k][0])}
          aria-pressed={ed.tool === k}
          onClick={() => ed.setTool(k)}
        >
          <KindIcon kind={k} size={ed.full ? 17 : 22} />
          <span>{term(KIND[k][0])}</span>
        </button>
      ))}
    </div>
  );
}

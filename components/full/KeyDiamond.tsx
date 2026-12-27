import { useWords } from '@/components/Language';
import type { EditorProps } from '../../hooks/useEditor';
import { unsupported, label, type Property } from '../../utils/tones';
export interface FieldProps extends EditorProps {
  k: Property;
}
export function state({ ed, k }: FieldProps) {
  return ed.data[k]?.some((q) => q.time === Math.round(ed.t)) ? 'on' : ed.data[k]?.length ? 'has' : 'off';
}
export function KeyDiamond({ ed, k }: FieldProps) {
  const { word, term } = useWords();
  const s = state({ ed, k }),
    action = s === 'on' ? word('Remove this key') : s === 'has' ? word('Add a key here') : word('Animate');
  return (
    <button
      disabled={ed.three && unsupported(k)}
      className="ky"
      data-st={s}
      aria-pressed={s === 'on'}
      title={action + ' · ' + term(label(k))}
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onClick={() => ed.toggle(k)}
    />
  );
}

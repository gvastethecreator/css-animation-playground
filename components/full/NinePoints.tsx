import { useWords } from '@/components/Language';
import type { EditorProps } from '../../hooks/useEditor';
interface Props extends EditorProps {
  eye?: boolean;
}
export function NinePoints({ ed, eye }: Props) {
  const { word } = useWords();
  const a = eye ? 'perspectiveOriginX' : 'transformOriginX',
    b = eye ? 'perspectiveOriginY' : 'transformOriginY';
  return (
    <div className="pad">
      {Array.from({ length: 9 }, (_, i) => {
        const x = (i % 3) * 50,
          y = Math.floor(i / 3) * 50;
        return (
          <button
            key={i}
            disabled={eye && ed.three}
            title={(eye ? word('Eye') : word('Pivot')) + ' ' + x + '%, ' + y + '%'}
            aria-pressed={ed.v[a] === x && ed.v[b] === y}
            onClick={() => ed.edit({ [a]: x, [b]: y })}
          />
        );
      })}
    </div>
  );
}

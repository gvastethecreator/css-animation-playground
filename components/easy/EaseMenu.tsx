import { useWords } from '@/components/Language';
import { useEffect, useRef } from 'react';
import { speed, bez } from '../../utils/easingFunctions';
import type { EngineConfig } from '../../types';
const choices = [
  'linear',
  'easeIn',
  'easeOut',
  'easeInOut',
  'easeOutCubic',
  'easeInOutCubic',
  'easeOutExpo',
  'easeInBack',
  'easeOutBack',
  'easeInOutBack',
  'easeOutElastic',
  'easeOutBounce',
  'snappy',
  'spring',
  'bouncy',
];
export const nameOf = (s: string) =>
  s.startsWith('cubic')
    ? 'Your curve'
    : s.replace(/[A-Z]/g, (m) => ' ' + m.toLowerCase()).replace(/^./, (c) => c.toUpperCase());
export function curve(e: string, config: EngineConfig, w = 100, h = 60, x = 0, y = 0) {
  const f = speed(e, config);
  return Array.from({ length: 81 }, (_, i) => [x + (i / 80) * w, y + (1 - f(i / 80)) * h].join(',')).join(' ');
}
interface Props {
  e: string;
  config: EngineConfig;
  choose: (s: string) => void;
  close: () => void;
  left: string;
}
export function EaseMenu({ e, config, choose, close, left }: Props) {
  const { word, term } = useWords();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const outside = (p: PointerEvent) => {
      if (!ref.current?.contains(p.target as Node)) close();
    };
    const escape = (p: KeyboardEvent) => {
      if (p.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [close]);
  return (
    <div className="easep" role="dialog" aria-label={word('Speed')} ref={ref} style={{ left }}>
      {choices.map((s) => (
        <button key={s} aria-pressed={s === e} onClick={() => choose(s)}>
          <svg viewBox="-2 -24 104 106" width="50" height="42">
            <polyline points={curve(s, config)} fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
          {term(nameOf(s))}
        </button>
      ))}
      <label>
        {word('Your curve')}
        <input
          defaultValue={e.startsWith('cubic') ? e : 'cubic-bezier(0.34, 1.2, 0.64, 1)'}
          onKeyDown={(p) => {
            if (p.key === 'Enter') p.currentTarget.blur();
          }}
          onChange={(p) => (p.currentTarget.dataset.edited = 'true')}
          onBlur={(p) => {
            const s = p.target.value,
              b = bez(s);
            if (p.target.dataset.edited && b && [0, 2].every((i) => b[i] >= 0 && b[i] <= 1))
              choose('cubic-bezier(' + b.join(', ') + ')');
          }}
        />
      </label>
    </div>
  );
}

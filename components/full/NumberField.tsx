import { useWords } from '@/components/Language';
import { useRef, useState } from 'react';
import { defaultTransformState } from '../../types';
import { ac, axisOf, label, range, fmt, vars, unsupported } from '../../utils/tones';
import { calc } from '../../utils/arithmetic';
import { drag } from '../../hooks/useScrub';
import { KeyDiamond, state, type FieldProps } from './KeyDiamond';
import type { EditorProps } from '../../hooks/useEditor';
interface InputProps extends EditorProps {
  title: string;
  caption?: string;
  value: number;
  step: number;
  change: (v: number) => void;
  reset?: number;
  children?: React.ReactNode;
  axis?: string;
  disabled?: boolean;
  className?: string;
  digits?: number;
}
export function Scrub({
  ed,
  title,
  caption,
  value,
  step,
  change,
  reset,
  children,
  axis,
  disabled,
  className = '',
  digits,
}: InputProps) {
  const [text, type] = useState<string>(),
    input = useRef<HTMLInputElement>(null);
  const formatted = digits === undefined ? fmt(value) : value.toFixed(digits);
  return (
    <div
      className={'n ' + className}
      onDoubleClick={(e) => {
        if (!disabled && reset !== undefined && e.target !== input.current) {
          input.current?.blur();
          change(reset);
        }
      }}
      onPointerDown={(e) => {
        if (disabled || e.button !== 0 || (text !== undefined && e.target === input.current)) return;
        e.preventDefault();
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        ed.begin();
        drag(
          e,
          (dx, _, p) => change(+(value + dx * step * (p.shiftKey ? 0.1 : p.altKey ? 10 : 1)).toFixed(5)),
          (moved, p) => {
            ed.end();
            if (!moved && p.type === 'pointerup') {
              input.current?.focus();
              input.current?.select();
            }
          },
        );
      }}
    >
      {children}
      {caption && <label data-ax-l={axis}>{caption}</label>}
      <input
        disabled={disabled}
        ref={input}
        type="text"
        aria-label={title}
        value={text ?? formatted}
        onFocus={(e) => {
          type(formatted);
          e.target.select();
        }}
        onChange={(e) => {
          delete e.target.dataset.cancel;
          type(e.target.value);
        }}
        onBlur={(e) => {
          if (e.target.dataset.cancel !== '1' && text !== undefined && text !== formatted) {
            const next = calc(text, value);
            if (next !== value) change(next);
          }
          delete e.target.dataset.cancel;
          type(undefined);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' || e.key === 'Enter') {
            if (e.key === 'Escape') e.currentTarget.dataset.cancel = '1';
            e.currentTarget.blur();
          }
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            e.currentTarget.dataset.cancel = '1';
            type(undefined);
            change(+(value + (e.key === 'ArrowUp' ? 1 : -1) * step * (e.shiftKey ? 10 : 1)).toFixed(5));
          }
        }}
      />
    </div>
  );
}
interface Props extends FieldProps {
  caption?: string;
  plain?: boolean;
}
export function NumberField({ ed, k, caption, plain }: Props) {
  const { word, term } = useWords();
  const r = range(k)!;
  const disabled = ed.three && unsupported(k),
    value = Number(ed.v[k]);
  const axis = axisOf(k);
  return (
    <div
      className="field"
      data-off={disabled ? '' : undefined}
      title={disabled ? word('Three.js has no equivalent') : term(label(k))}
      style={vars({ '--c': ac(k), '--p': (value / r[2]) * 100 + '%' })}
      data-st={state({ ed, k })}
      data-bar={r[1] === 0 && !k.startsWith('scale') ? '' : undefined}
    >
      <Scrub
        ed={ed}
        title={term(label(k))}
        caption={plain ? undefined : (caption ?? axis ?? term(label(k)))}
        value={value}
        step={r[3]}
        change={(n) => ed.number(k, n)}
        reset={Number(defaultTransformState[k])}
        axis={axis}
        disabled={disabled}
      >
        {!plain && <KeyDiamond ed={ed} k={k} />}
      </Scrub>
    </div>
  );
}

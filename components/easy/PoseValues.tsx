import { useWords } from '@/components/Language';
import { useState } from 'react';
import type { EditorProps } from '../../hooks/useEditor';
import { label, ac, range, properties, fmt, vars, type Property } from '../../utils/tones';
import { calc } from '../../utils/arithmetic';
import { PropertyTag } from '../PropertyTag';
interface ValueProps extends EditorProps {
  k: Property;
}
function Value({ ed, k }: ValueProps) {
  const { word, term } = useWords();
  const [draft, type] = useState<string>();
  const [, min, max, step, unit] = range(k)!,
    v = Number(ed.v[k]);
  const pct = (n: number) => (100 * (n - min)) / (max - min) + '%';
  return (
    <div className="val" style={vars({ '--c': ac(k), '--z': pct(0), '--p': pct(v) })}>
      <PropertyTag k={k} />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        aria-label={term(label(k))}
        value={v}
        onPointerDown={ed.begin}
        onPointerUp={ed.end}
        onPointerCancel={ed.end}
        onChange={(e) => ed.number(k, +e.target.value)}
      />
      <input
        type="text"
        value={draft ?? fmt(v) + unit}
        aria-label={term(label(k)) + word(' value')}
        onFocus={(e) => {
          type(fmt(v));
          e.target.select();
        }}
        onChange={(e) => type(e.target.value)}
        onBlur={(e) => {
          if (draft !== undefined && e.target.dataset.cancel !== 'true' && draft !== fmt(v))
            ed.number(k, calc(draft, v));
          delete e.target.dataset.cancel;
          type(undefined);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') e.currentTarget.dataset.cancel = 'true';
          if (['Enter', 'Escape'].includes(e.key)) e.currentTarget.blur();
        }}
      />
      <button
        className="x"
        title={word('Stop animating ') + term(label(k))}
        onClick={() => ed.remove(ed.all.filter((x) => x.k === k))}
      >
        ×
      </button>
    </div>
  );
}
export function PoseValues({ ed }: EditorProps) {
  const { word, term } = useWords();
  const i = ed.times.indexOf(ed.t);
  return (
    <section className="vals">
      <h2>
        {i >= 0 ? 'Pose ' + (i + 1) : ed.times.length ? word('Between poses') : word('Still')}
        <i>{(ed.t / 1000).toFixed(2)} s</i>
      </h2>
      {ed.rows
        .filter((k) => range(k))
        .map((k) => (
          <Value k={k} key={k} ed={ed} />
        ))}
      <select
        className="add"
        aria-label={word('Add a property')}
        value=""
        onChange={(e) => {
          const k = e.target.value as Property;
          ed.edit({ [k]: ed.v[k] }, true);
        }}
      >
        <option value="" disabled>
          {word('Add a property')}
        </option>
        {properties
          .filter((k) => range(k) && !ed.rows.includes(k))
          .map((k) => (
            <option key={k} value={k}>
              {term(label(k))}
            </option>
          ))}
      </select>
    </section>
  );
}

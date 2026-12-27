import { useWords } from '@/components/Language';
import { memo, useState, useMemo } from 'react';
import { X } from 'lucide-react';
import { ANIMATION_PRESETS, defaultTransformState, type PresetAnimationName } from '../types';
import { createAnimationSampler } from '../utils/animationSampling';
import { KIND, kindOf, vars } from '../utils/tones';
import { usePreviewAnimator } from '../hooks/usePreviewAnimator';
import type { EditorProps } from '../hooks/useEditor';
import { KindIcon } from './KindIcon';
import { bounds, poly, quad } from './Chrono';
interface TileProps {
  name: PresetAnimationName;
  active: boolean;
  hover: (name: PresetAnimationName | null) => void;
  load: (name: PresetAnimationName) => void;
}
const Tile = memo(function Tile({ name, active, hover, load }: TileProps) {
  const { term } = useWords();
  const p = ANIMATION_PRESETS[name],
    kinds = [...new Set(Object.keys(p.animationData).map(kindOf))];
  const { previewTransforms } = usePreviewAnimator(active ? name : null, defaultTransformState);
  const { frames, box } = useMemo(() => {
    const sample = createAnimationSampler(p.animationData);
    const frames = Array.from({ length: 22 }, (_, i) => {
      const pose = {
        ...defaultTransformState,
        ...p.initialTransforms,
        ...sample((p.timelineState.duration * i) / 21, p.timelineState.easing),
      };
      return { q: quad(pose, [300, 380]), o: pose.opacity };
    });
    const [x, y, r, b] = bounds(frames.flatMap((f) => f.q)),
      pad = Math.max(r - x, b - y) * 0.1;
    return { frames, box: [x - pad, y - pad, r - x + pad * 2, b - y + pad * 2].join(' ') };
  }, [p]);
  return (
    <button
      className="mv"
      style={vars({ '--c': KIND[kinds[0]][1] })}
      onClick={() => load(name)}
      onPointerEnter={() => hover(name)}
      onPointerLeave={() => hover(null)}
      onFocus={() => hover(name)}
      onBlur={() => hover(null)}
    >
      <svg viewBox={box} aria-hidden>
        {frames.map(({ q, o }, i) => (
          <polygon
            key={i}
            points={poly(q)}
            stroke="white"
            strokeOpacity={0.18 * o}
            fill="white"
            fillOpacity={0.014 * o}
            strokeWidth="2"
          />
        ))}
        <polygon
          className="now"
          points={poly(previewTransforms ? quad(previewTransforms, [300, 380]) : frames.at(-1)!.q)}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="mn">
        {term(name) === name ? name[0] + name.slice(1).toLowerCase() : term(name)}
        <em>
          {kinds.map((k) => (
            <KindIcon kind={k} key={k} size={14} />
          ))}
        </em>
      </div>
    </button>
  );
});
export function MovesGallery({ ed }: EditorProps) {
  const { word, term } = useWords();
  const [query, search] = useState(''),
    [hovered, hover] = useState<PresetAnimationName | null>(null);
  const names = (Object.keys(ANIMATION_PRESETS) as PresetAnimationName[]).filter(
    (n) => term(n).toLowerCase().includes(query.toLowerCase()) || n.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section className="moves" role="dialog" aria-label={word('Moves')}>
      <div className="bar">
        <h2>{word('Start from a move')}</h2>
        <input
          autoFocus
          placeholder={word('Find one')}
          aria-label={word('Find one')}
          value={query}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') ed.open(null);
          }}
        />
        <button className="ib ml-auto" title={word('Close')} onClick={() => ed.open(null)}>
          <X size={19} />
        </button>
      </div>
      <div className="moves-grid">
        {names.map((name) => (
          <Tile key={name} name={name} active={!ed.reduced && hovered === name} hover={hover} load={ed.load} />
        ))}
      </div>
      {!names.length && <p>{word('No matching moves')}</p>}
    </section>
  );
}

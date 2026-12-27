import { useWords, useText } from '@/components/Language';
import { Fragment } from 'react';
import { drag } from '../../hooks/useScrub';
import type { EditorProps } from '../../hooks/useEditor';
import { ac, vars } from '../../utils/tones';
import { clamp } from '../../utils/poseClipboard';
import { GROUPS, bez, isElastic } from '../../utils/easingFunctions';
import { curve, nameOf } from '../easy/EaseMenu';
import { PropertyTag } from '../PropertyTag';
import { Scrub } from './NumberField';
export function SpeedPanel({ ed }: EditorProps) {
  const { word, term } = useWords();
  const txt = useText();
  const group = ed.picked.filter(({ k, q }) => ed.data[k]!.at(-1) !== q);
  const first = group[0],
    last = !first && ed.picked.length > 0;
  const config = ed.doc.engineConfig;
  const e = first?.q.easing || ed.tl.easing;
  const b = bez(e) ?? [0.34, 1.2, 0.64, 1];
  const color = first ? ac(first.k) : '#f0eeeb';
  // Keep overshooting handles inside the graph without clipping the curve.
  const unit = Math.min(112, 95 / Math.max(Math.abs(b[1] - 0.5), Math.abs(b[3] - 0.5)));
  const top = 108 - unit / 2,
    bottom = 108 + unit / 2;
  const names = ['X1', 'Y1', 'X2', 'Y2'];
  const choose = (s: string) => ed.easing(s, group);
  function adjust(i: number, n: number, y?: number) {
    const a = [...b];
    a[i] = i % 2 ? clamp(n, -1.5, 2.5) : clamp(n, 0, 1);
    if (y !== undefined) a[i + 1] = clamp(y, -1.5, 2.5);
    choose('cubic-bezier(' + a.map((v) => +v.toFixed(3)).join(', ') + ')');
  }
  function elastic(amp: number, period: number, elasticity = 1000 * (1 - period)) {
    ed.commit({
      engineConfig: {
        gsap: { easeAmplitude: clamp(amp, 0.1, 2), easePeriod: clamp(period, 0.1, 1) },
        animejs: { elasticity: clamp(elasticity, 0, 1000) },
      },
    });
  }
  const { easeAmplitude: amp, easePeriod: period } = config.gsap;
  const stamp = (t: number) => (t / 1000).toFixed(2);
  return (
    <section className="spd" style={vars({ '--c': color })}>
      <h2>{ed.picked.length ? word('Speed') : word('Default speed')}</h2>
      <p className="wh">
        {last ? (
          word('The last key has no speed after it')
        ) : !first ? (
          word('Every stretch without its own')
        ) : group.length > 1 ? (
          group.length + word(' stretches')
        ) : (
          <>
            <PropertyTag k={first.k} />
            {stamp(first.q.time)} {txt('to', 'a')}{' '}
            {stamp(ed.data[first.k]![ed.data[first.k]!.indexOf(first.q) + 1].time)} s
          </>
        )}
      </p>
      {!last && (
        <>
          <svg className="bz" viewBox="0 0 308 214" aria-label={word('Curve of ') + term(nameOf(e))}>
            <path
              transform={`translate(0 108) scale(1 ${unit / 112}) translate(0 -108)`}
              d="M36 52H286V164H36ZM98.5 52V164M161 52V164M223.5 52V164M36 80H286M36 108H286M36 136H286"
              stroke="#292929"
              fill="none"
            />
            {group.slice(1).map(({ k, q }) => (
              <polyline
                key={q.id}
                points={curve(q.easing || ed.tl.easing, config, 250, unit, 36, top)}
                fill="none"
                stroke={ac(k)}
                opacity=".7"
                strokeWidth="2"
              />
            ))}
            <polyline points={curve(e, config, 250, unit, 36, top)} fill="none" stroke={color} strokeWidth="2.5" />
            {bez(e) &&
              [0, 2].map((i) => {
                const x = 36 + 250 * b[i],
                  y = bottom - unit * b[i + 1];
                return (
                  <g key={i}>
                    <line x1={i ? 286 : 36} y1={i ? top : bottom} x2={x} y2={y} stroke={color} strokeOpacity=".7" />
                    <circle
                      className="hz"
                      cx={x}
                      cy={y}
                      r="8"
                      role="button"
                      aria-label={word('Curve handle ') + (i / 2 + 1)}
                      tabIndex={0}
                      onPointerDown={(ev) => {
                        const scale = 308 / ev.currentTarget.ownerSVGElement!.getBoundingClientRect().width;
                        ed.begin();
                        drag(
                          ev,
                          (dx, dy) => adjust(i, b[i] + (dx * scale) / 250, b[i + 1] - (dy * scale) / unit),
                          ed.end,
                        );
                      }}
                      onKeyDown={(ev) => {
                        if (ev.key.startsWith('Arrow')) {
                          ev.stopPropagation();
                          ev.preventDefault();
                          adjust(
                            i,
                            b[i] + (ev.key === 'ArrowLeft' ? -0.01 : ev.key === 'ArrowRight' ? 0.01 : 0),
                            b[i + 1] + (ev.key === 'ArrowUp' ? 0.01 : ev.key === 'ArrowDown' ? -0.01 : 0),
                          );
                        }
                      }}
                    />
                  </g>
                );
              })}
          </svg>
          <div className="v v4">
            {names.map((n, i) => (
              <Scrub ed={ed} key={n} title={n} caption={n} value={b[i]} step={0.01} change={(v) => adjust(i, v)} />
            ))}
          </div>
          {isElastic(e) && (
            <div className="v two2 mt-2">
              <Scrub
                ed={ed}
                caption={word('Amplitude')}
                title={word('Amplitude')}
                value={amp}
                step={0.01}
                change={(v) => elastic(v, period, config.animejs.elasticity)}
              />
              <Scrub
                ed={ed}
                caption={word('Period')}
                title={word('Period')}
                value={period}
                step={0.01}
                change={(v) => elastic(amp, v)}
              />
              {ed.app.animationEngine === 'animejs' && (
                <Scrub
                  ed={ed}
                  caption={word('Elasticity')}
                  title={word('Elasticity')}
                  value={config.animejs.elasticity}
                  step={1}
                  change={(v) => elastic(amp, 1 - v / 1000, v)}
                />
              )}
            </div>
          )}
          {first && (
            <button className="lk mt-2 text-left" onClick={() => choose('')}>
              {word('Use the default speed')}
            </button>
          )}
          <div className="gs">
            {Object.entries(GROUPS).map(([name, options]) => (
              <Fragment key={name}>
                <span>{term(name)}</span>
                <div>
                  {options.map((s) => (
                    <button key={s} title={term(nameOf(s))} aria-pressed={e === s} onClick={() => choose(s)}>
                      <svg viewBox="0 -15 50 50">
                        <polyline points={curve(s, config, 40, 21, 5, 0)} />
                      </svg>
                    </button>
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

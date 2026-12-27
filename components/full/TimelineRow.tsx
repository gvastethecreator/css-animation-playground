import { useWords } from '@/components/Language';
import { memo, type PointerEvent } from 'react';
import type { EditorProps } from '../../hooks/useEditor';
import { drag } from '../../hooks/useScrub';
import { ac, axisOf, kindOf, kc, KIND, label, range, keyShape, vars, type Property } from '../../utils/tones';
import { shift, type Entry } from '../../utils/poseClipboard';
import { speed } from '../../utils/easingFunctions';
import type { Keyframe, EngineConfig } from '../../types';
import { TrackButtons } from '../easy/Film';
import { NumberField } from './NumberField';
import { KindIcon } from '../KindIcon';
export interface RowProps extends EditorProps {
  keys: Property[];
  scale: number;
  start: number;
  box: (e: PointerEvent, k?: Property) => void;
  group?: boolean;
  collapsed?: boolean;
  fold?: () => void;
}
interface LineProps {
  row: Keyframe[];
  scale: number;
  start: number;
  config: EngineConfig;
  ease: string;
}
const Line = memo(function Line({ row, scale, start, config, ease }: LineProps) {
  const points: number[][] = [];
  row.forEach((q, i) => {
    const next = row[i + 1],
      f = speed(q.easing || ease, config);
    const n = !next || q.value === next.value ? 1 : keyShape(q.easing || ease) === 'sp' ? 64 : 24;
    for (let j = 0; j < n; j++) {
      const t = j / n;
      points.push([
        18 + ((next ? next.time - q.time : 0) * t + q.time - start) * scale,
        Number(q.value) + (next ? Number(next.value) - Number(q.value) : 0) * f(t),
      ]);
    }
  });
  const ys = points.map((p) => p[1]),
    lo = Math.min(...ys),
    hi = Math.max(...ys);
  const line = points
    .map(([x, y]) => x.toFixed(2) + ',' + (hi === lo ? 13 : 21 - (16 * (y - lo)) / (hi - lo)).toFixed(2))
    .join(' ');
  return (
    <svg width="100%" height="26" aria-hidden>
      <polygon className="ar" points={points[0][0] + ',26 ' + line + ' ' + points.at(-1)![0] + ',26'} />
      <polyline points={line} stroke="var(--c)" strokeWidth="1.3" fill="none" />
    </svg>
  );
});
export function TimelineRow({ ed, keys, scale, start, box, group, collapsed, fold }: RowProps) {
  const { word, term } = useWords();
  const k = keys[0],
    pose = !k;
  const items = ed.all.filter((x) => pose || keys.includes(x.k));
  const times = [...new Set(items.map((x) => x.q.time))].sort((a, b) => a - b);
  const x = (t: number) => 18 + (t - start) * scale;
  const category = pose ? 'Poses' : group ? term(KIND[kindOf(k)][0]) : term(label(k));
  function choose(list: Entry[], sum: boolean) {
    const next = sum ? [...ed.picked, ...list] : list;
    ed.select([...new Set(next.map((a) => a.q.id))]);
    ed.seek(list[0].q.time);
  }
  function move(e: PointerEvent, list: Entry[]) {
    if (e.button !== 0) return;
    const already = list.every((a) => ed.picked.includes(a));
    const chosen = group || pose ? list : already || e.shiftKey ? [...new Set([...ed.picked, ...list])] : list;
    const time = list[0].q.time;
    ed.select(chosen.map((x) => x.q.id));
    ed.seek(time);
    const snaps = [0, ed.tl.duration, ed.t, ...ed.all.filter((x) => !chosen.includes(x)).map((a) => a.q.time)];
    ed.begin();
    drag(
      e,
      (dx, _, ev) => {
        let next = time + dx / scale;
        if (ev.shiftKey) next = (Math.round((next * ed.fps) / 1000) * 1000) / ed.fps;
        else {
          const best = snaps.reduce((v, n) => (Math.abs(n - next) < Math.abs(v - next) ? n : v));
          if (Math.abs(best - next) * scale < 9) next = best;
        }
        const moved = shift(ed.doc, chosen, Math.round(next - time), ev.altKey || e.altKey);
        ed.commit({ animationData: moved.data });
        ed.select(moved.ids);
        ed.seek(time + moved.offset);
      },
      (moved) => {
        ed.end();
        if (!moved) choose(list, e.shiftKey);
      },
    );
  }
  return (
    <div
      className={'rw ' + (pose ? 'ms' : group ? 'gr' : '')}
      style={pose ? undefined : vars({ '--c': group ? kc(k) : ac(k), '--k': kc(k) })}
      data-mu={
        !pose &&
        !group &&
        (ed.doc.trackControls[k]?.mute ||
          (ed.rows.some((p) => ed.doc.trackControls[p]?.solo) && !ed.doc.trackControls[k]?.solo))
          ? ''
          : undefined
      }
    >
      <div className="nm">
        {pose ? (
          <b>Poses</b>
        ) : group ? (
          <button className="fo" aria-expanded={!collapsed} onClick={fold}>
            <KindIcon kind={kindOf(k)} />
            <span>{category}</span>
            <u />
          </button>
        ) : (
          <>
            {ed.rows.filter((p) => kindOf(p) === kindOf(k)).length > 1 ? (
              <i className="el" />
            ) : (
              <KindIcon kind={kindOf(k)} />
            )}
            <span title={term(label(k))}>
              {axisOf(k) && ed.rows.filter((p) => kindOf(p) === kindOf(k)).length > 1 ? (
                <b>{axisOf(k)}</b>
              ) : (
                term(label(k))
              )}
            </span>
            {range(k) ? (
              <NumberField ed={ed} k={k} plain />
            ) : typeof ed.v[k] === 'string' ? (
              <em style={{ background: String(ed.v[k]) }} />
            ) : (
              <em className="yn">{ed.v[k] ? word('On') : word('Off')}</em>
            )}
            <TrackButtons ed={ed} k={k} />
          </>
        )}
      </div>
      <div
        className="tk"
        onPointerDown={(e) => box(e, group ? undefined : k)}
        onDoubleClick={(e) => {
          if (!pose && !group && e.target === e.currentTarget) {
            const t = Math.round(start + (e.clientX - e.currentTarget.getBoundingClientRect().left - 18) / scale);
            if (t >= 0 && t <= ed.tl.duration && !ed.data[k]?.some((q) => q.time === t)) ed.toggle(k, t);
          }
        }}
      >
        {group && <div className="sp2" style={{ left: x(times[0]), width: x(times.at(-1)!) - x(times[0]) }} />}
        {!group && !pose && range(k) && (
          <Line scale={scale} start={start} row={ed.data[k]!} config={ed.doc.engineConfig} ease={ed.tl.easing} />
        )}
        {times.map((time) => {
          const list = items.filter((a) => a.q.time === time),
            q = list[0].q,
            selected = list.some((a) => ed.picked.includes(a));
          return (
            <button
              key={q.id}
              className={pose ? 'ps' : group ? 'ps gp' : 'kf2'}
              style={{ left: x(time) }}
              data-id={q.id}
              data-sh={keyShape(q.easing || ed.tl.easing)}
              data-on={pose ? (ed.t === time ? '' : undefined) : selected ? '' : undefined}
              data-sel={selected ? '' : undefined}
              title={category + ' · ' + time + ' ms' + (pose || group ? '' : ' · ' + q.value)}
              onPointerDown={(e) => move(e, list)}
              onContextMenu={(e) => {
                e.preventDefault();
                ed.remove(selected && !group && !pose ? ed.picked : list);
              }}
              onClick={(e) => {
                if (e.detail === 0) choose(list, e.shiftKey);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  e.stopPropagation();
                  const ids = (selected && !group && !pose ? ed.picked : list).map((a) => a.q.id);
                  ed.select(ids);
                  ed.nudge(
                    ids,
                    Math.round((1000 / ed.fps) * (e.shiftKey ? 10 : 1)) * (e.key === 'ArrowRight' ? 1 : -1),
                    time,
                  );
                }
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
export function TimelineGroup(props: RowProps) {
  const { keys, collapsed } = props;
  return (
    <>
      {keys.length > 1 && <TimelineRow {...props} group />}
      {(!collapsed || keys.length === 1) && keys.map((k) => <TimelineRow {...props} keys={[k]} key={k} />)}
    </>
  );
}

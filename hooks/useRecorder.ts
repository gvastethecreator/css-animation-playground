import { useEffect, useRef, useState } from 'react';
import type { Editor } from './useEditor';
import { fitPoses, type Sample } from '../utils/fitPoses';
import { key, clamp } from '../utils/poseClipboard';
import { range } from '../utils/tones';
import type { TransformState } from '../types';
export const pair = {
  move: ['translateX', 'translateY', 1, 1, 14, 3],
  turn: ['rotateY', 'rotateX', 0.5, -0.5, 6, 2],
  scale: ['scaleX', 'scaleY', 0.004, -0.004, 0.06, 0.02],
  skew: ['skewX', 'skewY', 0.25, 0.25, 4, 1],
} as const;
type Take = {
  original: number;
  start: number;
  last: number;
  pos: number[];
  samples: Sample[];
  arrows: Set<string>;
  frame: number;
  trail: TransformState[];
};
const arrows: Record<string, number[]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};
export function useRecorder(ed: Editor) {
  const ref = useRef<Take | null>(null);
  const [frame, show] = useState<{ time: number; pose: TransformState; trail: TransformState[] }>();
  const [a, b, kx, ky, tolerance, threshold] = pair[ed.tool];
  function arm() {
    const initial = ed.sample(0);
    ref.current = {
      original: ed.t,
      start: 0,
      last: 0,
      pos: [initial[a], initial[b]],
      samples: [],
      arrows: new Set(),
      frame: 0,
      trail: [],
    };
    ed.seek(0);
    ed.select([]);
    ed.open(null);
    ed.hide(false);
    ed.setPanel('time');
    show({ time: 0, pose: initial, trail: [] });
  }
  function stop(cancel = false) {
    const take = ref.current;
    if (!take) return;
    cancelAnimationFrame(take.frame);
    ref.current = null;
    show(undefined);
    const s = take.samples;
    const far = (x: Sample, y: Sample) => Math.hypot(x.v[0] - y.v[0], x.v[1] - y.v[1]) > threshold;
    let i = 0,
      j = s.length - 1;
    while (i < j && !far(s[i], s[0])) i++;
    while (j > 0 && !far(s[j], s.at(-1)!)) j--;
    const points = s.slice(Math.max(0, i - 1), j + 2);
    if (cancel || points.length < 3 || points.at(-1)!.t - points[0].t < 80) {
      ed.seek(take.original);
      if (!cancel) ed.say('Nothing was recorded. Grab the object, move it, then let go');
      return;
    }
    const fit = fitPoses(
      points.map((p) => ({ ...p, t: p.t - points[0].t })),
      tolerance,
    );
    const end = Math.max(100, Math.round(fit.keys.at(-1)!.t));
    const data = { ...ed.data },
      controls = { ...ed.doc.trackControls };
    [a, b].forEach((k, index) => {
      delete controls[k];
      data[k] = fit.keys.map((p) => key(Math.round(p.t), +p.v[index].toFixed(ed.tool === 'scale' ? 3 : 1), p.ease));
    });
    ed.commit({
      animationData: data,
      trackControls: controls,
      timelineDuration: ed.rows.some((k) => k !== a && k !== b) ? Math.max(ed.tl.duration, end) : end,
    });
    ed.say(`${(end / 1000).toFixed(2)} s in ${fit.keys.length} poses`);
    ed.view(undefined);
    ed.seek(0, !ed.reduced);
  }
  function begin() {
    const take = ref.current;
    if (!take || take.start) return;
    take.start = take.last = performance.now();
    const update = (now: number) => {
      if (ref.current !== take) return;
      const time = clamp(now - take.start, 0, 10000),
        dt = (now - take.last) / 1000;
      take.last = now;
      for (const arrow of take.arrows) {
        take.pos[0] += arrows[arrow][0] * 620 * dt * kx;
        take.pos[1] += arrows[arrow][1] * 620 * dt * ky;
      }
      take.pos = [a, b].map((k, i) => {
        const r = range(k)!;
        return clamp(take.pos[i], r[1], r[2]);
      });
      take.samples.push({ t: time, v: [...take.pos] });
      const pose = { ...ed.sample(time), [a]: take.pos[0], [b]: take.pos[1] };
      if (!take.trail.length || Math.floor(time / 42) > Math.floor((take.samples.at(-2)?.t ?? 0) / 42))
        take.trail = [...take.trail.slice(-159), pose];
      show({ time, pose, trail: take.trail });
      if (time >= 10000) stop();
      else take.frame = requestAnimationFrame(update);
    };
    update(take.start);
  }
  function pointer() {
    const take = ref.current!;
    const [x, y] = take.pos;
    begin();
    return (dx: number, dy: number) => {
      take.pos = [x + dx * kx, y + dy * ky];
    };
  }
  useEffect(() => {
    const up = (e: KeyboardEvent) => ref.current?.arrows.delete(e.key);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keyup', up);
      if (ref.current) cancelAnimationFrame(ref.current.frame);
    };
  }, []);
  function arrow(k: string) {
    ref.current?.arrows.add(k);
    begin();
  }
  return { frame, pointer, stop, arrow, toggle: () => (ref.current ? stop() : arm()) };
}
export type Recorder = ReturnType<typeof useRecorder>;

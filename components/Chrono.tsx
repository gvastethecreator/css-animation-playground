import { memo, useMemo } from 'react';
import type { TransformState } from '../types';
import { getTransformString } from '../utils/styleUtils';
export type Size = readonly [number, number];
export function project(v: TransformState, [w, h]: Size) {
  const m = new DOMMatrix(getTransformString(v));
  const ox = (v.transformOriginX / 100 - 0.5) * w,
    oy = (v.transformOriginY / 100 - 0.5) * h,
    oz = v.transformOriginZ;
  const px = (v.perspectiveOriginX / 100 - 0.5) * w,
    py = (v.perspectiveOriginY / 100 - 0.5) * h;
  return (x: number, y: number, z = 0) => {
    const p = m.transformPoint({ x: x - ox, y: y - oy, z: z - oz, w: 1 });
    const f = v.perspective / Math.max(1, v.perspective - p.z - oz);
    return [px + (p.x + ox - px) * f, py + (p.y + oy - py) * f];
  };
}
export function quad(v: TransformState, size: Size) {
  const p = project(v, size),
    w = size[0] / 2,
    h = size[1] / 2;
  return [p(-w, -h), p(w, -h), p(w, h), p(-w, h)];
}
export function bounds(points: number[][]) {
  const xs = points.map((a) => a[0]),
    ys = points.map((a) => a[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
export const poly = (q: number[][]) => q.map(([x, y]) => x.toFixed(2) + ',' + y.toFixed(2)).join(' ');
interface Props {
  frames: number[][][];
  poses: number[][][];
  scale: number;
  trail?: string;
}
export const Chrono = memo(function Chrono({ frames, poses, scale, trail }: Props) {
  const points = useMemo(() => frames.map((q) => q.map((p) => p.map((x) => x * scale))), [frames, scale]);
  return (
    <>
      {points.map((q, i) => (
        <polygon key={i} className="ghost" points={poly(q)} strokeOpacity={0.1 + (0.2 * i) / points.length} />
      ))}
      {[0, 1, 2, 3].map((k) => (
        <polyline
          className="trail"
          key={k}
          points={poly(points.map((q) => q[k]))}
          style={trail ? { stroke: trail, strokeOpacity: 0.85 } : undefined}
        />
      ))}
      {points.flat().map(([x, y], i) => (
        <circle key={i} className="tick" cx={x} cy={y} r="1.9" />
      ))}
      {poses.map((q, i) => (
        <polygon key={i} className="pose" points={poly(q.map((p) => p.map((x) => x * scale)))} />
      ))}
    </>
  );
});

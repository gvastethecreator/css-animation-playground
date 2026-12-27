import { useWords } from '@/components/Language';
import type { PointerEvent } from 'react';
import type { EditorProps } from '../../hooks/useEditor';
import { AXIS, label, type Axis, type Property, range } from '../../utils/tones';
import { project, poly, quad } from '../Chrono';
interface Props extends EditorProps {
  w: number;
  h: number;
  x: number;
  y: number;
  s: number;
  start: (e: PointerEvent, k: Property, delta: (dx: number, dy: number) => number) => void;
}
export function AxisHandles({ ed, w, h, x, y, s, start }: Props) {
  const { word, term } = useWords();
  const { v, size, tool } = ed,
    [W, H] = size;
  const pivot = [(v.transformOriginX / 100 - 0.5) * W, (v.transformOriginY / 100 - 0.5) * H, v.transformOriginZ];
  const p = project(v, size);
  const [cx, cy] = p(pivot[0], pivot[1], pivot[2]).map((n) => n * s);
  const eye = [(v.perspectiveOriginX / 100 - 0.5) * W * s, (v.perspectiveOriginY / 100 - 0.5) * H * s];
  const corners = quad(v, size);
  return (
    <svg className="gz" viewBox={[-w / 2 - x, -h / 2 - y, w, h].join(' ')}>
      {ed.guides && (
        <g className="gd" transform={`translate(${eye.join(',')})`}>
          <path d="M-12 0Q0 -14 12 0Q0 14 -12 0Z" />
          <circle r="3" />
        </g>
      )}
      {(['X', 'Y', 'Z'] as Axis[]).map((a, i) => {
        if (tool === 'skew' && i === 2) return null;
        const k = ((tool === 'move' ? 'translate' : tool === 'turn' ? 'rotate' : tool) + a) as Property;
        const c = AXIS[a];
        let dx = 0,
          dy = 0,
          sign = 1;
        const radius = Math.min(220 * s, w * 0.3, h * 0.42);
        const ring = Array.from({ length: 97 }, (_, j) => {
          const t = (Math.PI * 2 * j) / 96,
            u = radius * Math.cos(t),
            b = radius * Math.sin(t);
          return i === 0 ? [cx + u * 0.2, cy + b] : i === 1 ? [cx + u, cy + b * 0.24] : [cx + u * 0.88, cy + b * 0.88];
        });
        if (tool === 'turn') {
          const pos = ring[[24, 0, 60][i]];
          dx = pos[0] - cx;
          dy = pos[1] - cy;
        } else if (tool === 'skew') {
          const p1 = corners[i ? 1 : 2],
            p2 = corners[i ? 2 : 3];
          dx = ((p1[0] + p2[0]) * s) / 2 - cx;
          dy = ((p1[1] + p2[1]) * s) / 2 - cy;
        } else {
          for (const factor of [1, 0.75, 0.55, 0.4, -1, -0.75, -0.55, -0.4]) {
            const d = 170 * Math.min(1, s * 1.4) * factor;
            sign = Math.sign(factor);
            if (tool === 'move') {
              dx = i === 0 ? d : i === 2 ? -d * 0.38 : 0;
              dy = i === 1 ? d : i === 2 ? d * 0.38 : 0;
            } else {
              const [a, b, z] = pivot;
              const pt = p(a + (i === 0 ? d / s : 0), b - (i === 1 ? d / s : 0), z + (i === 2 ? d / s : 0));
              dx = pt[0] * s - cx;
              dy = pt[1] * s - cy;
              if (i === 2 && Math.hypot(dx, dy) < 40) {
                dx = -d * 0.38;
                dy = d * 0.38;
              }
            }
            if (Math.abs(cx + x + dx) < w / 2 - 16 && Math.abs(cy + y + dy) < h / 2 - 16) break;
          }
        }
        const px = cx + dx,
          py = cy + dy,
          L = Math.hypot(dx, dy) || 1;
        const delta = (u: number, b: number) =>
          tool === 'turn'
            ? i === 0
              ? -b * 0.65
              : i === 1
                ? u * 0.65
                : ((dx * b - dy * u) / L) * 0.65
            : tool === 'skew'
              ? (i ? b : u) * 0.25
              : (sign * (dx * u + dy * b)) / L / (tool === 'scale' ? 170 : s);
        const down = (e: PointerEvent) => start(e, k, delta);
        return (
          <g
            key={k}
            stroke={c}
            fill={c}
            role="button"
            aria-label={term(label(k)) + word(' handle')}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key.startsWith('Arrow')) {
                e.stopPropagation();
                e.preventDefault();
                ed.edit({
                  [k]:
                    Number(v[k]) +
                    range(k)![3] * (e.shiftKey ? 10 : 1) * (['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1),
                });
              }
            }}
          >
            {tool === 'turn' ? (
              <>
                <polyline points={poly(ring)} className="rg" />
                <polyline points={poly(ring)} className="hit" onPointerDown={down} />
              </>
            ) : tool === 'move' || tool === 'scale' ? (
              <>
                <line x1={cx} y1={cy} x2={px} y2={py} strokeWidth="2.5" />
                <line x1={cx} y1={cy} x2={px} y2={py} className="hit" onPointerDown={down} />
              </>
            ) : null}
            <g transform={`translate(${px},${py})`}>
              {tool === 'move' ? (
                <path d="M19 0L-10 12V-12Z" transform={`rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`} />
              ) : tool === 'scale' ? (
                <rect x="-10" y="-10" width="20" height="20" />
              ) : (
                <circle r="11" />
              )}
              <text stroke="none" y="4">
                {a}
              </text>
              <circle className="hit" r="12" onPointerDown={down} />
            </g>
          </g>
        );
      })}
      {ed.guides && (
        <g className="pvt" transform={`translate(${cx},${cy})`}>
          <circle r="6" />
          <path d="M-12 0H12M0 -12V12" />
        </g>
      )}
    </svg>
  );
}

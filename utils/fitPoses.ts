/* From a hand movement to a few poses. samples: [{t, v:[a,b]}]. Returns times and one speed for each stretch. */
import { getEasingFunction } from '../easing';
const CAND = [
  'linear',
  'easeIn',
  'easeOut',
  'easeInOut',
  'easeOutCubic',
  'easeInOutCubic',
  'easeOutExpo',
  'easeOutBack',
  'cubic-bezier(0.5, 0, 1, 0.5)',
  'cubic-bezier(0, 0.5, 0.5, 1)',
  'cubic-bezier(0.7, 0, 0.84, 0)',
  'cubic-bezier(0.65, 0, 0.35, 1)',
  'cubic-bezier(0.3, 0, 0.7, 0.4)',
  'cubic-bezier(0.3, 0.6, 0.7, 1)',
];
export interface Sample {
  t: number;
  v: number[];
}
export function fitPoses(S: Sample[], tol: number, max = 8) {
  /* the hand shakes: a short moving average, ends untouched */
  const P = S.map((s, i) => {
    if (!i || i === S.length - 1) return s;
    const a = S.slice(Math.max(0, i - 2), i + 3);
    return { t: s.t, v: s.v.map((_, k) => a.reduce((q, x) => q + x.v[k], 0) / a.length) };
  });
  const F = Object.fromEntries(CAND.map((e) => [e, getEasingFunction(e)]));
  const seg = (a: number, b: number) => {
    let best = null;
    for (const e of CAND) {
      let sum = 0,
        worst = 0,
        at = a;
      for (let i = a; i <= b; i++) {
        const k = F[e]((P[i].t - P[a].t) / (P[b].t - P[a].t || 1));
        const d = Math.hypot(...P[i].v.map((x, j) => x - (P[a].v[j] + (P[b].v[j] - P[a].v[j]) * k)));
        sum += d * d;
        if (d > worst) {
          worst = d;
          at = i;
        }
      }
      if (!best || sum < best.sum) best = { sum, worst, at, e };
    }
    return best!;
  };
  const C = [0, P.length - 1];
  const memo: Record<string, ReturnType<typeof seg>> = {};
  const get = (a: number, b: number) => (memo[a + ',' + b] ??= seg(a, b));
  while (C.length < max) {
    let w: { s: ReturnType<typeof seg>; i: number } | null = null;
    for (let i = 1; i < C.length; i++) {
      const s = get(C[i - 1], C[i]);
      if (s.worst > tol && C[i] - C[i - 1] > 6 && (!w || s.worst > w.s.worst)) w = { s, i };
    }
    if (!w) break;
    const lo = C[w.i - 1] + 3,
      hi = C[w.i] - 3;
    C.splice(w.i, 0, Math.max(lo, Math.min(hi, w.s.at)));
  }
  return {
    keys: C.map((c, i) => ({ t: P[c].t, v: P[c].v, ease: i < C.length - 1 ? get(c, C[i + 1]).e : '' })),
    worst: Math.max(...C.slice(1).map((c, i) => get(C[i], c).worst)),
  };
}

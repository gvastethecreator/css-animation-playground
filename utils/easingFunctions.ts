import { getEasingFunction, EASING_CSS_MAP } from '../easing';
import type { EngineConfig, EasingName } from '../types';
import { defaultEngineConfig } from './historyState';
export const GROUPS = {
  Standard: ['linear', 'ease', 'easeIn', 'easeOut', 'easeInOut'],
  Sine: ['easeInSine', 'easeOutSine', 'easeInOutSine'],
  Quad: ['easeInQuad', 'easeOutQuad', 'easeInOutQuad'],
  Cubic: ['easeInCubic', 'easeOutCubic', 'easeInOutCubic'],
  Quart: ['easeInQuart', 'easeOutQuart', 'easeInOutQuart'],
  Quint: ['easeInQuint', 'easeOutQuint', 'easeInOutQuint'],
  Expo: ['easeInExpo', 'easeOutExpo', 'easeInOutExpo'],
  Circ: ['easeInCirc', 'easeOutCirc', 'easeInOutCirc'],
  Dynamic: [
    'easeInBack',
    'easeOutBack',
    'easeInOutBack',
    'easeOutBackSoft',
    'easeInElastic',
    'easeOutElastic',
    'easeInOutElastic',
    'easeInBounce',
    'easeOutBounce',
    'easeInOutBounce',
    'spring',
    'springy',
    'snappy',
    'snap',
    'bouncy',
    'anticipateOvershoot',
    'materialAccelerate',
    'materialDecelerate',
  ],
};
export const isElastic = (e: string) => e.endsWith('Elastic');
export const bez = (e: string) => {
  const names: Record<string, number[]> = {
    ease: [0.25, 0.1, 0.25, 1],
    easeIn: [0.42, 0, 1, 1],
    easeOut: [0, 0, 0.58, 1],
    easeInOut: [0.42, 0, 0.58, 1],
    linear: [0, 0, 1, 1],
  };
  const s = e.startsWith('cubic-bezier') ? e : EASING_CSS_MAP[e as EasingName];
  const values = s?.startsWith('cubic') ? s.match(/-?[\d.]+/g)?.map(Number) : null;
  return names[e] ?? (values?.length === 4 && values.every(Number.isFinite) ? values : null);
};
function elasticParams(e: string, config: EngineConfig) {
  const { easeAmplitude: a, easePeriod: p } = config.gsap;
  const amplitude = Math.max(1, a),
    frequency = (2 * Math.PI * Math.min(1, a)) / (p * (e === 'easeInOutElastic' ? 1.5 : 1));
  return { amplitude, frequency, phase: Math.asin(1 / amplitude) };
}
export function speed(e: string, config = defaultEngineConfig) {
  if (!isElastic(e)) return getEasingFunction(e);
  const { amplitude, frequency, phase } = elasticParams(e, config);
  const out = (t: number) =>
    t <= 0 ? 0 : t >= 1 ? 1 : amplitude * 2 ** (-10 * t) * Math.sin(t * frequency - phase) + 1;
  if (e === 'easeOutElastic') return out;
  if (e === 'easeInElastic') return (t: number) => 1 - out(1 - t);
  return (t: number) => (t < 0.5 ? (1 - out(1 - 2 * t)) / 2 : (1 + out(2 * t - 1)) / 2);
}
export function cssEase(e: string, config: EngineConfig) {
  const names: Record<string, string> = {
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    linear: 'linear',
  };
  if (names[e]) return names[e];
  const b = bez(e);
  if (b) return 'cubic-bezier(' + b.join(', ') + ')';
  const f = speed(e, config);
  // Resolve oscillations before measuring linear interpolation error.
  const points = ['0'];
  function segment(a: number, b: number, depth: number) {
    const m = (a + b) / 2;
    if (
      depth < 14 &&
      (depth < 6 || [0.25, 0.5, 0.75].some((t) => Math.abs(f(a + (b - a) * t) - f(a) * (1 - t) - f(b) * t) > 0.00012))
    ) {
      segment(a, m, depth + 1);
      segment(m, b, depth + 1);
    } else points.push(+f(b).toFixed(6) + ' ' + +(b * 100).toFixed(6) + '%');
  }
  segment(0, 1, 0);
  return 'linear(' + points.join(', ') + ')';
}
export const BEZIER = `const bezier = (x1, y1, x2, y2) => (x) => {
  let lo = 0, hi = 1, t = x;
  const at = (a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
  for (let i = 0; i < 24; i++) {
    if (at(x1, x2) < x) lo = t; else hi = t;
    t = (lo + hi) / 2;
  }
  return at(y1, y2);
};
`;

const BOUNCE = `const bounce = (t) => {
  const [s, a] = t < 1 / 2.75 ? [0, 0] : t < 2 / 2.75 ? [1.5, 0.75] : t < 2.5 / 2.75 ? [2.25, 0.9375] : [2.625, 0.984375];
  return 7.5625 * (t - s / 2.75) ** 2 + a;
};
`;

export function jsEase(e: string, id: string, done: Set<string>, config: EngineConfig) {
  const b = bez(e);
  let pre = '';
  const need = (k: string, s: string) => {
    if (!done.has(k)) {
      done.add(k);
      pre += s;
    }
  };
  if (b) {
    need('bezier', BEZIER);
    return pre + `const ${id} = bezier(${b.join(', ')});\n`;
  }
  const m = e.match(/^ease(In|Out|InOut)(Elastic|Bounce)$/);
  if (!m) return `const ${id} = t => t;\n`;
  let f = 'bounce';
  if (m[2] === 'Bounce') need(f, BOUNCE);
  else {
    f = m[1] === 'InOut' ? 'elasticWide' : 'elastic';
    const { amplitude, frequency, phase } = elasticParams(e, config);
    need(
      f,
      `const ${f} = t => t <= 0 ? 0 : t >= 1 ? 1 : ${amplitude} * 2 ** (-10 * t) * Math.sin(t * ${frequency} - ${phase}) + 1;\n`,
    );
  }
  return (
    pre +
    `const ${id} = (t) => ${m[1] === 'Out' ? `${f}(t)` : m[1] === 'In' ? `1 - ${f}(1 - t)` : `(t < 0.5 ? (1 - ${f}(1 - 2 * t)) / 2 : (1 + ${f}(2 * t - 1)) / 2)`};\n`
  );
}

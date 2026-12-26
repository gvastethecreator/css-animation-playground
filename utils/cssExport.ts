import type { TransformState } from '../types';
import { createAnimationSampler } from './animationSampling';
import { getTransformString, getFilterString } from './styleUtils';
import { cssEase } from './easingFunctions';
import type { ExportScene } from './codeExport';

type Key = keyof TransformState;
const family = (k: Key) => {
  if (k.startsWith('perspective')) return k === 'perspective' ? 'perspective' : 'perspective-origin';
  if (k.startsWith('transformOrigin')) return 'transform-origin';
  if (/^(translate|rotate|scale|skew)/.test(k)) return 'transform';
  if (/^(blur|brightness|contrast|dropShadow)/.test(k)) return 'filter';
  if (k === 'imageWidth') return 'width';
  if (k === 'textColor') return 'color';
  return k.replace(/Enabled$/, '').replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
};
const styles = (v: TransformState): Record<string, string> => ({
  transform: getTransformString(v),
  'transform-origin': `${v.transformOriginX}% ${v.transformOriginY}% ${v.transformOriginZ}px`,
  perspective: v.perspective + 'px',
  'perspective-origin': `${v.perspectiveOriginX}% ${v.perspectiveOriginY}%`,
  filter: getFilterString(v),
  opacity: String(v.opacityEnabled ? +v.opacity.toFixed(5) : 1),
  'border-radius': (v.borderRadiusEnabled ? v.borderRadius : 0) + 'px',
  'font-size': v.fontSize + 'px',
  'font-weight': String(v.fontWeight),
  'letter-spacing': v.letterSpacing + 'px',
  color: v.textColor,
  width: v.imageWidth + 'px',
});
const weight = (k: Key) => (k.startsWith('scale') ? 450 : k === 'opacity' ? 100 : /^(rotate|skew)/.test(k) ? 10 : 1);
export function cssExport({
  transforms: base,
  animationData: data,
  timelineState: tl,
  engineConfig,
  stageElement,
}: ExportScene) {
  const D = tl.duration,
    sample = createAnimationSampler(data, engineConfig);
  const at = (t: number) => ({ ...base, ...sample(t, tl.easing) });
  const keys = Object.keys(data) as Key[];
  const own = keys.filter((k) => !(family(k) in styles(base)));
  const cache = new Map<string, string>();
  function ease(e: string) {
    if (!cache.has(e)) cache.set(e, cssEase(e, engineConfig));
    return cache.get(e)!;
  }
  function frames(tracks: Key[]) {
    const names = [...new Set(tracks.map(family))];
    const times = [...new Set([0, D, ...tracks.flatMap((k) => data[k]!.map((q) => q.time))])]
      .filter((t) => t >= 0 && t <= D)
      .sort((a, b) => a - b);
    const lines: string[] = [];
    function emit(t: number, v: TransformState, e: string) {
      const css = styles(v);
      const timing = t < D && e !== tl.easing ? `    animation-timing-function: ${ease(e)};\n` : '';
      lines.push(
        `  ${+((100 * t) / D).toFixed(6)}% {\n${timing}${names.map((name) => `    ${name}: ${css[name]};`).join('\n')}\n  }`,
      );
    }
    // If different tracks cross a boundary, only subdivide intervals where linear interpolation drifts.
    function split(a: number, b: number, left: TransformState, right: TransformState, depth = 0) {
      const m = (a + b) / 2,
        mid = at(m);
      const inaccurate = (x: TransformState, t: number) =>
        tracks.some((k) => {
          const u = left[k],
            v = right[k],
            w = x[k];
          return (
            typeof u === 'number' &&
            typeof v === 'number' &&
            typeof w === 'number' &&
            Math.abs(u * (1 - t) + v * t - w) * weight(k) > 0.22
          );
        });
      if (
        depth < 12 &&
        (depth < 2 ||
          inaccurate(mid, 0.5) ||
          inaccurate(at(a + (b - a) * 0.25), 0.25) ||
          inaccurate(at(a + (b - a) * 0.75), 0.75))
      ) {
        split(a, m, left, mid, depth + 1);
        split(m, b, mid, right, depth + 1);
      } else emit(a, left, 'linear');
    }
    times.forEach((a, i) => {
      const b = times[i + 1];
      const active = tracks.flatMap((k) => {
        const s = data[k]!,
          j = s.findIndex((q, n) => q.time <= a && s[n + 1]?.time >= b);
        return j < 0 || s[j].value === s[j + 1].value
          ? []
          : [{ whole: s[j].time === a && s[j + 1].time === b, e: s[j].easing || tl.easing }];
      });
      if (!active.length || active.every((x) => x.whole && x.e === active[0].e))
        emit(a, at(a), active[0]?.e ?? tl.easing);
      else split(a, b, at(a), at(b));
    });
    return lines.join('\n');
  }
  const lens = keys.filter((k) => k.startsWith('perspective'));
  const el = keys.filter((k) => !own.includes(k) && !lens.includes(k));
  const names = [...new Set(el.map(family))];
  const one = el.length ? frames(el) : '';
  let sets = one ? [{ name: 'playground', body: one }] : [];
  if (names.length > 1) {
    const many = names.map((f) => ({ name: 'playground-' + f, body: frames(el.filter((k) => family(k) === f)) }));
    if (many.reduce((n, q) => n + q.body.length + 60, 0) < one.length * 0.8) sets = many;
  }
  const run = (name: string) =>
    `${name} ${D / 1000}s ${ease(tl.easing)} ${tl.isLooping ? 'infinite ' : ''}${tl.direction} both`;
  const css = styles(base);
  const still = [
    'transform-origin',
    'transform',
    'filter',
    'opacity',
    'border-radius',
    ...(stageElement === 'text'
      ? ['color', 'font-size', 'letter-spacing', 'font-weight']
      : stageElement === 'image'
        ? ['width']
        : []),
  ].filter((k) => !names.includes(k) && css[k] !== 'none' && !(k === 'opacity' && css[k] === '1'));
  const props = (list: string[]) => list.map((k) => `  ${k}: ${css[k]};\n`).join('');
  const head = `${own.length ? `/* Preview only: ${own.join(', ')} */\n` : ''}.parent {\n${props(['perspective', 'perspective-origin'])}${lens.length ? `  animation: ${run('lens')};\n` : ''}}\n\n.element {\n${props(still)}${sets.length ? `  animation: ${sets.map((s) => run(s.name)).join(',\n    ')};\n` : ''}}`;
  if (lens.length) sets.push({ name: 'lens', body: frames(lens) });
  return head + sets.map((s) => `\n\n@keyframes ${s.name} {\n${s.body}\n}`).join('');
}

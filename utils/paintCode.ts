import { AXIS, KIND, kc, ac, axisOf, type Axis, type Kind } from './tones';
const RX =
  /\b(translate3d|scale3d|skew)\(([^()]*)\)|\b(rotate|skew|translate|scale)([XYZ])\(([^()]*)\)|\b(blur|brightness|contrast)\(([^()]*)\)|(drop-shadow)(\((?:[^()]|\([^()]*\))*\))|\b(transform-origin|perspective-origin|perspective|border-radius|opacity|letter-spacing|font-size|font-weight)(: )([^;]+)|\b((?:translate|rotate|scale|skew|transformOrigin|perspectiveOrigin|dropShadow)[XYZ]|perspective|opacity|blur|brightness|contrast|borderRadius|dropShadowBlur|dropShadowColor|fontSize|letterSpacing|fontWeight|textColor|imageWidth)\b(: (?:-?[\d.]+|'[^']*'))?/g;

const xyz = Object.values(AXIS);
const css: Record<string, Kind> = {
  'transform-origin': 'pivot',
  'perspective-origin': 'camera',
  perspective: 'camera',
  'border-radius': 'shape',
  opacity: 'opacity',
};
export function paintCode(line: string) {
  const tokens: { text: string; color?: string }[] = [];
  const add = (text: string, color?: string) => tokens.push({ text, color });
  let pos = 0;
  for (const m of line.matchAll(RX)) {
    add(line.slice(pos, m.index));
    pos = m.index + m[0].length;
    if (m[1]) {
      add(m[1], KIND[m[1] === 'skew' ? 'skew' : m[1] === 'scale3d' ? 'scale' : 'move'][1]);
      add('(');
      m[2].split(/(,\s*)/).forEach((x, i) => add(x, i % 2 ? undefined : xyz[i / 2]));
      add(')');
    } else if (m[3]) {
      const color = AXIS[m[4] as Axis];
      add(m[3], kc(m[3] + m[4]));
      add(m[4], color);
      add('(');
      add(m[5], color);
      add(')');
    } else if (m[6] || m[8]) add(m[0], KIND[m[6] ? 'filters' : 'shape'][1]);
    else if (m[10]) {
      const c = KIND[css[m[10]] ?? 'object'][1];
      add(m[10], c);
      add(m[11]);
      if (m[10].includes('origin')) m[12].split(/(\s+)/).forEach((v, i) => add(v, xyz[i / 2]));
      else add(m[12], c);
    } else {
      const k = m[13],
        a = axisOf(k);
      add(a ? k.slice(0, -1) : k, kc(k));
      if (a) add(a, ac(k));
      if (m[14]) {
        add(': ');
        add(m[14].slice(2), ac(k));
      }
    }
  }
  add(line.slice(pos));
  return tokens;
}

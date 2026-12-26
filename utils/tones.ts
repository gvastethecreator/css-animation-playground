import type { TransformState } from '../types';
export const AXIS = { X: '#FF3B5C', Y: '#A8EA5A', Z: '#1C8EFF' };
export const KIND = {
  move: ['Move', '#FFC21A'],
  turn: ['Turn', '#BFA3FF'],
  scale: ['Scale', '#7DF0F4'],
  skew: ['Skew', '#E64DC0'],
  pivot: ['Pivot', '#F5E6CE'],
  camera: ['Camera', '#E8986A'],
  opacity: ['Opacity', '#A3B6CE'],
  filters: ['Filters', '#7CCBA6'],
  shape: ['Shape', '#A58A66'],
  object: ['Object', '#E3C6EE'],
} as const;
export type Kind = keyof typeof KIND;
export type Axis = keyof typeof AXIS;
export type Tool = 'move' | 'turn' | 'scale' | 'skew';
export type Property = keyof TransformState;
export const tools: Tool[] = ['move', 'turn', 'scale', 'skew'];
export const kindOf = (k0: string): Kind => {
  const k = k0.replace(/Enabled$/, '');
  return k.startsWith('translate')
    ? 'move'
    : k.startsWith('rotate')
      ? 'turn'
      : k.startsWith('scale')
        ? 'scale'
        : k.startsWith('skew')
          ? 'skew'
          : k.startsWith('transformOrigin')
            ? 'pivot'
            : k.startsWith('perspective')
              ? 'camera'
              : k === 'opacity'
                ? 'opacity'
                : /^(blur|brightness|contrast)$/.test(k)
                  ? 'filters'
                  : /^(borderRadius|dropShadow)/.test(k)
                    ? 'shape'
                    : 'object';
};
export const axisOf = (k: string) =>
  /^(translate|rotate|scale|skew|transformOrigin|perspectiveOrigin|dropShadow)[XYZ]$/.test(k)
    ? (k.at(-1) as Axis)
    : undefined;
export const kc = (k: string) => KIND[kindOf(k)][1];
export const ac = (k: string) => {
  const a = axisOf(k);
  return a ? AXIS[a] : kc(k);
};
export const keyShape = (e: string) =>
  !e || e === 'linear' ? 'li' : /lastic|ounce|spring|bouncy/.test(e) ? 'sp' : 'cu';
export const PROPS: Partial<Record<Property, [string] | [string, number, number, number, string]>> = {
  translateX: ['Move X', -600, 600, 1, 'px'],
  translateY: ['Move Y', -600, 600, 1, 'px'],
  translateZ: ['Move Z', -1000, 1000, 1, 'px'],
  rotateX: ['Turn X', -360, 360, 1, '°'],
  rotateY: ['Turn Y', -360, 360, 1, '°'],
  rotateZ: ['Turn Z', -360, 360, 1, '°'],
  scaleX: ['Scale X', 0, 5, 0.01, ''],
  scaleY: ['Scale Y', 0, 5, 0.01, ''],
  scaleZ: ['Scale Z', 0, 5, 0.01, ''],
  skewX: ['Skew X', -90, 90, 1, '°'],
  skewY: ['Skew Y', -90, 90, 1, '°'],
  transformOriginX: ['Pivot X', -100, 200, 1, '%'],
  transformOriginY: ['Pivot Y', -100, 200, 1, '%'],
  transformOriginZ: ['Pivot Z', -500, 500, 1, 'px'],
  perspective: ['Lens', 1, 2000, 10, 'px'],
  perspectiveOriginX: ['Eye X', -100, 200, 1, '%'],
  perspectiveOriginY: ['Eye Y', -100, 200, 1, '%'],
  opacity: ['Opacity', 0, 1, 0.01, ''],
  blur: ['Blur', 0, 50, 0.1, 'px'],
  brightness: ['Brightness', 0, 200, 1, '%'],
  contrast: ['Contrast', 0, 200, 1, '%'],
  borderRadius: ['Corners', 0, 200, 1, 'px'],
  dropShadowX: ['Shadow X', -100, 100, 1, 'px'],
  dropShadowY: ['Shadow Y', -100, 100, 1, 'px'],
  dropShadowBlur: ['Shadow blur', 0, 100, 1, 'px'],
  dropShadowColor: ['Shadow color'],
  fontSize: ['Size', 8, 200, 1, 'px'],
  letterSpacing: ['Spacing', -10, 50, 0.1, 'px'],
  fontWeight: ['Weight', 100, 900, 100, ''],
  textColor: ['Color'],
  imageWidth: ['Width', 10, 1000, 1, 'px'],
  cubeShowNumbers: ['Numbers'],
  cubeWireframe: ['Wireframe'],
  modelWireframe: ['Wireframe'],
};
export const label = (k: Property) => PROPS[k]?.[0] ?? k.replace(/Enabled$/, ' switch');
export const range = (k: Property) => {
  const r = PROPS[k];
  return r?.length === 5 ? r : undefined;
};
export const properties = Object.keys(PROPS) as Property[];
export const enabledKey = (k: Property): Property | undefined =>
  /^(opacity|blur|brightness|contrast|borderRadius)$/.test(k)
    ? ((k + 'Enabled') as Property)
    : k.startsWith('dropShadow')
      ? 'dropShadowEnabled'
      : undefined;
export const unsupported = (k: Property) =>
  /^(blur|brightness|contrast|dropShadow|borderRadius|perspectiveOrigin)/.test(k);
export const fmt = (n: number) => String(+n.toFixed(2));
export const vars = (v: Record<string, string | number>) => v as React.CSSProperties;

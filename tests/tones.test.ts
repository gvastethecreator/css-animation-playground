import { it, expect } from 'vite-plus/test';
import { defaultTransformState } from '../types';
import { AXIS, kindOf, axisOf, ac, KIND } from '../utils/tones';
it('maps every property to its group and keeps coordinates independent of the tool', () => {
  for (const k of Object.keys(defaultTransformState)) {
    const a = axisOf(k);
    expect(ac(k)).toBe(a ? AXIS[a] : KIND[kindOf(k)][1]);
    expect(ac(k)).toMatch(/^#[A-F0-9]{6}$/);
  }
  expect(ac('rotateX')).toBe(ac('translateX'));
  expect(kindOf('perspectiveOriginY')).toBe('camera');
});

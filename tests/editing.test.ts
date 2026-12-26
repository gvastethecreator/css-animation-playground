import { it, expect } from 'vite-plus/test';
import { calc } from '../utils/arithmetic';
import { fitPoses } from '../utils/fitPoses';
import { example } from '../utils/example';
import { entries, shift } from '../utils/poseClipboard';
it('accepts arithmetic and keeps invalid values unchanged', () => {
  expect(calc('360/8', 0)).toBe(45);
  expect(calc('+=5', 45)).toBe(50);
  expect(calc('*=2', 4)).toBe(8);
  expect(calc('1/0', 4)).toBe(4);
});
it('fits a hand drawn arc in eight poses and preserves both endpoints', () => {
  const points = Array.from({ length: 120 }, (_, i) => ({
    t: i * 12,
    v: [i * 3, -Math.sin((i / 119) * Math.PI) * 180],
  }));
  const { keys } = fitPoses(points, 14);
  expect(keys.length).toBeLessThanOrEqual(8);
  expect(keys[0].v).toEqual(points[0].v);
  expect(keys.at(-1)!.v).toEqual(points.at(-1)!.v);
});
it('moves or duplicates a group without touching other tracks', () => {
  const doc = example();
  const group = entries(doc.animationData).filter((x) => x.q.time === 900 && x.k.startsWith('rotate'));
  for (const copy of [false, true]) {
    const { data } = shift(doc, group, 110, copy);
    expect(data.translateX).toEqual(doc.animationData.translateX);
    expect(data.rotateY?.some((q) => q.time === 1010)).toBe(true);
    expect(data.rotateY?.some((q) => q.time === 900)).toBe(copy);
  }
});

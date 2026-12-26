import type { AnimationData, HistoryState, Keyframe, TransformState } from '../types';
import { enabledKey, range, type Property } from './tones';
export type Entry = { k: Property; q: Keyframe };
export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
export const entries = (data: AnimationData) =>
  (Object.keys(data) as Property[]).flatMap((k) => (data[k] ?? []).map((q) => ({ k, q })));
export const key = (time: number, value: Keyframe['value'], easing = ''): Keyframe => ({
  id: crypto.randomUUID(),
  time,
  value,
  easing,
});
export function insert(data: AnimationData, k: Property, q: Keyframe) {
  data[k] = [...(data[k] ?? []).filter((a) => a.time !== q.time), q].sort((a, b) => a.time - b.time);
}
export function change(doc: HistoryState, time: number, values: Partial<TransformState>, animate = false) {
  const transforms = { ...doc.transforms },
    animationData = { ...doc.animationData };
  for (const k of Object.keys(values) as Property[]) {
    const r = range(k),
      v = values[k]!,
      value = typeof v === 'number' && r ? clamp(v, r[1], r[2]) : v;
    const flag = enabledKey(k);
    if (flag) Object.assign(transforms, { [flag]: true });
    if (animate || animationData[k]?.length) {
      const prev = animationData[k]?.find((q) => q.time === time);
      insert(animationData, k, prev ? { ...prev, value } : key(time, value));
    } else Object.assign(transforms, { [k]: value });
  }
  return { transforms, animationData };
}
export function shift(doc: HistoryState, group: Entry[], delta: number, copy = false) {
  const data = { ...doc.animationData };
  const times = group.map((x) => x.q.time);
  const offset = clamp(delta, -Math.min(...times), doc.timelineDuration - Math.max(...times));
  if (!copy) for (const { k, q } of group) data[k] = data[k]?.filter((a) => a.id !== q.id);
  const ids = group.map(({ k, q }) => {
    const next = copy ? key(q.time + offset, q.value, q.easing) : { ...q, time: q.time + offset };
    insert(data, k, next);
    return next.id;
  });
  return { data, ids, offset };
}
export type Clip = { pose: TransformState } | { keys: Entry[] };
export function paste(doc: HistoryState, time: number, clip: Clip) {
  if ('keys' in clip) {
    const group = clip.keys;
    const result = shift(doc, group, time - Math.min(...group.map((x) => x.q.time)), true);
    return { patch: { animationData: result.data }, ids: result.ids };
  }
  const values: Partial<TransformState> = {};
  for (const k of Object.keys(clip.pose) as Property[]) {
    if (doc.animationData[k]?.length || doc.transforms[k] !== clip.pose[k])
      Object.assign(values, { [k]: clip.pose[k] });
  }
  const patch = change(doc, time, values, entries(doc.animationData).length > 0);
  return { patch, ids: [] as string[] };
}

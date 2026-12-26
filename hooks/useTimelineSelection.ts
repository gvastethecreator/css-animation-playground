import { useState } from 'react';
import { entries, paste, type Entry, type Clip } from '../utils/poseClipboard';
import type { HistoryState, TransformState } from '../types';

export function useTimelineSelection(
  doc: HistoryState,
  v: TransformState,
  t: number,
  commit: (patch: Partial<HistoryState>) => void,
  say: (s: string) => void,
  full: boolean,
) {
  const [ids, select] = useState<string[]>([]),
    [clip, setClip] = useState<Clip>();
  const all = entries(doc.animationData),
    picked = all.filter(({ q }) => ids.includes(q.id));
  const times = [...new Set(all.map((x) => x.q.time))].sort((a, b) => a - b);
  const pose = all.filter((x) => x.q.time === t);
  function remove(group: Entry[] = full && picked.length ? picked : pose) {
    if (!group.length) return;
    const data = { ...doc.animationData },
      transforms = { ...doc.transforms },
      controls = { ...doc.trackControls };
    for (const { k, q } of group) {
      data[k] = data[k]?.filter((x) => x.id !== q.id);
      if (!data[k]?.length) {
        delete data[k];
        delete controls[k];
        Object.assign(transforms, { [k]: v[k] });
      }
    }
    commit({ transforms, animationData: data, trackControls: controls });
    select([]);
    say(
      !full && pose.length === group.length && pose.every((a) => group.includes(a))
        ? 'Pose removed. Ctrl Z brings it back'
        : group.length === 1
          ? 'Key removed. Ctrl Z brings it back'
          : `${group.length} keys removed. Ctrl Z brings them back`,
    );
  }
  function copy(asPose = false) {
    const keys = !asPose && full && picked.length > 0;
    setClip(keys ? { keys: picked } : { pose: v });
    say(
      keys
        ? picked.length === 1
          ? '1 key copied'
          : `${picked.length} keys copied`
        : 'Pose copied. Go to another moment and paste it',
    );
  }
  function put(source = clip, time = t) {
    if (!source) return say('Nothing copied yet');
    const { patch, ids } = paste(doc, time, source);
    commit(patch);
    select(ids);
    say(ids.length ? (ids.length === 1 ? '1 key pasted' : `${ids.length} keys pasted`) : 'Pose pasted here');
  }
  function repeat() {
    if (!picked.length) return;
    const x = picked.map((a) => a.q.time),
      hi = Math.max(...x),
      lo = Math.min(...x);
    const next = hi === lo ? lo + 200 : hi;
    const end = next + hi - lo;
    if (end > 60000) return;
    const duration = Math.max(doc.timelineDuration, end);
    const { patch, ids } = paste({ ...doc, timelineDuration: duration }, next, { keys: picked });
    commit({ ...patch, timelineDuration: duration });
    select(ids);
  }
  return { all, times, picked, select, remove, copy, put, repeat, clip };
}

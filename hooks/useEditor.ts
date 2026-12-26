import { useState, useMemo, useEffect, useRef, useSyncExternalStore } from 'react';
import {
  ANIMATION_PRESETS,
  VIEW_PRESETS,
  defaultTransformState,
  type HistoryState,
  type TransformState,
  type PresetName,
  type PresetAnimationName,
} from '../types';
import { useAppStore } from '../store/useAppStore';
import { useStageViewport } from './useStageViewport';
import { getFrameDuration } from '../utils/timelineMath';
import { useHistoryManager } from './useHistoryManager';
import { useAnimationPlayer } from './useAnimationPlayer';
import { useStageElementManager } from './useStageElementManager';
import { useTimelineSelection } from './useTimelineSelection';
import { example } from '../utils/example';
import { change, clamp, key, shift } from '../utils/poseClipboard';
import { getActiveAnimationProperties, toggleTrackControl } from '../utils/trackControls';
import { createAnimationSampler } from '../utils/animationSampling';
import { getTimelineDocumentState } from '../utils/timelineState';
import { properties, range, unsupported, type Property, type Tool } from '../utils/tones';
import { toggleKeyframe, updateMultipleKeyframes } from '../utils/animationEditing';

function watch(onChange: () => void) {
  const q = matchMedia('(prefers-reduced-motion: reduce)');
  q.addEventListener('change', onChange);
  return () => q.removeEventListener('change', onChange);
}
export function useEditor() {
  const reduced = useSyncExternalStore(watch, () => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const app = useAppStore(),
    history = useHistoryManager(example),
    media = useStageElementManager();
  const full = app.mode === 'full',
    three = app.animationEngine === 'threejs';
  const [tool, setTool] = useState<Tool>('move'),
    [notice, say] = useState(''),
    [panel, setPanel] = useState<'time' | 'nums' | 'speed' | 'code'>('time');
  const [overlay, open] = useState<'moves' | 'keys' | null>(null),
    [tracks, setTracks] = useState(false),
    [linked, link] = useState(true);
  const [guides, showGuides] = useState(true),
    [moments, showMoments] = useState(true),
    [bare, hide] = useState(false);
  const [size, setSize] = useState<readonly [number, number]>([300, 380]);
  const { camera, view, center, focus } = useStageViewport();
  const [seen, setSeen] = useState('');
  const originalView = useRef<HistoryState | null>(null);
  const doc = history.currentState,
    data = doc.animationData;
  const tl = useMemo(() => getTimelineDocumentState(doc), [doc]);
  const { currentTime, isPlaying: playing, fps } = app.timelineState;
  const t = clamp(currentTime, 0, tl.duration);
  const seek = (time: number, play = false) =>
    app.setTimelineState({ currentTime: clamp(time, 0, tl.duration), isPlaying: play });
  const play = () => seek(t >= tl.duration ? 0 : t, !playing);
  useEffect(() => {
    if (reduced) app.setTimelineState({ isPlaying: false });
  }, [reduced, app.setTimelineState]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (data.translateX?.[1]?.time === 900 && tl.duration === 1600) app.setTimelineState({ currentTime: 900 });
      app.setUiState({ showGrid: false });
    }
  }, [data, tl.duration, app.setTimelineState, app.setUiState]);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => say(''), 2700);
      return () => clearTimeout(id);
    }
  }, [notice]);
  const { mediaError } = media;
  useEffect(() => {
    if (mediaError) {
      say(mediaError);
      media.clearMediaError();
    }
  }, [mediaError]);
  useEffect(() => {
    if (media.stageElement === 'model') app.setAnimationEngine('threejs');
    view(undefined);
  }, [media.stageElement, app.setAnimationEngine]);
  const sample = useMemo(() => {
    const sampler = createAnimationSampler(data, doc.engineConfig),
      keys = getActiveAnimationProperties(data, doc.trackControls);
    return (time: number) => ({ ...doc.transforms, ...sampler(time, tl.easing, keys) });
  }, [data, doc.engineConfig, doc.transforms, doc.trackControls, tl.easing]);
  useAnimationPlayer(
    doc.transforms,
    data,
    { ...tl, currentTime: t, isPlaying: playing },
    seek,
    doc.trackControls,
    undefined,
    undefined,
    undefined,
    doc.engineConfig,
  );
  const v = sample(t);
  function commitChanges(patch: Partial<HistoryState>) {
    setSeen('');
    originalView.current = null;
    app.setTimelineState({ isPlaying: false });
    history.patchHistory({ ...doc, ...patch });
  }
  const selection = useTimelineSelection(doc, v, t, commitChanges, say, full);
  const { times, select, all } = selection;
  const rows = properties.filter((k) => data[k]?.length);
  const begin = history.beginHistoryGesture,
    end = history.commitHistoryGesture;
  function edit(values: Partial<TransformState>, force = false) {
    let target = doc;
    if (!full && times.length) {
      const next = { ...data };
      for (const k of Object.keys(values) as Property[]) {
        if (!next[k]?.length && range(k))
          next[k] = times.map((time) => key(time, doc.transforms[k], all.find((x) => x.q.time === time)?.q.easing));
      }
      target = { ...doc, animationData: next };
    }
    commitChanges(change(target, Math.round(t), values, force));
  }
  function number(k: Property, value: number) {
    const old = Number(v[k]);
    if (k.startsWith('scale') && linked && full) {
      const scale = (n: number) => (old ? (value * n) / old : value);
      edit({ scaleX: scale(v.scaleX), scaleY: scale(v.scaleY), scaleZ: scale(v.scaleZ) });
    } else edit({ [k]: value });
  }
  function toggle(k: Property, time = Math.round(t)) {
    const q = data[k]?.find((q) => q.time === time);
    if (q) return selection.remove([{ k, q }]);
    const current = sample(time);
    const next = toggleKeyframe(data, current, k, time);
    const added = next[k]!.find((q) => q.time === time)!;
    added.easing = '';
    const { transforms } = change(doc, time, { [k]: current[k] }, true);
    commitChanges({ animationData: next, transforms });
    seek(time);
    select([added.id]);
  }
  function add(every = false) {
    const keys = every
      ? properties.filter((k) => range(k) && (!three || !unsupported(k)) && !/^(font|letter|image)/.test(k))
      : rows.length
        ? rows
        : (['translateX', 'translateY'] as Property[]);
    const values = Object.fromEntries(keys.map((k) => [k, v[k]]));
    if (every) {
      const { animationData } = change(doc, Math.round(t), values, true);
      commitChanges({ animationData });
    } else edit(values, true);
  }
  function easing(e: string, group = selection.picked) {
    if (!group.length) commitChanges({ timelineEasing: e });
    else
      commitChanges({
        animationData: updateMultipleKeyframes(
          data,
          group.map(({ k, q }) => ({ property: k, keyframeId: q.id, newValues: { easing: e } })),
        ),
      });
  }
  function length(n: number, stretch = false) {
    const duration = clamp(Math.round(n), 100, 60000);
    const animationData = stretch
      ? Object.fromEntries(
          rows.map((k) => [k, data[k]!.map((q) => ({ ...q, time: Math.round((q.time * duration) / tl.duration) }))]),
        )
      : data;
    commitChanges({ animationData, timelineDuration: duration });
    seek(Math.min(duration, t));
  }
  function load(name?: PresetAnimationName) {
    const p = name && ANIMATION_PRESETS[name];
    const reset = example();
    if (p) {
      const state = p.timelineState;
      commitChanges({
        ...reset,
        transforms: { ...defaultTransformState, borderRadius: 6, dropShadowEnabled: false, ...p.initialTransforms },
        animationData: p.animationData,
        timelineDuration: state.duration,
        timelineDirection: state.direction ?? 'normal',
        timelineEasing: state.easing ?? 'linear',
        timelineIsLooping: state.isLooping,
        timelinePlayOnClick: doc.timelinePlayOnClick,
      });
      app.setTimelineState({ currentTime: 0, isPlaying: !reduced });
    } else {
      commitChanges(reset);
      app.setTimelineState({ currentTime: 900, isPlaying: false });
      say('Back to the first movement');
    }
    open(null);
    view(undefined);
    select([]);
    setSeen('');
  }
  function preset(name: string) {
    if (name === 'Layers apart') {
      app.setUiState({ isExploded: true });
      return;
    }
    app.setUiState({ isExploded: false });
    if (!name) {
      if (originalView.current) commitChanges(originalView.current);
      return;
    }
    const saved = originalView.current ?? doc;
    edit(VIEW_PRESETS[name as PresetName]);
    originalView.current = saved;
    setSeen(name);
  }
  function mode(next: 'easy' | 'full') {
    app.setMode(next);
    document.querySelector<HTMLButtonElement>('[data-mode=' + next + ']')?.focus({ preventScroll: true });
    hide(false);
    open(null);
    say(next === 'easy' ? 'Easy mode. The animation is the same' : 'Full mode. The animation is the same');
  }
  function undo(redo = false) {
    const state = redo ? history.handleRedo() : history.handleUndo();
    if (state) {
      select([]);
      seek(Math.min(state.timelineDuration, t));
      setSeen('');
      originalView.current = null;
    }
  }
  const track = (k: Property, action: 'solo' | 'mute') =>
    commitChanges({ trackControls: toggleTrackControl(doc.trackControls, k, action) });
  function nudge(ids: string[], delta: number, anchor: number) {
    const moved = shift(
      doc,
      all.filter((a) => ids.includes(a.q.id)),
      delta,
    );
    commitChanges({ animationData: moved.data });
    seek(anchor + moved.offset);
  }
  const step = (direction: number) => seek(t + direction * getFrameDuration(fps));
  const jump = (forward: boolean) =>
    seek(
      forward
        ? (times.find((n) => n > t) ?? tl.duration)
        : (times
            .slice()
            .reverse()
            .find((n) => n < t) ?? 0),
    );
  return {
    app,
    media,
    doc,
    data,
    tl,
    t,
    v,
    rows,
    fps,
    playing,
    play,
    seek,
    step,
    jump,
    sample,
    full,
    mode,
    three,
    history,
    undo,
    commit: commitChanges,
    edit,
    number,
    toggle,
    add,
    easing,
    length,
    track,
    nudge,
    begin,
    end,
    load,
    preset,
    seen,
    tool,
    setTool,
    notice,
    say,
    panel,
    setPanel,
    tracks,
    setTracks,
    overlay,
    open,
    linked,
    link,
    guides,
    showGuides,
    moments,
    showMoments,
    bare,
    hide,
    size,
    setSize,
    camera,
    view,
    center,
    focus,
    reduced,
    ...selection,
  };
}
export type Editor = ReturnType<typeof useEditor>;
export interface EditorProps {
  ed: Editor;
}

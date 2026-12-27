import { useWords, useText } from '@/components/Language';
import { lazy, Suspense, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { STAGE_STYLES } from '../types';
import { KIND, ac, axisOf, fmt, vars, type Property } from '../utils/tones';
import { clamp } from '../utils/poseClipboard';
import { Chrono, quad, poly, bounds, project } from './Chrono';
import { StageStrip } from './full/StageStrip';
import { AxisHandles } from './full/AxisHandles';
import { Tools } from './ModeSwitch';
import { RecordHud, type TransportProps } from './RecordHud';
import { KindIcon } from './KindIcon';
import { zoomAt } from '../hooks/useStageViewport';
import { pair } from '../hooks/useRecorder';
import { useStageDragHandlers } from '../hooks/useStageDragHandlers';
import { drag } from '../hooks/useScrub';
import StageCard from './StageCard';
import StageText from './StageText';
import StageCube from './StageCube';
import StageImage from './StageImage';
import { StagePrompt } from './StagePrompt';
const ThreeCanvas = lazy(() => import('./ThreeCanvas'));
export function Stage({ ed, rec }: TransportProps) {
  const { word, term } = useWords();
  const txt = useText();
  const { app, media, full, size, sample, tl, tool } = ed;
  const object = media.stageElement,
    style = STAGE_STYLES[app.stageStyle];
  const files = useStageDragHandlers(media.handleFileChange);
  const [box, resize] = useState([970, 540]),
    [w, h] = box,
    [W, H] = size;
  const stage = useRef<HTMLElement>(null),
    element = useRef<HTMLDivElement>(null);
  const [live, hud] = useState<{ x: number; y: number; keys: Property[] }>();
  const [locked, lock] = useState<typeof ed.camera>();
  const frames = useMemo(
    () => Array.from({ length: 27 }, (_, i) => quad(sample((tl.duration * i) / 26), size)),
    [sample, tl, size],
  );
  const poses = useMemo(() => ed.times.map((t) => quad(sample(t), size)), [sample, ed.data, size]);
  const [l, u, r, b] = bounds(frames.flat()),
    small = w < 700;
  const fit = clamp(
    Math.min((w - (small ? 44 : 260)) / Math.max(W, r - l), (h - (small ? 96 : 92)) / Math.max(H * 0.7, b - u)),
    0.05,
    1.3,
  );
  const auto = {
    s: fit,
    x: (-(l + r) / 2) * fit + (small || full ? 0 : 34),
    y: (-(u + b) / 2) * fit + (small ? -12 : 0),
  };
  const first = sample(0),
    recordScale = Math.min(fit, (w * 0.34) / W, (h * 0.5) / H);
  const { x, y, s } = rec.frame
    ? {
        s: recordScale,
        x: -first.translateX * 0.6 * recordScale,
        y: (small ? 26 : 0) - first.translateY * 0.6 * recordScale,
      }
    : (locked ?? ((full && ed.camera) || auto));
  const v = rec.frame?.pose ?? ed.v;
  const color = KIND[tool][1];
  const [a, d, kx, ky] = pair[tool];
  const q = quad(v, size).map((p) => p.map((z) => z * s));
  const model = object === 'model' && !!media.modelDataUrl && ed.three;
  const prompt = object === 'model' && !model ? 'model' : object === 'image' && !media.imageDataUrl ? 'image' : null;
  function zoom(factor: number, px = 0, py = 0) {
    ed.view(zoomAt({ x, y, s }, factor, px, py));
  }
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([e]) => resize([e.contentRect.width, e.contentRect.height]));
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (model) {
      ed.setSize([200, 200]);
      return;
    }
    const node = element.current;
    if (!node) return;
    const observer = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width && height) ed.setSize((prev) => (prev[0] === width && prev[1] === height ? prev : [width, height]));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [object, model, prompt, ed.setSize]);
  useLayoutEffect(() => {
    const node = stage.current!;
    function wheel(e: WheelEvent) {
      if (!full || rec.frame || prompt) return;
      e.preventDefault();
      const box = node.getBoundingClientRect();
      zoom(s * Math.exp(-e.deltaY * 0.0015), e.clientX - box.left - w / 2, e.clientY - box.top - h / 2);
    }
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  });
  useLayoutEffect(() => {
    if (!ed.center) return;
    const eye = ed.center === 'eye';
    const px = ((eye ? v.perspectiveOriginX : v.transformOriginX) / 100 - 0.5) * W,
      py = ((eye ? v.perspectiveOriginY : v.transformOriginY) / 100 - 0.5) * H;
    const pt = eye ? [px, py] : project(v, size)(px, py, v.transformOriginZ);
    ed.view({ x: -pt[0] * s, y: -pt[1] * s, s });
    ed.focus(undefined);
  });
  function start(e: PointerEvent, k?: Property, delta?: (x: number, y: number) => number) {
    if (e.button !== 0) return;
    e.stopPropagation();
    if (rec.frame) {
      const update = rec.pointer();
      drag(
        e,
        (dx, dy) => update(dx / s, dy / s),
        (_, p) => rec.stop(p.type === 'pointercancel'),
      );
      return;
    }
    ed.seek(ed.t);
    ed.begin();
    lock({ x, y, s });
    const rect = stage.current!.getBoundingClientRect();
    drag(
      e,
      (dx, dy, p) => {
        if (k && delta) ed.edit({ [k]: Number(v[k]) + delta(dx, dy) });
        else if (tool === 'scale' && ed.linked) ed.number('scaleX', v.scaleX + dx * kx);
        else
          ed.edit({
            [a]: v[a] + (dx * kx) / (tool === 'move' ? s : 1),
            [d]: v[d] + (dy * ky) / (tool === 'move' ? s : 1),
          });
        hud({
          x: clamp(p.clientX - rect.left, 84, w - 84),
          y: Math.max(4, p.clientY - rect.top - 48),
          keys: k ? [k] : [a, d],
        });
      },
      (moved) => {
        ed.end();
        hud(undefined);
        lock(undefined);
        if (!moved && ed.doc.timelinePlayOnClick) ed.play();
      },
    );
  }
  const shared = {
    ref: element,
    transforms: v,
    isExploded: object === 'card' && app.uiState.isExploded,
    isAdjusting: true,
    isPlaying: ed.playing,
    showStageUI: false,
    willChangeString: 'transform,opacity,filter',
  };
  const loading = <p className="model-status">{word('Loading the model')}</p>;
  return (
    <>
      {full && <StageStrip ed={ed} scale={s} zoom={zoom} />}
      <main
        ref={stage}
        className="stage"
        aria-label={word('Stage')}
        style={vars({ '--stage-bg': app.stageStyle === 'Default' ? '#0c0c0c' : style.stage.background, '--c': color })}
        onDragEnter={files.handleDragEnter}
        onDragLeave={files.handleDragLeave}
        onDragOver={files.handleDragOver}
        onDrop={files.handleDrop}
        data-drop={files.isDraggingOver || undefined}
        onPointerDownCapture={(e) => {
          if (full && e.altKey && !rec.frame && !prompt) {
            e.stopPropagation();
            drag(e, (dx, dy) => ed.view({ x: x + dx, y: y + dy, s }));
          }
        }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button,label,input')) return;
          if (full && !rec.frame && !prompt) drag(e, (dx, dy) => ed.view({ x: x + dx, y: y + dy, s }));
        }}
      >
        {full && app.uiState.showGrid && (
          <div
            className="floor"
            style={{
              transform: `translate(${x}px,${y}px) perspective(600px) rotateX(${app.uiState.alignGridToView ? 0 : 67}deg) scale(${s})`,
            }}
          />
        )}
        {prompt ? (
          media.isLoadingModel ? (
            loading
          ) : (
            <StagePrompt
              kind={prompt}
              onSwitchToThreeJs={
                prompt === 'model' && media.modelDataUrl ? () => app.setAnimationEngine('threejs') : undefined
              }
            />
          )
        ) : (
          <>
            <svg className="chrono" aria-hidden viewBox={[-w / 2 - x, -h / 2 - y, w, h].join(' ')}>
              {rec.frame ? (
                <Chrono frames={rec.frame.trail.map((v) => quad(v, size))} poses={[]} scale={s} trail={color} />
              ) : (
                (!full || ed.moments) && poses.length > 0 && <Chrono frames={frames} poses={poses} scale={s} />
              )}
            </svg>
            {model ? (
              <Suspense fallback={loading}>
                <ThreeCanvas
                  onError={media.rejectMedia}
                  url={media.modelDataUrl!}
                  pose={v}
                  w={w}
                  h={h}
                  x={x}
                  y={y}
                  s={s}
                />
              </Suspense>
            ) : (
              <div className="cam" style={{ transform: `translate(${x}px,${y}px)` }}>
                <div
                  className="lens"
                  style={{
                    width: W,
                    height: H,
                    left: -W / 2,
                    top: -H / 2,
                    transform: `scale(${s})`,
                    perspective: v.perspective,
                    perspectiveOrigin: `${v.perspectiveOriginX}% ${v.perspectiveOriginY}%`,
                  }}
                  onPointerDown={(e) => {
                    if (!(e.target as Element).closest('label,input,button')) start(e);
                  }}
                >
                  {object === 'card' ? (
                    <StageCard {...shared} style={style.card} />
                  ) : object === 'text' ? (
                    <StageText {...shared} style={style.text} />
                  ) : object === 'cube' ? (
                    <StageCube {...shared} style={style.cube} />
                  ) : (
                    <StageImage
                      {...shared}
                      mediaType={media.mediaType}
                      imageDataUrl={media.imageDataUrl!}
                      onError={media.rejectMedia}
                      reduced={ed.reduced}
                    />
                  )}
                </div>
              </div>
            )}
            {media.isLoadingModel && loading}
            <svg className="front" aria-hidden viewBox={[-w / 2 - x, -h / 2 - y, w, h].join(' ')}>
              <polygon
                className="cur"
                points={poly(q)}
                stroke={color}
                style={{ pointerEvents: model ? 'all' : 'none' }}
                onPointerDown={(e) => start(e)}
              />
            </svg>
            {full && !rec.frame ? (
              <AxisHandles ed={ed} w={w} h={h} x={x} y={y} s={s} start={start} />
            ) : (
              !rec.frame &&
              tool !== 'move' &&
              q.map(([px, py], i) => (
                <button
                  className="h"
                  key={i}
                  title={term(KIND[tool][0]) + word(' corner ') + (i + 1)}
                  style={{ left: w / 2 + x + px, top: h / 2 + y + py }}
                  onPointerDown={(e) => start(e)}
                />
              ))
            )}
          </>
        )}
        {!full && <Tools ed={ed} />}
        {live && (
          <div className="live" style={{ left: live.x, top: live.y }}>
            <KindIcon kind={tool} />
            {live.keys.map((k) => (
              <b key={k} style={{ color: ac(k) }}>
                {axisOf(k)} {fmt(Number(v[k]))}
              </b>
            ))}
          </div>
        )}
        {full && (
          <div className="info">
            {txt('View', 'Vista')} {Math.round(x)}, {Math.round(y)} {word('Pivot')} {fmt(v.transformOriginX)}%,{' '}
            {fmt(v.transformOriginY)}%, {fmt(v.transformOriginZ)}px {word('Eye')} {fmt(v.perspectiveOriginX)}%,{' '}
            {fmt(v.perspectiveOriginY)}%
          </div>
        )}
        <RecordHud rec={rec} />
      </main>
    </>
  );
}

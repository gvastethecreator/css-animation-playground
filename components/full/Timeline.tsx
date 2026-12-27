import { useWords, useText } from '@/components/Language';
import { useState, useLayoutEffect, useRef, type PointerEvent } from 'react';
import { StepBack, StepForward, ChevronLeft, ChevronRight, SkipBack, Square } from 'lucide-react';
import { TimelineGroup, TimelineRow } from './TimelineRow';
import { Scrub } from './NumberField';
import { Options } from '../easy/Film';
import { Transport, RecordButton, type TransportProps } from '../RecordHud';
import { drag } from '../../hooks/useScrub';
import { clamp } from '../../utils/poseClipboard';
import { KIND, kindOf, vars, type Kind, type Property } from '../../utils/tones';
interface Props extends TransportProps {
  height: number;
  resize: (n: number) => void;
}
export function Timeline({ ed, rec, height, resize }: Props) {
  const { word } = useWords();
  const txt = useText();
  const { tl, t, fps } = ed;
  const ruler = useRef<HTMLDivElement>(null),
    rows = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(960),
    [folded, fold] = useState<Kind[]>([]);
  const [zoom, setZoom] = useState<{ scale: number; start: number }>();
  const [rect, mark] = useState<React.CSSProperties>();
  const fit = Math.max(1, width - 64) / tl.duration,
    scale = zoom?.scale ?? fit,
    visible = (width - 64) / scale;
  const start = clamp(zoom?.start ?? 0, 0, Math.max(0, tl.duration - visible));
  const x = (time: number) => 18 + (time - start) * scale;
  const time = (client: number) => start + (client - ruler.current!.getBoundingClientRect().left - 18) / scale;
  const pan = (value: number) => setZoom({ start: clamp(value, 0, Math.max(0, tl.duration - visible)), scale });
  function magnify(factor: number, anchor = t) {
    const s = clamp(scale * factor, fit, Math.max(fit, 5));
    setZoom(s === fit ? undefined : { scale: s, start: anchor - ((anchor - start) * scale) / s });
  }
  useLayoutEffect(() => {
    const obs = new ResizeObserver(([r]) => setWidth(r.contentRect.width));
    obs.observe(ruler.current!);
    return () => obs.disconnect();
  }, []);
  useLayoutEffect(() => {
    const root = ruler.current!.closest('.tl')!;
    const wheel = (e: Event) => {
      const p = e as WheelEvent;
      if (p.ctrlKey) {
        e.preventDefault();
        magnify(Math.exp(-p.deltaY * 0.002), time(p.clientX));
      } else if (p.shiftKey || p.deltaX) {
        e.preventDefault();
        pan(start + (p.deltaX || p.deltaY) / scale);
      }
    };
    root.addEventListener('wheel', wheel, { passive: false });
    return () => root.removeEventListener('wheel', wheel);
  });
  function box(e: PointerEvent, k?: Property) {
    const a = e.clientX,
      b = e.clientY,
      keep = e.shiftKey ? ed.picked.map((x) => x.q.id) : [];
    drag(
      e,
      (_, __, ev) => {
        const left = Math.min(a, ev.clientX),
          top = Math.min(b, ev.clientY),
          right = Math.max(a, ev.clientX),
          bottom = Math.max(b, ev.clientY);
        mark({ position: 'fixed', left, top, width: right - left, height: bottom - top });
        const chosen = Array.from(rows.current!.querySelectorAll<HTMLElement>('.kf2')).filter((btn) => {
          const r = btn.getBoundingClientRect();
          return r.left <= right && r.right >= left && r.top <= bottom && r.bottom >= top;
        });
        ed.select([...keep, ...chosen.map((btn) => btn.dataset.id!)]);
      },
      (moved) => {
        mark(undefined);
        if (!moved) {
          const at = Math.round(time(a));
          const before = k ? ed.data[k]?.filter((q) => q.time <= at).at(-1) : undefined;
          ed.select(before ? [...keep, before.id] : keep);
          ed.seek(at);
        }
      },
    );
  }
  function scrub(cx: number) {
    const at = time(cx),
      near = ed.times.find((n) => Math.abs(n - at) * scale < 9);
    ed.select([]);
    ed.seek(near ?? Math.round(at));
  }
  const step =
    [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 30000, 60000].find((n) => n * scale >= 65) ??
    60000;
  const props = { ed, scale, start, box };
  const h = (n: number) => resize(clamp(n, 150, Math.max(150, innerHeight - 330)));
  const collapse = () => resize(height === 124 ? (innerHeight <= 820 ? 250 : 312) : 124);
  const buttons = [
    [word('First moment (Home)'), SkipBack, () => ed.seek(0)],
    [word('Previous key (J)'), StepBack, () => ed.jump(false)],
    [word('One frame back (←)'), ChevronLeft, () => ed.step(-1)],
    [word('One frame on (→)'), ChevronRight, () => ed.step(1)],
    [word('Next key (K)'), StepForward, () => ed.jump(true)],
    [word('Stop'), Square, () => ed.seek(0)],
  ] as const;
  const icons = buttons.map(([title, Icon, click]) => (
    <button className="ib" title={title} key={title} onClick={click}>
      <Icon size={15} />
    </button>
  ));
  const ratio = Math.min(1, visible / tl.duration);
  return (
    <section className="tl" data-folded={height === 124 || undefined} aria-label={word('Time')}>
      <button
        className="grab"
        title={word('Resize time')}
        onDoubleClick={collapse}
        onPointerDown={(e) => drag(e, (_, dy) => h(height - dy))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') collapse();
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') h(height + (e.key === 'ArrowUp' ? 20 : -20));
        }}
      />
      <div className="tb">
        <div className="tp">
          {icons.slice(0, 3)}
          <Transport ed={ed} rec={rec} />
          {icons.slice(3)}
        </div>
        <RecordButton rec={rec} />
        <Scrub
          ed={ed}
          className="big"
          title={word('Current time')}
          value={t / 1000}
          digits={3}
          step={0.001}
          change={(s) => ed.seek(s * 1000)}
        />
        <span className="fr">
          {txt('frame', 'cuadro')} <b>{Math.round((t * fps) / 1000)}</b> {txt('of', 'de')}{' '}
          {Math.round((tl.duration * fps) / 1000)}
        </span>
        <Scrub
          ed={ed}
          title={word('Length')}
          caption={word('Length')}
          value={tl.duration / 1000}
          digits={2}
          step={0.01}
          change={(s) => ed.length(s * 1000)}
        />
        <Scrub
          ed={ed}
          title="FPS"
          caption="FPS"
          className="s"
          value={fps}
          step={1}
          change={(n) => ed.app.setTimelineState({ fps: clamp(Math.round(n), 1, 120) })}
        />
        <Options ed={ed} />
        <button
          className="t"
          aria-pressed={ed.doc.timelinePlayOnClick}
          onClick={() => ed.commit({ timelinePlayOnClick: !ed.doc.timelinePlayOnClick })}
        >
          {word('Play when clicked')}
        </button>
        <div className="sp" />
        <div className="zm">
          <button title={word('Zoom out of time')} onClick={() => magnify(0.75)}>
            −
          </button>
          <button onClick={() => setZoom(undefined)}>{word('All')}</button>
          <button title={word('Zoom in on time')} onClick={() => magnify(1.33)}>
            +
          </button>
        </div>
      </div>
      <div className="ru">
        <div className="nm">
          {ed.picked.length ? (
            <>
              <span>
                {ed.picked.length} {ed.picked.length === 1 ? txt('key', 'clave') : txt('keys', 'claves')}
              </span>
              <button onClick={() => ed.copy()}>{word('Copy')}</button>
              <button onClick={ed.repeat}>{word('Repeat')}</button>
              <button onClick={() => ed.remove()}>{word('Remove')}</button>
            </>
          ) : (
            <>
              <button onClick={() => ed.copy(true)}>{word('Copy pose')}</button>
              <button onClick={() => ed.add(true)}>{word('Key all')}</button>
            </>
          )}
          {ed.clip && <button onClick={() => ed.put()}>{word('Paste')}</button>}
        </div>
        <div
          ref={ruler}
          className="tk rl"
          onPointerDown={(e) => {
            scrub(e.clientX);
            drag(e, (_, __, p) => scrub(p.clientX));
          }}
        >
          {Array.from({ length: Math.ceil(width / (scale * step)) + 1 }, (_, i) => {
            const n = (Math.floor(start / step) + i) * step;
            if (n > tl.duration || x(tl.duration) - x(n) < 18) return null;
            return (
              <span key={n} style={{ left: x(n) }}>
                {(n / 1000).toFixed(step >= 100 ? 1 : 3)}
              </span>
            );
          })}
          <button
            className="end"
            title={word('Length · Alt stretches the animation')}
            style={{ left: x(tl.duration) }}
            onPointerDown={(e) => {
              ed.begin();
              const factor = scale;
              setZoom({ start, scale });
              drag(
                e,
                (dx, _, p) => ed.length(tl.duration + dx / factor, p.altKey || e.altKey),
                () => {
                  ed.end();
                  setZoom(undefined);
                },
              );
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.stopPropagation();
                ed.length(tl.duration + (e.key === 'ArrowLeft' ? -100 : 100), e.altKey);
              }
            }}
          />
        </div>
      </div>
      <div className="rowsf" ref={rows}>
        <TimelineRow {...props} keys={[]} />
        {!ed.rows.length && (
          <p className="em">
            {word(
              'Nothing moves yet. Press the diamond beside any number, or go to Easy and record it with your hand.',
            )}
          </p>
        )}
        {(Object.keys(KIND) as Kind[]).map((kind) => {
          const keys = ed.rows.filter((k) => kindOf(k) === kind),
            collapsed = folded.includes(kind);
          return keys.length ? (
            <TimelineGroup
              key={kind}
              {...props}
              keys={keys}
              collapsed={collapsed}
              fold={() => fold(collapsed ? folded.filter((x) => x !== kind) : [...folded, kind])}
            />
          ) : null;
        })}
      </div>
      <div
        className="ov"
        onPointerDown={(e) => {
          const w = e.currentTarget.clientWidth;
          drag(e, (dx) => pan(start + (dx / w) * tl.duration));
        }}
      >
        <i style={{ left: (start / tl.duration) * 100 + '%', width: ratio * 100 + '%' }} />
      </div>
      {x(t) >= 0 && x(t) <= width && <div className="hd2" style={vars({ left: `calc(var(--nw) + ${x(t)}px)` })} />}
      {rect && <div className="mq" style={rect} />}
    </section>
  );
}

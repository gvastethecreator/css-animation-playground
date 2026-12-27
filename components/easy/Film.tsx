import { useWords } from '@/components/Language';
import { Box, Film as VideoIcon, Image as ImageIcon } from 'lucide-react';
import { STAGE_STYLES } from '../../types';
import StageCube from '../StageCube';
import { useRef, useState, useLayoutEffect } from 'react';
import type { EditorProps } from '../../hooks/useEditor';
import { drag } from '../../hooks/useScrub';
import { ac, kindOf, keyShape, vars, label } from '../../utils/tones';
import { clamp, shift } from '../../utils/poseClipboard';
import { curve, EaseMenu, nameOf } from './EaseMenu';
import { KindIcon } from '../KindIcon';
import { PropertyTag } from '../PropertyTag';
import { getTransformString } from '../../utils/styleUtils';
import { Transport, type TransportProps } from '../RecordHud';
import { calc } from '../../utils/arithmetic';
export function Options({ ed }: EditorProps) {
  const { word } = useWords();
  return (
    <>
      <button
        className="t"
        aria-pressed={ed.tl.isLooping}
        onClick={() => ed.commit({ timelineIsLooping: !ed.tl.isLooping })}
      >
        {word('Loop')}
      </button>
      <button
        className="t"
        aria-pressed={ed.tl.direction === 'alternate'}
        onClick={() => ed.commit({ timelineDirection: ed.tl.direction === 'normal' ? 'alternate' : 'normal' })}
      >
        {word('Back and forth')}
      </button>
    </>
  );
}
export function TrackButtons({ ed, k }: { ed: EditorProps['ed']; k: EditorProps['ed']['rows'][number] }) {
  const { word, term } = useWords();
  return (
    <>
      {(['solo', 'mute'] as const).map((a) => {
        const name = a === 'solo' ? 'Solo' : word('Mute');
        return (
          <button
            key={a}
            title={name + ' ' + term(label(k))}
            aria-pressed={!!ed.doc.trackControls[k]?.[a]}
            onClick={() => ed.track(k, a)}
          >
            {ed.full ? (a === 'solo' ? 'S' : 'M') : name}
          </button>
        );
      })}
    </>
  );
}
export function Film({ ed, rec }: TransportProps) {
  const { word, term } = useWords();
  const { times, t, tracks, data, tl } = ed;
  const lane = useRef<HTMLDivElement>(null),
    [w, width] = useState(900),
    [menu, setMenu] = useState<number>();
  useLayoutEffect(() => {
    const obs = new ResizeObserver(([r]) => width(r.contentRect.width));
    obs.observe(lane.current!);
    return () => obs.disconnect();
  }, []);
  const x = (n: number) => (n / tl.duration) * w;
  const seek = (cx: number) =>
    ed.seek(Math.round(((cx - lane.current!.getBoundingClientRect().left) / w) * tl.duration));
  const gap = times.slice(1).map((n, i) => x(n - times[i]));
  const size = clamp(Math.min(...gap) - 14, 54, w < 450 ? 78 : 104);
  const count = w > 700 ? 8 : w > 200 ? 4 : 2;
  return (
    <section className="film" aria-label={word('Poses in time')}>
      <div className="play">
        <Transport ed={ed} rec={rec} />
      </div>
      <div className="reel">
        <div className="opts">
          <label>
            <input
              key={tl.duration}
              className="v"
              aria-label={word('Length in seconds')}
              defaultValue={(tl.duration / 1000).toFixed(2)}
              onBlur={(e) => {
                const v = calc(e.target.value, tl.duration / 1000);
                if (v * 1000 !== tl.duration) ed.length(v * 1000);
                e.target.value = (ed.tl.duration / 1000).toFixed(2);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') e.currentTarget.value = (tl.duration / 1000).toFixed(2);
                if (['Escape', 'Enter'].includes(e.key)) e.currentTarget.blur();
              }}
            />{' '}
            {word('s long')}
          </label>
          <Options ed={ed} />
          <button className="t" onClick={() => ed.add()}>
            {word('Add pose here')}
          </button>
          <button className="t" onClick={() => ed.copy(true)}>
            {word('Copy pose')}
          </button>
          {ed.clip && <button onClick={() => ed.put()}>{word('Paste')}</button>}
          <div className="r">
            <span className="say">
              {word('Each dot is the same slice of time. Close together is slow, far apart is fast.')}
            </span>
            <button className="t" onClick={() => ed.setTracks(!tracks)}>
              {tracks ? word('Show poses') : word('Show every property')}
            </button>
          </div>
        </div>
        <div className="lane" ref={lane} data-wide={tracks ? '' : undefined}>
          <div
            className="scale"
            onPointerDown={(e) => {
              seek(e.clientX);
              drag(e, (_, __, p) => seek(p.clientX));
            }}
          />
          {Array.from({ length: count + 1 }, (_, i) => (
            <span key={i} className="mark" style={{ left: (w * i) / count }}>
              {((tl.duration * i) / count / 1000).toFixed(1)}
            </span>
          ))}
          {!times.length ? (
            <p className="em mt-8">
              {word('No poses yet. Press Record, or put the object where it starts and press Add pose here.')}
            </p>
          ) : tracks ? (
            <div className="tracks">
              {ed.rows.map((k) => (
                <div className="tr" key={k} style={vars({ '--c': ac(k) })}>
                  <div className="nm">
                    <PropertyTag k={k} />
                    <TrackButtons ed={ed} k={k} />
                  </div>
                  <div className="ln" style={{ left: x(data[k]![0].time), right: w - x(data[k]!.at(-1)!.time) }} />
                  {data[k]!.map((q) => (
                    <button
                      key={q.id}
                      className="kf"
                      data-on={t === q.time ? '' : undefined}
                      data-sh={keyShape(q.easing || tl.easing)}
                      style={{ left: x(q.time) }}
                      title={term(label(k)) + ' ' + q.time + ' ms'}
                      onClick={() => ed.seek(q.time)}
                    />
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <>
              {times.slice(0, -1).map((time, i) => {
                const group = ed.all.filter(({ k, q }) => {
                  const a = data[k]!;
                  return q.time <= time && a[a.indexOf(q) + 1]?.time >= times[i + 1];
                });
                const speeds = [...new Set(group.map((x) => x.q.easing || tl.easing))];
                const name = speeds.length > 1 ? word('Several speeds') : term(nameOf(speeds[0] || tl.easing));
                return (
                  <div key={time}>
                    <button
                      className="seg"
                      style={{ left: x(time), width: gap[i] }}
                      aria-label={name}
                      aria-expanded={menu === i}
                      onClick={() => setMenu(menu === i ? undefined : i)}
                    >
                      <em>
                        {[...new Set(group.map((a) => kindOf(a.k)))].map((kind) => (
                          <KindIcon kind={kind} key={kind} size={15} />
                        ))}
                      </em>
                      <svg width="100%" height="100%" viewBox="0 -14 100 95" preserveAspectRatio="none">
                        {speeds.map((e) => (
                          <polyline
                            key={e}
                            points={curve(e, ed.doc.engineConfig)}
                            fill="none"
                            stroke={
                              speeds.length > 1 ? ac(group.find(({ q }) => (q.easing || tl.easing) === e)!.k) : '#fff'
                            }
                            strokeWidth="2"
                            vectorEffect="non-scaling-stroke"
                          />
                        ))}
                      </svg>
                      <span style={{ opacity: speeds.length > 1 ? 1 : undefined }}>{name}</span>
                    </button>
                    {menu === i && (
                      <EaseMenu
                        config={ed.doc.engineConfig}
                        e={speeds.length > 1 ? '' : speeds[0] || tl.easing}
                        left={clamp(x(time), 0, Math.max(w - 436, 0)) + 'px'}
                        close={() => setMenu(undefined)}
                        choose={(e) => {
                          ed.easing(e, group);
                          setMenu(undefined);
                        }}
                      />
                    )}
                  </div>
                );
              })}
              {times.map((time, i) => {
                const v = ed.sample(time),
                  current = t === time;
                const group = ed.all.filter((a) => a.q.time === time);
                const object = ed.media.stageElement,
                  picture =
                    object === 'card'
                      ? import.meta.env.BASE_URL + 'samples/paper-mechanism.webp'
                      : object === 'image' && ed.media.mediaType === 'image'
                        ? ed.media.imageDataUrl
                        : null;
                const pose = { ...v, translateX: 0, translateY: 0 };
                return (
                  <button
                    className="p"
                    key={group[0].q.id}
                    aria-label={'Pose ' + (i + 1)}
                    aria-pressed={current}
                    style={{ left: x(time), width: size, zIndex: current ? 3 : 1 }}
                    onPointerDown={(e) => {
                      ed.seek(time);
                      ed.begin();
                      drag(
                        e,
                        (dx) => {
                          const moved = shift(ed.doc, group, Math.round((dx * tl.duration) / w));
                          ed.commit({ animationData: moved.data });
                          ed.seek(time + moved.offset);
                        },
                        ed.end,
                      );
                    }}
                    onClick={(e) => {
                      if (!e.detail) ed.seek(time);
                    }}
                    onKeyDown={(e) => {
                      if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
                        e.stopPropagation();
                        e.preventDefault();
                        ed.seek(time);
                        ed.nudge(
                          group.map((a) => a.q.id),
                          (e.shiftKey ? 100 : 10) * (e.key === 'ArrowRight' ? 1 : -1),
                          time,
                        );
                      }
                    }}
                  >
                    <div className="mini">
                      <div className="thumb" style={{ transform: `scale(${size / 410})`, perspective: v.perspective }}>
                        {object === 'cube' ? (
                          <StageCube
                            transforms={pose}
                            isExploded={false}
                            isAdjusting
                            isPlaying={false}
                            showStageUI={false}
                            style={STAGE_STYLES[ed.app.stageStyle].cube}
                            willChangeString="auto"
                          />
                        ) : (
                          <div
                            style={{
                              backgroundImage: !picture ? undefined : `url("${picture}")`,
                              transform: getTransformString(pose),
                              opacity: v.opacityEnabled ? v.opacity : 1,
                            }}
                          >
                            {object === 'text' ? (
                              word('ANIMATE')
                            ) : object === 'model' ? (
                              <Box size={140} />
                            ) : ed.media.mediaType === 'video' && object === 'image' ? (
                              <VideoIcon size={140} />
                            ) : !picture ? (
                              <ImageIcon size={140} />
                            ) : null}
                          </div>
                        )}
                      </div>
                    </div>
                    {(current || !(gap[i - 1] < 42 || (gap[i] < 42 && times[i + 1] === t))) && (
                      <b>{(time / 1000).toFixed(2)}</b>
                    )}
                  </button>
                );
              })}
            </>
          )}
          <div className="head" style={{ left: x(t) }} />
        </div>
      </div>
    </section>
  );
}

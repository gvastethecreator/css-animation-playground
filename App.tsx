import { useWords } from '@/components/Language';
import { useEffect, useState } from 'react';
import { useEditor } from './hooks/useEditor';
import { useRecorder } from './hooks/useRecorder';
import { useHotkeys } from './hooks/useHotkeys';
import { TopBar } from './components/TopBar';
import { Stage } from './components/Stage';
import { Film } from './components/easy/Film';
import { PoseValues } from './components/easy/PoseValues';
import { NumbersPanel } from './components/full/NumbersPanel';
import { Timeline } from './components/full/Timeline';
import { SpeedPanel } from './components/full/SpeedPanel';
import { MovesGallery } from './components/MovesGallery';
import { ShortcutHelp } from './components/ShortcutHelp';
import CodeOutputPanel, { engines } from './components/CodeOutputPanel';
import { KIND, vars } from './utils/tones';
export default function App() {
  const { word, term } = useWords();
  const ed = useEditor(),
    rec = useRecorder(ed);
  const { app, doc, tl, full, media } = ed;
  const [height, resize] = useState(innerHeight <= 820 ? 250 : 312);
  const grid = () => app.setUiState({ showGrid: !app.uiState.showGrid });
  useHotkeys(
    rec.frame
      ? {
          Escape: () => rec.stop(true),
          Enter: () => rec.stop(),
          r: () => rec.stop(),
          ...Object.fromEntries(
            ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].map((k) => [k, () => rec.arrow(k)]),
          ),
        }
      : ed.overlay
        ? { Escape: () => ed.open(null) }
        : {
            ' ': ed.play,
            r: rec.toggle,
            l: () => ed.commit({ timelineIsLooping: !tl.isLooping }),
            m: () => ed.mode(full ? 'easy' : 'full'),
            ArrowLeft: () => ed.step(-1),
            ArrowRight: () => ed.step(1),
            ',': () => ed.step(-1),
            '.': () => ed.step(1),
            Home: () => ed.seek(0),
            End: () => ed.seek(tl.duration),
            '1': () => ed.setTool('move'),
            '2': () => ed.setTool('turn'),
            '3': () => ed.setTool('scale'),
            '4': () => ed.setTool('skew'),
            'meta+c': () => {
              if (!getSelection()?.toString()) ed.copy();
              else void navigator.clipboard.writeText(getSelection()!.toString());
            },
            'meta+v': () => ed.put(),
            Delete: () => ed.remove(),
            Backspace: () => ed.remove(),
            'meta+z': () => ed.undo(),
            'meta+shift+z': () => ed.undo(true),
            'meta+y': () => ed.undo(true),
            '?': () => ed.open('keys'),
            Escape: () => {
              ed.select([]);
              ed.hide(false);
            },
            ...(full
              ? {
                  j: () => ed.jump(false),
                  k: () => ed.jump(true),
                  i: () => ed.add(true),
                  'shift+ArrowLeft': () => ed.step(-10),
                  'shift+ArrowRight': () => ed.step(10),
                  'meta+d': ed.repeat,
                  'meta+a': () => ed.select(ed.all.map((a) => a.q.id)),
                  'meta+x': () => {
                    if (ed.picked.length) {
                      ed.copy();
                      ed.remove();
                    }
                  },
                  f: () => ed.view(undefined),
                  g: grid,
                  h: () => ed.hide(!ed.bare),
                }
              : {}),
          },
  );
  useEffect(() => {
    const listener = () => resize((n) => (n === 124 ? n : Math.min(n, Math.max(150, innerHeight - 330))));
    window.addEventListener('resize', listener);
    return () => window.removeEventListener('resize', listener);
  }, []);
  useEffect(() => {
    if (!ed.overlay) return;
    const panel = document.querySelector<HTMLElement>('#app > [role=dialog]');
    const items = Array.from(document.querySelectorAll<HTMLElement>('#app > :not([role=dialog])'));
    items.forEach((item) => {
      item.inert = true;
    });
    panel?.querySelector<HTMLElement>('input,button')?.focus();
    return () => {
      items.forEach((item) => {
        item.inert = false;
      });
      document
        .querySelector<HTMLButtonElement>(ed.overlay === 'moves' ? '.movesb' : 'header button[data-help]')
        ?.focus({ preventScroll: true });
    };
  }, [ed.overlay]);
  const code = !full || ed.panel === 'code';
  async function copy(s: string) {
    try {
      await navigator.clipboard.writeText(s);
      ed.say(engines[app.animationEngine] + ' code copied');
    } catch {
      ed.say('Select the code and press Ctrl C to copy it');
    }
  }
  return (
    <div
      id="app"
      data-ui={app.mode}
      data-bare={ed.bare ? '' : undefined}
      data-mt={ed.panel}
      data-tab={code ? 'code' : 'speed'}
      data-rec={rec.frame ? (rec.frame.time ? 'on' : 'armed') : undefined}
      style={vars({ '--tlh': height + 'px', '--camera': KIND.camera[1] })}
    >
      <TopBar ed={ed} />
      <input
        type="file"
        hidden
        id="media-file"
        accept="image/*,video/webm,.glb,.gltf"
        onChange={(e) => {
          if (e.target.files?.[0]) media.handleFileChange(e.target.files[0]);
          e.target.value = '';
        }}
      />
      <Stage ed={ed} rec={rec} />
      {full ? (
        <>
          <NumbersPanel ed={ed} />
          <div className="mtabs">
            {(['nums', 'time', 'speed', 'code'] as const).map((k, i) => (
              <button key={k} onClick={() => ed.setPanel(k)} aria-pressed={ed.panel === k}>
                {[word('Numbers'), word('Time'), word('Speed'), word('Code')][i]}
              </button>
            ))}
          </div>
          <Timeline ed={ed} rec={rec} height={height} resize={resize} />
        </>
      ) : (
        <Film ed={ed} rec={rec} />
      )}
      <aside className="side">
        {full ? (
          <>
            <div className="tabs">
              <button aria-pressed={!code} onClick={() => ed.setPanel('speed')}>
                {word('Speed')}
              </button>
              <button aria-pressed={code} onClick={() => ed.setPanel('code')}>
                {word('Code')}
              </button>
            </div>
            {!code && <SpeedPanel ed={ed} />}
          </>
        ) : (
          <PoseValues ed={ed} />
        )}
        <CodeOutputPanel
          engine={app.animationEngine}
          animationData={ed.data}
          timelineState={tl}
          trackControls={doc.trackControls}
          engineConfig={doc.engineConfig}
          transforms={doc.transforms}
          time={ed.t}
          size={ed.size}
          stageElement={media.stageElement}
          visible={code}
          setEngine={app.setAnimationEngine}
          copy={copy}
        />
      </aside>
      {ed.overlay === 'moves' ? <MovesGallery ed={ed} /> : ed.overlay === 'keys' ? <ShortcutHelp ed={ed} /> : null}
      <div role="status" className={ed.notice && !ed.notice.includes('The animation is the same') ? 'toast' : 'sr'}>
        {term(ed.notice)}
      </div>
    </div>
  );
}

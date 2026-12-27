import { useWords } from '@/components/Language';
import { memo, useMemo, useEffect, useRef } from 'react';
import { generateCodeExport, type CodeExportInput } from '../utils/codeExport';
import { paintCode } from '../utils/paintCode';
import type { AnimationEngine } from '../types';
export const engines = { css: 'CSS', gsap: 'GSAP', animejs: 'Anime.js', threejs: 'Three.js' };
interface Props extends CodeExportInput {
  setEngine: (name: AnimationEngine) => void;
  time: number;
  copy: (text: string) => void;
  visible: boolean;
}
const Lines = memo(function Lines({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => (
        <span key={i}>
          {i ? '\n' : ''}
          {paintCode(line).map(({ text, color }, j) =>
            color ? (
              <i key={j} style={{ color }}>
                {text}
              </i>
            ) : (
              text
            ),
          )}
        </span>
      ))}
    </>
  );
});
export default function CodeOutputPanel({ setEngine, time, copy, visible, ...input }: Props) {
  const { word } = useWords();
  const { engine, animationData, trackControls, transforms, timelineState, engineConfig, size, stageElement } = input;
  const getCode = () =>
    generateCodeExport({
      engine,
      animationData,
      trackControls,
      transforms,
      timelineState,
      engineConfig,
      size,
      stageElement,
    });
  const code = useMemo(
    () => (visible ? getCode() : ''),
    [visible, engine, animationData, trackControls, transforms, timelineState, engineConfig, size, stageElement],
  );
  const pre = useRef<HTMLPreElement>(null);
  const blocks = useMemo(
    () => code.split(/(?=^  [\d.]+% \{)/m).map((text) => ({ text, pct: parseFloat(text) })),
    [code],
  );
  const active = blocks.reduce(
    (prev, b, i) => (b.pct <= (time / timelineState.duration) * 100 + 0.000001 ? i : prev),
    -1,
  );
  useEffect(() => {
    const root = pre.current,
      el = root?.querySelector<HTMLElement>('.on');
    if (root && el && root.clientHeight) {
      const top = el.offsetTop;
      if (top < root.scrollTop || top + el.offsetHeight > root.scrollTop + root.clientHeight)
        root.scrollTop = top - root.clientHeight * 0.38;
    }
  }, [active, visible, code]);
  return (
    <>
      {visible && (
        <section className="code">
          <div className="eng">
            {(Object.keys(engines) as AnimationEngine[]).map((k) => (
              <button key={k} aria-pressed={engine === k} onClick={() => setEngine(k)}>
                {engines[k]}
              </button>
            ))}
          </div>
          {stageElement === 'model' && engine !== 'threejs' && (
            <p className="px-4">{word('Use Three.js for 3D models. This code animates an HTML element.')}</p>
          )}
          <pre ref={pre}>
            <code>
              {blocks.map(({ text }, i) => (
                <span key={i} className={i === active ? 'on' : undefined}>
                  <Lines text={text} />
                </span>
              ))}
            </code>
          </pre>
        </section>
      )}
      <button className="copy" onClick={() => copy(visible ? code : getCode())}>
        {word('Copy code')}
      </button>
    </>
  );
}

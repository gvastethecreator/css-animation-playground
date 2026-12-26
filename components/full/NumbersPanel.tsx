import { VIEW_PRESETS } from '../../types';
import { parseRgba } from '../../utils/mathUtils';
import type { EditorProps } from '../../hooks/useEditor';
import { KIND, kindOf, tools, vars, properties, label, enabledKey, unsupported } from '../../utils/tones';
import { KindIcon } from '../KindIcon';
import { objects } from '../TopBar';
import { NumberField, Scrub } from './NumberField';
import { KeyDiamond, type FieldProps } from './KeyDiamond';
import { NinePoints } from './NinePoints';
function Color({ ed, k }: FieldProps) {
  const [r, g, b, a] = parseRgba(String(ed.v[k]));
  const hex = '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');
  return (
    <div className="color">
      <div className="n c">
        <KeyDiamond ed={ed} k={k} />
        <label>Color</label>
        <input
          type="color"
          disabled={ed.three && unsupported(k)}
          aria-label={label(k)}
          value={hex}
          onFocus={ed.begin}
          onBlur={ed.end}
          onChange={(e) => {
            const n = parseInt(e.target.value.slice(1), 16);
            ed.edit({ [k]: `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})` });
          }}
        />
      </div>
      <Scrub
        ed={ed}
        disabled={ed.three && unsupported(k)}
        title={label(k) + ' opacity'}
        value={a * 100}
        step={1}
        caption="%"
        change={(n) => ed.edit({ [k]: `rgba(${r},${g},${b},${Math.max(0, Math.min(100, n)) / 100})` })}
      />
    </div>
  );
}
function Switch({ ed, k }: FieldProps) {
  const flag = enabledKey(k) ?? k;
  return (
    <button
      className="sw"
      disabled={ed.three && unsupported(k)}
      aria-pressed={!!ed.v[flag]}
      onClick={() => ed.edit({ [flag]: !ed.v[flag] })}
    >
      {k === 'dropShadowX' ? 'Shadow' : label(k)}
    </button>
  );
}
export function NumbersPanel({ ed }: EditorProps) {
  const { app, media, three } = ed,
    object = media.stageElement;
  const fields = (kind: 'move' | 'turn' | 'scale' | 'skew' | 'pivot' | 'camera') =>
    properties
      .filter((k) => kindOf(k) === kind)
      .map((k) => <NumberField key={k} ed={ed} k={k} caption={kind === 'camera' ? label(k) : undefined} />);
  return (
    <aside className="ins" aria-label="Numbers">
      <div className="g" style={vars({ '--c': KIND.object[1] })}>
        <h3>
          <span className="gt">
            <KindIcon kind="object" />
            {objects[object]}
          </span>
        </h3>
        {object === 'card' ? (
          <button
            className="sw"
            aria-pressed={app.uiState.isExploded}
            onClick={() => app.setUiState({ isExploded: !app.uiState.isExploded })}
          >
            Pull its layers apart
          </button>
        ) : object === 'cube' ? (
          <div className="ln2">
            {(['cubeShowNumbers', 'cubeWireframe'] as const).map((k) => (
              <div className="ln2" key={k}>
                <KeyDiamond ed={ed} k={k} />
                <Switch ed={ed} k={k} />
              </div>
            ))}
          </div>
        ) : object === 'text' ? (
          <>
            <div className="v">
              <NumberField ed={ed} k="fontSize" />
              <NumberField ed={ed} k="letterSpacing" caption="Gap" />
              <NumberField ed={ed} k="fontWeight" caption="Wt" />
            </div>
            <Color ed={ed} k="textColor" />
          </>
        ) : (
          <>
            {object === 'image' ? (
              <NumberField ed={ed} k="imageWidth" />
            ) : (
              <div className="ln2">
                <KeyDiamond ed={ed} k="modelWireframe" />
                <Switch ed={ed} k="modelWireframe" />
              </div>
            )}
            <button className="tx" onClick={() => document.getElementById('media-file')?.click()}>
              {media.hasMedia ? 'Change' : 'Choose a file'}
            </button>
            {media.hasMedia && (
              <button className="tx" onClick={media.handleFileRemove}>
                Remove it
              </button>
            )}
            {object === 'model' && (
              <button className="tx" disabled={media.isLoadingModel} onClick={media.handleLoadRandomModel}>
                Random model
              </button>
            )}
          </>
        )}
      </div>
      {tools.map((kind) => (
        <div
          key={kind}
          className="g"
          data-now={ed.tool === kind ? '' : undefined}
          style={vars({ '--c': KIND[kind][1] })}
        >
          <h3>
            <button className="gt" onClick={() => ed.setTool(kind)}>
              <KindIcon kind={kind} />
              {KIND[kind][0]}
            </button>
            {kind === 'scale' && (
              <button className="lk" aria-pressed={ed.linked} onClick={() => ed.link(!ed.linked)}>
                {ed.linked ? 'Together' : 'Apart'}
              </button>
            )}
          </h3>
          <div className="v">{fields(kind)}</div>
        </div>
      ))}
      {(['pivot', 'camera'] as const).map((kind) => (
        <div key={kind} className="g" style={vars({ '--c': KIND[kind][1] })}>
          <h3>
            <span className="gt">
              <KindIcon kind={kind} />
              {KIND[kind][0]}
            </span>
            <button className="lk" onClick={() => ed.focus(kind === 'pivot' ? 'pivot' : 'eye')}>
              {kind === 'pivot' ? 'Center on it' : 'Center on its eye'}
            </button>
          </h3>
          <div className="pv">
            <NinePoints ed={ed} eye={kind === 'camera'} />
            <div className="v3">{fields(kind)}</div>
          </div>
          {kind === 'camera' && (
            <div className="vw">
              {Object.keys(VIEW_PRESETS).map((n, i) => (
                <button key={n} onClick={() => ed.preset(n)}>
                  {['Front', 'Iso', 'Top', 'Side'][i]}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      {(['opacity', 'filters', 'shape'] as const).map((kind) => (
        <div
          key={kind}
          className="g"
          style={vars({ '--c': KIND[kind][1] })}
          data-off={three && kind !== 'opacity' ? '' : undefined}
          title={three && kind !== 'opacity' ? 'Three.js has no equivalent' : undefined}
        >
          <h3>
            <span className="gt">
              <KindIcon kind={kind} />
              {KIND[kind][0]}
            </span>
          </h3>
          {properties
            .filter((k) => kindOf(k) === kind && !k.startsWith('dropShadow'))
            .map((k) => (
              <div className="lr" key={k}>
                <Switch ed={ed} k={k} />
                <NumberField ed={ed} k={k} caption="" />
              </div>
            ))}
          {kind === 'shape' && (
            <>
              <Switch ed={ed} k="dropShadowX" />
              <Color ed={ed} k="dropShadowColor" />
              <div className="v mt-2">
                {(['dropShadowX', 'dropShadowY', 'dropShadowBlur'] as const).map((k) => (
                  <NumberField key={k} ed={ed} k={k} caption={k === 'dropShadowBlur' ? 'Blur' : undefined} />
                ))}
              </div>
            </>
          )}
        </div>
      ))}
    </aside>
  );
}

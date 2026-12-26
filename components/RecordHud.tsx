import { Play, Pause } from 'lucide-react';
import type { EditorProps } from '../hooks/useEditor';
import type { Recorder } from '../hooks/useRecorder';
export interface TransportProps extends EditorProps {
  rec: Recorder;
}
export function RecordHud({ rec }: { rec: Recorder }) {
  return rec.frame ? (
    <div className="rec">
      <b>{(rec.frame.time / 1000).toFixed(2)}</b>
      <span>
        {matchMedia('(pointer: coarse)').matches
          ? 'Drag the object. Lift your finger to stop'
          : 'Grab the object and move it. Let go to stop'}
      </span>
      <p className="sr" role="status">
        Recording is ready. Hold the arrow keys to move the object, Enter to stop, Escape to cancel
      </p>
    </div>
  ) : null;
}
export function RecordButton({ rec }: { rec: Recorder }) {
  return (
    <button className="recb" aria-pressed={!!rec.frame} title="Record (R)" onClick={rec.toggle}>
      <i />
      {rec.frame ? 'Stop' : 'Record'}
    </button>
  );
}
export function Transport({ ed, rec }: TransportProps) {
  const Icon = ed.playing ? Pause : Play;
  return (
    <>
      <button
        className={ed.full ? 'pl' : 'big'}
        aria-label={ed.playing ? 'Pause' : 'Play'}
        disabled={!!rec.frame}
        onClick={ed.play}
      >
        <Icon size={ed.full ? 16 : 24} fill="currentColor" />
      </button>
      {!ed.full && (
        <>
          <time>{(ed.t / 1000).toFixed(2)} s</time>
          <RecordButton rec={rec} />
        </>
      )}
    </>
  );
}

import type { AnimationData, AnimationEngine, EngineConfig, TimelineDocumentState, TransformState } from '../types';
import { getActiveAnimationProperties, type TrackControls } from './trackControls';
import { defaultEngineConfig } from './historyState';
import { cssExport } from './cssExport';
import { scriptExport } from './scriptExport';
export interface CodeExportInput {
  stageElement?: import('../types').StageElement;
  engine: AnimationEngine;
  transforms: TransformState;
  animationData: AnimationData;
  timelineState: TimelineDocumentState;
  trackControls?: TrackControls;
  activeAnimatedProperties?: readonly (keyof TransformState)[];
  engineConfig?: EngineConfig;
  size?: readonly [number, number];
}
export interface ExportScene extends CodeExportInput {
  engineConfig: EngineConfig;
}
export function generateCodeExport(input: CodeExportInput) {
  const animationData: AnimationData = {};
  for (const k of input.activeAnimatedProperties ??
    getActiveAnimationProperties(input.animationData, input.trackControls ?? {})) {
    const a = input.animationData[k];
    if (a?.length) animationData[k] = [...a].sort((a, b) => a.time - b.time);
  }
  const scene = { ...input, animationData, engineConfig: input.engineConfig ?? defaultEngineConfig };
  return input.engine === 'css' ? cssExport(scene) : scriptExport(scene);
}

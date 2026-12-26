import { useState } from 'react';
import { clamp } from '../utils/poseClipboard';
export interface Camera {
  x: number;
  y: number;
  s: number;
}
export function zoomAt({ x, y, s }: Camera, requested: number, px = 0, py = 0) {
  const next = clamp(requested, 0.05, 4);
  return { x: px - ((px - x) * next) / s, y: py - ((py - y) * next) / s, s: next };
}
export function useStageViewport() {
  const [camera, view] = useState<Camera>();
  const [center, focus] = useState<'pivot' | 'eye'>();
  return { camera, view, center, focus };
}

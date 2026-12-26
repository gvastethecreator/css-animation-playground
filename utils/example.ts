import { createDefaultHistoryState } from './historyState';
import { key } from './poseClipboard';
const row = (a: number, b: number, c: number) => [
  key(0, a, 'easeInOutCubic'),
  key(900, b, 'easeOutBack'),
  key(1600, c),
];
export function example() {
  const d = createDefaultHistoryState();
  return {
    ...d,
    transforms: { ...d.transforms, opacityEnabled: true, dropShadowEnabled: false, borderRadius: 6 },
    timelineDuration: 1600,
    timelineIsLooping: false,
    timelineEasing: 'easeInOut',
    animationData: {
      translateX: row(-520, 70, 0),
      translateY: row(70, -34, 0),
      rotateY: row(-78, 24, -20),
      rotateZ: row(-14, 5, 0),
      opacity: row(0.15, 1, 1),
    },
  };
}

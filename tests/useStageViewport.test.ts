import { it, expect } from 'vite-plus/test';
import { renderHook, act } from '@testing-library/react';
import { useStageViewport, zoomAt } from '../hooks/useStageViewport';
it('holds the stage coordinate under the pointer and clamps zoom', () => {
  const camera = { x: 20, y: -40, s: 1 };
  const next = zoomAt(camera, 2, 50, 80);
  expect(next).toEqual({ x: -10, y: -160, s: 2 });
  expect(zoomAt(camera, 9).s).toBe(4);
  expect(zoomAt(camera, 0).s).toBe(0.05);
});
it('preserves pan until Fit and supports both focus targets', () => {
  const { result } = renderHook(useStageViewport);
  act(() => result.current.view({ x: 25, y: -15, s: 1 }));
  expect(result.current.camera?.x).toBe(25);
  act(() => result.current.focus('pivot'));
  expect(result.current.center).toBe('pivot');
  act(() => result.current.focus('eye'));
  expect(result.current.center).toBe('eye');
  act(() => result.current.view(undefined));
  expect(result.current.camera).toBeUndefined();
});

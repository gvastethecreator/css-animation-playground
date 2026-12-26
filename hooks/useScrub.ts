import type { PointerEvent as ReactPointerEvent } from 'react';
// A captured gesture commits once, even when the pointer ends outside its control.
export function drag(
  e: ReactPointerEvent,
  move: (dx: number, dy: number, p: PointerEvent) => void,
  end?: (moved: boolean, p: PointerEvent) => void,
) {
  if (e.button !== 0) return;
  e.stopPropagation();
  const target = e.currentTarget,
    id = e.pointerId,
    x = e.clientX,
    y = e.clientY;
  const source = e.target instanceof HTMLLabelElement ? e.target : target;
  source.setPointerCapture(id);
  let moved = false;
  const controller = new AbortController();
  function update(p: PointerEvent) {
    if (p.pointerId !== id) return;
    const dx = p.clientX - x,
      dy = p.clientY - y;
    if (!moved && Math.hypot(dx, dy) < 3) return;
    moved = true;
    move(dx, dy, p);
  }
  function finish(p: PointerEvent) {
    if (p.pointerId !== id) return;
    controller.abort();
    end?.(moved, p);
  }
  window.addEventListener('pointermove', update, { signal: controller.signal });
  window.addEventListener('pointerup', finish, { signal: controller.signal });
  window.addEventListener('pointercancel', finish, { signal: controller.signal });
}

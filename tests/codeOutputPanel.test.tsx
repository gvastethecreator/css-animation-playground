import { it, expect, vi } from 'vite-plus/test';
import { render, fireEvent, screen } from '@testing-library/react';
import CodeOutputPanel from '../components/CodeOutputPanel';
import { example } from '../utils/example';
import { getTimelineDocumentState } from '../utils/timelineState';
import { generateCodeExport } from '../utils/codeExport';
const doc = example();
const props = {
  ...doc,
  timelineState: getTimelineDocumentState(doc),
  setEngine: vi.fn(),
  copy: vi.fn(),
  time: 900,
  visible: true,
};
it.each(['css', 'gsap', 'animejs', 'threejs'] as const)('displays and copies the same %s text', (engine) => {
  const input = { ...props, engine };
  const { container } = render(<CodeOutputPanel {...input} />);
  const code = generateCodeExport(input);
  expect(container.querySelector('code')!.textContent).toBe(code);
  expect(screen.getByRole('button', { pressed: true })).toBeInTheDocument();
  fireEvent.click(screen.getByText('Copy code'));
  expect(input.copy).toHaveBeenLastCalledWith(code);
  if (engine === 'css') {
    expect(code).toContain('animation: playground 1.6s ease-in-out');
    expect(code).toContain('animation-timing-function: cubic-bezier(');
    expect(code).toContain('0% {');
    expect(code).toContain('100% {');
  } else {
    expect(code).toContain('const pose');
    expect(code).toContain(engine === 'animejs' ? 'targets: pose' : 'tl.to(pose');
    if (engine === 'threejs') expect(code).toContain('shape.matrix.set');
  }
});
it('supports static styles, muted tracks, model warnings, engine switching and alternate playback', () => {
  const input = { ...props, engine: 'css' as const, animationData: {}, stageElement: 'model' as const };
  const { container } = render(<CodeOutputPanel {...input} />);
  expect(container.textContent).toContain('3D models');
  expect(container.textContent).toContain('.parent');
  expect(container.textContent).not.toContain('@keyframes');
  fireEvent.click(screen.getByText('GSAP'));
  expect(input.setEngine).toHaveBeenCalledWith('gsap');
  const js = generateCodeExport({
    ...props,
    engine: 'gsap',
    trackControls: { translateX: { solo: false, mute: true } },
    timelineState: { ...props.timelineState, direction: 'alternate', isLooping: true },
  });
  expect(js).toContain('yoyo: true');
  expect(js).toContain('repeat: -1');
  expect(js).not.toContain('translateX: -520');
});

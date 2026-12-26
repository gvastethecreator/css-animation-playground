import { it, expect, vi, beforeEach, describe } from 'vite-plus/test';
import { render, screen, fireEvent, renderHook, act } from '@testing-library/react';
import { defaultTransformState } from '../types';
import StageModel from '../components/StageModel';
import { useEditor } from '../hooks/useEditor';
import { useAppStore } from '../store/useAppStore';
import { NumbersPanel } from '../components/full/NumbersPanel';
import { ShortcutHelp } from '../components/ShortcutHelp';
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  useAppStore.setState(useAppStore.getInitialState());
});
it('switches modes without altering the document, clipboard or undo stack', () => {
  const { result } = renderHook(useEditor);
  act(() => result.current.number('translateX', 82));
  act(() => result.current.copy(true));
  const saved = localStorage.getItem('css3d-playground-state');
  for (let i = 0; i < 20; i++) {
    act(() => result.current.mode('full'));
    act(() => result.current.mode('easy'));
    expect(localStorage.getItem('css3d-playground-state')).toBe(saved);
  }
  act(() => result.current.undo());
  expect(result.current.v.translateX).toBe(70);
  expect(result.current.history.canUndo).toBe(false);
  act(() => result.current.mode('full'));
  act(() => result.current.put());
  expect(result.current.v.translateX).toBe(82);
});
it('edits all nine pivot positions and clamps numeric expressions', () => {
  const { result } = renderHook(useEditor);
  act(() => result.current.mode('full'));
  const panel = render(<NumbersPanel ed={result.current} />);
  expect(screen.getAllByTitle(/^Pivot \d/)).toHaveLength(9);
  fireEvent.click(screen.getByTitle('Pivot 0%, 0%'));
  expect(result.current.v.transformOriginX).toBe(0);
  panel.rerender(<NumbersPanel ed={result.current} />);
  const input = screen.getByLabelText('Move X');
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: '900' } });
  fireEvent.keyDown(input, { key: 'Enter' });
  fireEvent.blur(input);
  expect(result.current.v.translateX).toBe(600);
  expect(screen.getAllByLabelText(/opacity/i).length).toBeGreaterThan(0);
});
it('can close the keyboard reference', () => {
  const { result } = renderHook(useEditor);
  act(() => result.current.open('keys'));
  render(<ShortcutHelp ed={result.current} />);
  fireEvent.click(screen.getByTitle('Close'));
  expect(result.current.overlay).toBeNull();
});
describe('StageModel placeholder', () => {
  const modelProps = {
    transforms: { ...defaultTransformState },
    isAdjusting: false,
    isPlaying: false,
    onFileChange: vi.fn(),
    showStageUI: false,
    willChangeString: 'auto',
    isExploded: false,
  };

  it('calls onSwitchToThreeJs from the loaded-model placeholder', () => {
    const onSwitchToThreeJs = vi.fn();
    render(
      <StageModel
        {...modelProps}
        modelDataUrl="data:model/gltf-binary;base64,abc"
        onSwitchToThreeJs={onSwitchToThreeJs}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Three.js' }));
    expect(onSwitchToThreeJs).toHaveBeenCalledOnce();
  });
});

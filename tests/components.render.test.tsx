import { it, expect, vi, beforeEach } from 'vite-plus/test';
import { render, screen, fireEvent, renderHook, act } from '@testing-library/react';
import { Language } from '../components/Language';
import { StagePrompt } from '../components/StagePrompt';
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
  render(<Language />);
  fireEvent.click(screen.getByLabelText('Español'));
  expect(document.documentElement.lang).toBe('es');
  expect(localStorage.getItem('css3d-playground-state')).toBe(saved);
  fireEvent.click(screen.getByLabelText('English'));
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
it('returns to Three.js from the loaded model prompt', () => {
  const onSwitchToThreeJs = vi.fn();
  render(<StagePrompt kind="model" onSwitchToThreeJs={onSwitchToThreeJs} />);
  fireEvent.click(screen.getByRole('button', { name: 'Switch to Three.js' }));
  expect(onSwitchToThreeJs).toHaveBeenCalledOnce();
});

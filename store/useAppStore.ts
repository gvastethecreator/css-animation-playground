import { create } from 'zustand';
import { StageStyleName, AnimationEngine, GizmoMode, StageViewportState, TimelineRuntimeState } from '../types';

interface UIState {
  sidebarWidth: number;
  timelineHeight: number;
  codePanelHeight: number;
  showGrid: boolean;
  showStageUI: boolean;
  alignGridToView: boolean;
  isExploded: boolean;
  showHelp: boolean;
}

type Mode = 'easy' | 'full';
const modeKey = 'css3d-playground-mode';
function readMode(): Mode {
  try {
    return localStorage.getItem(modeKey) === 'full' ? 'full' : 'easy';
  } catch {
    return 'easy';
  }
}
interface AppStore {
  mode: Mode;
  setMode: (mode: Mode) => void;

  uiState: UIState;
  setUiState: (updates: Partial<UIState> | ((prev: UIState) => Partial<UIState>)) => void;

  scene: StageViewportState;
  setScene: (
    updates: Partial<StageViewportState> | ((prev: StageViewportState) => Partial<StageViewportState>),
  ) => void;

  timelineState: TimelineRuntimeState;
  setTimelineState: (
    updates: Partial<TimelineRuntimeState> | ((prev: TimelineRuntimeState) => Partial<TimelineRuntimeState>),
  ) => void;

  stageStyle: StageStyleName;
  setStageStyle: (style: StageStyleName) => void;

  animationEngine: AnimationEngine;
  setAnimationEngine: (engine: AnimationEngine) => void;

  gizmoMode: GizmoMode;
  setGizmoMode: (mode: GizmoMode) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  mode: readMode(),
  setMode: (mode) => {
    set({ mode });
    try {
      localStorage.setItem(modeKey, mode);
    } catch {
      /* Session only. */
    }
  },
  uiState: {
    sidebarWidth: 320,
    timelineHeight: 280,
    codePanelHeight: 37,
    showGrid: true,
    showStageUI: true,
    alignGridToView: false,
    isExploded: false,
    showHelp: false,
  },
  setUiState: (updates) =>
    set((state) => ({
      uiState: {
        ...state.uiState,
        ...(typeof updates === 'function' ? updates(state.uiState) : updates),
      },
    })),

  scene: { translateX: 0, translateY: 0, translateZ: 0 },
  setScene: (updates) =>
    set((state) => ({
      scene: {
        ...state.scene,
        ...(typeof updates === 'function' ? updates(state.scene) : updates),
      },
    })),

  timelineState: {
    currentTime: 0,
    duration: 2000,
    isPlaying: false,
    isLooping: true,
    direction: 'normal',
    easing: 'linear',
    fps: 60,
  },
  setTimelineState: (updates) =>
    set((state) => ({
      timelineState: {
        ...state.timelineState,
        ...(typeof updates === 'function' ? updates(state.timelineState) : updates),
      },
    })),

  stageStyle: 'Default',
  setStageStyle: (stageStyle) => set({ stageStyle }),

  animationEngine: 'css',
  setAnimationEngine: (animationEngine) => set({ animationEngine }),

  gizmoMode: 'translate',
  setGizmoMode: (gizmoMode) => set({ gizmoMode }),
}));

import { create } from 'zustand'

interface PlaybackStore {
  isPlaying: boolean;
  currentStepIndex: number;
  playbackSpeed: number;
  stepProgress: number;
  totalSteps: number;
  play: () => void;
  pause: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
  setSpeed: (speed: number) => void;
  setStepProgress: (progress: number) => void;
  setTotalSteps: (total: number) => void;
  reset: () => void;
}

export const usePlaybackStore = create<PlaybackStore>((set, get) => ({
  isPlaying: false,
  currentStepIndex: 0,
  playbackSpeed: 1,
  stepProgress: 0,
  totalSteps: 0,

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),

  nextStep: () => {
    const { currentStepIndex, totalSteps } = get();
    if (currentStepIndex < totalSteps - 1) {
      set({ currentStepIndex: currentStepIndex + 1, stepProgress: 0 });
    }
  },

  prevStep: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1, stepProgress: 0 });
    }
  },

  goToStep: (index) => set({ currentStepIndex: index, stepProgress: 0 }),
  setSpeed: (speed) => set({ playbackSpeed: speed }),
  setStepProgress: (progress) => set({ stepProgress: progress }),
  setTotalSteps: (total) => set({ totalSteps: total }),
  reset: () => set({ isPlaying: false, currentStepIndex: 0, stepProgress: 0 }),
}));

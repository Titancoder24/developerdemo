import { create } from 'zustand'
import type { TerminalEvent, CaptureType } from '@/types'

interface RecordingStore {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  events: TerminalEvent[];
  markers: number[];
  captureType: CaptureType | null;
  startTime: number | null;
  startRecording: (type: CaptureType) => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => void;
  addMarker: () => void;
  addEvent: (event: TerminalEvent) => void;
  updateDuration: () => void;
  reset: () => void;
}

export const useRecordingStore = create<RecordingStore>((set, get) => ({
  isRecording: false,
  isPaused: false,
  duration: 0,
  events: [],
  markers: [],
  captureType: null,
  startTime: null,

  startRecording: (type) => set({
    isRecording: true,
    isPaused: false,
    duration: 0,
    events: [],
    markers: [],
    captureType: type,
    startTime: Date.now(),
  }),

  pauseRecording: () => set({ isPaused: true }),
  resumeRecording: () => set({ isPaused: false }),

  stopRecording: () => set({
    isRecording: false,
    isPaused: false,
    startTime: null,
  }),

  addMarker: () => {
    const { duration, markers } = get();
    set({ markers: [...markers, duration] });
  },

  addEvent: (event) => {
    set(state => ({ events: [...state.events, event] }));
  },

  updateDuration: () => {
    const { startTime, isPaused } = get();
    if (startTime && !isPaused) {
      set({ duration: Date.now() - startTime });
    }
  },

  reset: () => set({
    isRecording: false,
    isPaused: false,
    duration: 0,
    events: [],
    markers: [],
    captureType: null,
    startTime: null,
  }),
}));

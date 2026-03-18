import { create } from 'zustand'
import type { Demo, Step } from '@/types'

interface EditorStore {
  activeDemo: Demo | null;
  activeStepIndex: number;
  isDirty: boolean;
  loadDemo: (demo: Demo) => void;
  saveDemo: () => Promise<void>;
  setActiveStep: (index: number) => void;
  updateStep: (index: number, updates: Partial<Step>) => void;
  addStep: (step: Step, atIndex?: number) => void;
  removeStep: (index: number) => void;
  reorderSteps: (fromIndex: number, toIndex: number) => void;
  updateDemoSettings: (settings: Partial<Demo['settings']>) => void;
  updateDemoMeta: (updates: Partial<Demo>) => void;
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  activeDemo: null,
  activeStepIndex: 0,
  isDirty: false,

  loadDemo: (demo) => set({ activeDemo: demo, activeStepIndex: 0, isDirty: false }),

  saveDemo: async () => {
    // In real app, save via StorageAdapter
    set({ isDirty: false });
  },

  setActiveStep: (index) => set({ activeStepIndex: index }),

  updateStep: (index, updates) => {
    const { activeDemo } = get();
    if (!activeDemo) return;
    const steps = [...activeDemo.steps];
    steps[index] = { ...steps[index], ...updates };
    set({ activeDemo: { ...activeDemo, steps }, isDirty: true });
  },

  addStep: (step, atIndex) => {
    const { activeDemo } = get();
    if (!activeDemo) return;
    const steps = [...activeDemo.steps];
    if (atIndex !== undefined) {
      steps.splice(atIndex, 0, step);
    } else {
      steps.push(step);
    }
    // Re-index steps
    const reindexed = steps.map((s, i) => ({ ...s, index: i }));
    set({ activeDemo: { ...activeDemo, steps: reindexed }, isDirty: true });
  },

  removeStep: (index) => {
    const { activeDemo, activeStepIndex } = get();
    if (!activeDemo) return;
    const steps = activeDemo.steps.filter((_, i) => i !== index).map((s, i) => ({ ...s, index: i }));
    const newIndex = activeStepIndex >= steps.length ? Math.max(0, steps.length - 1) : activeStepIndex;
    set({ activeDemo: { ...activeDemo, steps }, activeStepIndex: newIndex, isDirty: true });
  },

  reorderSteps: (fromIndex, toIndex) => {
    const { activeDemo } = get();
    if (!activeDemo) return;
    const steps = [...activeDemo.steps];
    const [moved] = steps.splice(fromIndex, 1);
    steps.splice(toIndex, 0, moved);
    const reindexed = steps.map((s, i) => ({ ...s, index: i }));
    set({ activeDemo: { ...activeDemo, steps: reindexed }, isDirty: true });
  },

  updateDemoSettings: (settings) => {
    const { activeDemo } = get();
    if (!activeDemo) return;
    set({ activeDemo: { ...activeDemo, settings: { ...activeDemo.settings, ...settings } }, isDirty: true });
  },

  updateDemoMeta: (updates) => {
    const { activeDemo } = get();
    if (!activeDemo) return;
    set({ activeDemo: { ...activeDemo, ...updates }, isDirty: true });
  },
}));

import { create } from 'zustand'
import type { Theme } from '@/types'

interface UIStore {
  sidebarCollapsed: boolean;
  theme: Theme;
  editorFontSize: number;
  terminalFontSize: number;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: Theme) => void;
  setEditorFontSize: (size: number) => void;
  setTerminalFontSize: (size: number) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarCollapsed: false,
  theme: 'dark',
  editorFontSize: 14,
  terminalFontSize: 14,

  toggleSidebar: () => set(state => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  setTheme: (theme) => {
    set({ theme });
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  },
  setEditorFontSize: (size) => set({ editorFontSize: size }),
  setTerminalFontSize: (size) => set({ terminalFontSize: size }),
}));

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  demos: string[];
}

export interface Demo {
  id: string;
  projectId: string;
  name: string;
  description: string;
  captureType: 'terminal' | 'code' | 'web' | 'mixed';
  steps: Step[];
  settings: DemoSettings;
  createdAt: string;
  updatedAt: string;
}

export interface Step {
  id: string;
  index: number;
  title: string;
  type: 'terminal' | 'code' | 'web' | 'text';
  annotation: string;
  content: TerminalStepContent | CodeStepContent | WebStepContent | TextStepContent;
  timing: StepTiming;
  appearance: StepAppearance;
  interactive: boolean;
  validation?: ValidationRule;
}

export interface TerminalStepContent {
  events: TerminalEvent[];
  command: string;
  expectedOutput?: string;
  shellType: string;
}

export interface TerminalEvent {
  timestamp: number;
  type: 'output' | 'input' | 'resize';
  data: string;
}

export interface CodeStepContent {
  files: CodeFile[];
  diff?: CodeDiff;
  highlightLines?: { file: string; start: number; end: number }[];
  language: string;
}

export interface CodeFile {
  path: string;
  content: string;
  language: string;
}

export interface CodeDiff {
  hunks: DiffHunk[];
}

export interface DiffHunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  content: string;
}

export interface WebStepContent {
  screenshotPath: string;
  screenshotDataUri?: string;
  hotspots: Hotspot[];
  url: string;
  viewport: { width: number; height: number };
}

export interface Hotspot {
  x: number;
  y: number;
  width: number;
  height: number;
  action: 'click' | 'type' | 'scroll';
  value?: string;
}

export interface TextStepContent {
  markdown: string;
}

export interface StepTiming {
  delayBefore: number;
  duration: number;
  typingSpeed: number;
  autoAdvance: boolean;
}

export interface StepAppearance {
  calloutPosition: 'top' | 'bottom' | 'left' | 'right';
  calloutStyle: 'tooltip' | 'banner' | 'card';
  backgroundDim: boolean;
  focusRegion?: { x: number; y: number; width: number; height: number };
}

export interface DemoSettings {
  brandColor: string;
  logo?: string;
  showStepCounter: boolean;
  showProgressBar: boolean;
  allowKeyboardNavigation: boolean;
  playbackSpeed: number;
}

export interface ValidationRule {
  type: 'output-contains' | 'output-exact' | 'code-matches';
  value: string;
}

export interface AppConfig {
  defaultProjectDir: string;
  defaultShell: string;
  defaultRecordingFormat: 'terminal' | 'code' | 'web';
  autoSaveInterval: number;
  theme: 'dark' | 'light' | 'system';
  editorFontSize: number;
  terminalFontSize: number;
  editorFontFamily: string;
  terminalFontFamily: string;
  defaultExportFormat: 'html' | 'bundle' | 'widget';
  defaultBrandColor: string;
  defaultLogo?: string;
  keyboardShortcuts: Record<string, string>;
}

export type CaptureType = 'terminal' | 'code' | 'web';
export type ExportFormat = 'html' | 'bundle' | 'widget';
export type Theme = 'dark' | 'light' | 'system';

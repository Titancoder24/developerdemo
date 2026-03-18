import { create } from 'zustand'
import type { Project, Demo } from '@/types'
import { generateId } from '@/lib/utils'

interface ProjectStore {
  projects: Project[];
  activeProjectId: string | null;
  demos: Record<string, Demo[]>;
  loading: boolean;
  loadProjects: () => Promise<void>;
  createProject: (name: string, description?: string) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;
  updateProject: (id: string, updates: Partial<Project>) => void;
  setActiveProject: (id: string) => void;
  addDemo: (projectId: string, demo: Demo) => void;
  getDemosForProject: (projectId: string) => Demo[];
  getAllDemos: () => Demo[];
  deleteDemo: (projectId: string, demoId: string) => void;
}

// Create with sample data for development
const sampleProjects: Project[] = [
  {
    id: 'proj-1',
    name: 'Getting Started with Docker',
    description: 'Interactive Docker tutorial demos',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    demos: ['demo-1', 'demo-2'],
  },
  {
    id: 'proj-2',
    name: 'API Integration Guide',
    description: 'REST API walkthrough demos',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    demos: ['demo-3'],
  },
  {
    id: 'proj-3',
    name: 'CI/CD Pipeline Setup',
    description: 'GitHub Actions configuration demos',
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    demos: ['demo-4', 'demo-5', 'demo-6'],
  },
];

const sampleDemos: Record<string, Demo[]> = {
  'proj-1': [
    {
      id: 'demo-1',
      projectId: 'proj-1',
      name: 'Docker Basics',
      description: 'Introduction to Docker containers',
      captureType: 'terminal',
      steps: [
        {
          id: 'step-1', index: 0, title: 'Pull an image', type: 'terminal',
          annotation: 'First, pull the nginx image from Docker Hub.',
          content: { events: [{ timestamp: 0, type: 'input', data: 'docker pull nginx\n' }, { timestamp: 500, type: 'output', data: 'Using default tag: latest\nlatest: Pulling from library/nginx\nDigest: sha256:abc123\nStatus: Downloaded newer image\n' }], command: 'docker pull nginx', shellType: 'bash' },
          timing: { delayBefore: 0, duration: 3000, typingSpeed: 50, autoAdvance: false },
          appearance: { calloutPosition: 'bottom', calloutStyle: 'card', backgroundDim: false },
          interactive: false,
        },
        {
          id: 'step-2', index: 1, title: 'Run a container', type: 'terminal',
          annotation: 'Now run the container on port 8080.',
          content: { events: [{ timestamp: 0, type: 'input', data: 'docker run -d -p 8080:80 nginx\n' }, { timestamp: 500, type: 'output', data: 'a1b2c3d4e5f6...\n' }], command: 'docker run -d -p 8080:80 nginx', shellType: 'bash' },
          timing: { delayBefore: 0, duration: 2000, typingSpeed: 50, autoAdvance: false },
          appearance: { calloutPosition: 'bottom', calloutStyle: 'card', backgroundDim: false },
          interactive: false,
        },
        {
          id: 'step-3', index: 2, title: 'Check running containers', type: 'terminal',
          annotation: 'Verify the container is running.',
          content: { events: [{ timestamp: 0, type: 'input', data: 'docker ps\n' }, { timestamp: 500, type: 'output', data: 'CONTAINER ID   IMAGE   STATUS        PORTS\na1b2c3d4e5f6   nginx   Up 2 minutes  0.0.0.0:8080->80/tcp\n' }], command: 'docker ps', shellType: 'bash' },
          timing: { delayBefore: 0, duration: 2000, typingSpeed: 50, autoAdvance: false },
          appearance: { calloutPosition: 'bottom', calloutStyle: 'card', backgroundDim: false },
          interactive: false,
        },
      ],
      settings: { brandColor: '#FF6C37', showStepCounter: true, showProgressBar: true, allowKeyboardNavigation: true, playbackSpeed: 1 },
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'demo-2',
      projectId: 'proj-1',
      name: 'Docker Compose',
      description: 'Multi-container applications with Docker Compose',
      captureType: 'code',
      steps: [
        {
          id: 'step-4', index: 0, title: 'Create docker-compose.yml', type: 'code',
          annotation: 'Create the Docker Compose configuration file.',
          content: { files: [{ path: 'docker-compose.yml', content: 'version: "3.8"\nservices:\n  web:\n    image: nginx\n    ports:\n      - "8080:80"\n  db:\n    image: postgres:14\n    environment:\n      POSTGRES_PASSWORD: secret\n', language: 'yaml' }], language: 'yaml' },
          timing: { delayBefore: 0, duration: 0, typingSpeed: 50, autoAdvance: false },
          appearance: { calloutPosition: 'right', calloutStyle: 'card', backgroundDim: false },
          interactive: false,
        },
      ],
      settings: { brandColor: '#FF6C37', showStepCounter: true, showProgressBar: true, allowKeyboardNavigation: true, playbackSpeed: 1 },
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 7200000).toISOString(),
    },
  ],
  'proj-2': [
    {
      id: 'demo-3',
      projectId: 'proj-2',
      name: 'REST API Tutorial',
      description: 'Building a REST API with Express',
      captureType: 'code',
      steps: [
        {
          id: 'step-5', index: 0, title: 'Setup Express server', type: 'code',
          annotation: 'Initialize the Express application.',
          content: { files: [{ path: 'server.js', content: 'const express = require("express");\nconst app = express();\n\napp.use(express.json());\n\napp.get("/api/health", (req, res) => {\n  res.json({ status: "ok" });\n});\n\napp.listen(3000, () => {\n  console.log("Server running on port 3000");\n});\n', language: 'javascript' }], language: 'javascript' },
          timing: { delayBefore: 0, duration: 0, typingSpeed: 50, autoAdvance: false },
          appearance: { calloutPosition: 'right', calloutStyle: 'card', backgroundDim: false },
          interactive: false,
        },
      ],
      settings: { brandColor: '#FF6C37', showStepCounter: true, showProgressBar: true, allowKeyboardNavigation: true, playbackSpeed: 1 },
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ],
  'proj-3': [
    {
      id: 'demo-4', projectId: 'proj-3', name: 'GitHub Actions Basics', description: 'Setting up your first workflow', captureType: 'code',
      steps: [],
      settings: { brandColor: '#FF6C37', showStepCounter: true, showProgressBar: true, allowKeyboardNavigation: true, playbackSpeed: 1 },
      createdAt: new Date(Date.now() - 86400000 * 10).toISOString(), updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'demo-5', projectId: 'proj-3', name: 'Deployment Pipeline', description: 'Auto-deploy to production', captureType: 'terminal',
      steps: [],
      settings: { brandColor: '#FF6C37', showStepCounter: true, showProgressBar: true, allowKeyboardNavigation: true, playbackSpeed: 1 },
      createdAt: new Date(Date.now() - 86400000 * 8).toISOString(), updatedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
      id: 'demo-6', projectId: 'proj-3', name: 'Testing Workflow', description: 'Run tests on every push', captureType: 'terminal',
      steps: [],
      settings: { brandColor: '#FF6C37', showStepCounter: true, showProgressBar: true, allowKeyboardNavigation: true, playbackSpeed: 1 },
      createdAt: new Date(Date.now() - 86400000 * 7).toISOString(), updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
  ],
};

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: sampleProjects,
  activeProjectId: null,
  demos: sampleDemos,
  loading: false,

  loadProjects: async () => {
    set({ loading: true });
    // In real app, load from StorageAdapter
    set({ loading: false });
  },

  createProject: async (name: string, description = '') => {
    const project: Project = {
      id: generateId(),
      name,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      demos: [],
    };
    set(state => ({ projects: [...state.projects, project] }));
    return project;
  },

  deleteProject: async (id: string) => {
    set(state => ({
      projects: state.projects.filter(p => p.id !== id),
      demos: Object.fromEntries(Object.entries(state.demos).filter(([key]) => key !== id)),
    }));
  },

  updateProject: (id, updates) => {
    set(state => ({
      projects: state.projects.map(p => p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p),
    }));
  },

  setActiveProject: (id) => set({ activeProjectId: id }),

  addDemo: (projectId, demo) => {
    set(state => ({
      demos: {
        ...state.demos,
        [projectId]: [...(state.demos[projectId] || []), demo],
      },
      projects: state.projects.map(p => p.id === projectId ? { ...p, demos: [...p.demos, demo.id], updatedAt: new Date().toISOString() } : p),
    }));
  },

  getDemosForProject: (projectId) => {
    return get().demos[projectId] || [];
  },

  getAllDemos: () => {
    return Object.values(get().demos).flat();
  },

  deleteDemo: (projectId, demoId) => {
    set(state => ({
      demos: {
        ...state.demos,
        [projectId]: (state.demos[projectId] || []).filter(d => d.id !== demoId),
      },
      projects: state.projects.map(p => p.id === projectId ? { ...p, demos: p.demos.filter(id => id !== demoId) } : p),
    }));
  },
}));

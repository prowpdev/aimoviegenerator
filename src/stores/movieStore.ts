import { create } from 'zustand';
import type {
  AppNotification,
  CreateMoviePayload,
} from '../types';

export interface EditorState {
  currentSceneId: string | null;
  isPlaying: boolean;
  playheadSec: number;
  zoom: number;
  volume: number;
  muted: boolean;
  showSubtitles: boolean;
}

interface StudioUiState {
  sidebarCollapsed: boolean;
  mobileDrawerOpen: boolean;
  selectedMovieId: string | null;
  wizardStep: 1 | 2 | 3;
  wizardDraft: CreateMoviePayload;
  editor: EditorState;
  notifications: AppNotification[];

  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileDrawerOpen: (open: boolean) => void;
  setSelectedMovieId: (movieId: string | null) => void;

  setWizardStep: (step: 1 | 2 | 3) => void;
  updateWizardDraft: (patch: Partial<CreateMoviePayload>) => void;
  resetWizard: () => void;

  setEditorState: (patch: Partial<EditorState>) => void;
  resetEditor: () => void;

  addNotification: (notification: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const DEFAULT_WIZARD_DRAFT: CreateMoviePayload = {
  title: '',
  summary: '',
  characterHints: '',
  genre: 'Drama',
  visualStyle: 'Cinematic Realistic',
  duration: '3 minutes',
  aspectRatio: '16:9 Landscape',
  language: 'English',
  voice: 'Multiple characters',
  quality: 'High',
};

const DEFAULT_EDITOR: EditorState = {
  currentSceneId: null,
  isPlaying: false,
  playheadSec: 0,
  zoom: 1,
  volume: 85,
  muted: false,
  showSubtitles: true,
};

export const useMovieStore = create<StudioUiState>()((set) => ({
  sidebarCollapsed: false,
  mobileDrawerOpen: false,
  selectedMovieId: null,
  wizardStep: 1,
  wizardDraft: { ...DEFAULT_WIZARD_DRAFT },
  editor: { ...DEFAULT_EDITOR },
  notifications: [
    {
      id: 'ntf_1',
      title: 'Render completed',
      message: 'The Last Lighthouse is ready to watch and export in 2K QHD.',
      createdAt: '2026-12-30T14:25:00Z',
      read: false,
      movieId: 'mov_lighthouse',
    },
    {
      id: 'ntf_2',
      title: 'Scenes generating',
      message: 'Orbital Echo is currently rendering scene frames and audio stems.',
      createdAt: '2026-12-30T15:02:00Z',
      read: false,
      movieId: 'mov_orbital',
    },
    {
      id: 'ntf_3',
      title: 'Storyboard ready',
      message: 'Rain Over Gion Lane finished voice casting and subtitle timing.',
      createdAt: '2026-12-28T18:10:00Z',
      read: true,
      movieId: 'mov_kyoto',
    },
  ],

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setMobileDrawerOpen: (mobileDrawerOpen) => set({ mobileDrawerOpen }),
  setSelectedMovieId: (selectedMovieId) => set({ selectedMovieId }),

  setWizardStep: (wizardStep) => set({ wizardStep }),
  updateWizardDraft: (patch) =>
    set((state) => ({ wizardDraft: { ...state.wizardDraft, ...patch } })),
  resetWizard: () =>
    set({
      wizardStep: 1,
      wizardDraft: { ...DEFAULT_WIZARD_DRAFT },
    }),

  setEditorState: (patch) =>
    set((state) => ({ editor: { ...state.editor, ...patch } })),
  resetEditor: () => set({ editor: { ...DEFAULT_EDITOR } }),

  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        {
          ...notification,
          id: `ntf_${Date.now()}`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...state.notifications,
      ].slice(0, 12),
    })),
  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      ),
    })),
  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((item) => ({ ...item, read: true })),
    })),
}));

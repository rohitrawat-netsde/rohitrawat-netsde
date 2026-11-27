import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { DetailModalData } from '../data/portfolio';

export interface ContactDraft {
  name: string;
  email: string;
  subject: string;
}

export interface UiState {
  paused: boolean;
  scrollProgress: number;
  modalDetail: DetailModalData | null;
  contactDraft: ContactDraft;
}

const getInitialPaused = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const initialState: UiState = {
  paused: getInitialPaused(),
  scrollProgress: 0,
  modalDetail: null,
  contactDraft: {
    name: '',
    email: '',
    subject: '',
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleEffects(state) {
      state.paused = !state.paused;
    },
    setPaused(state, action: PayloadAction<boolean>) {
      state.paused = action.payload;
    },
    setScrollProgress(state, action: PayloadAction<number>) {
      state.scrollProgress = action.payload;
    },
    openModal(state, action: PayloadAction<DetailModalData>) {
      state.modalDetail = action.payload;
    },
    closeModal(state) {
      state.modalDetail = null;
    },
    updateContactDraft(
      state,
      action: PayloadAction<{ field: keyof ContactDraft; value: string }>,
    ) {
      state.contactDraft[action.payload.field] = action.payload.value;
    },
    resetContactDraft(state) {
      state.contactDraft = { name: '', email: '', subject: '' };
    },
  },
});

export const {
  toggleEffects,
  setPaused,
  setScrollProgress,
  openModal,
  closeModal,
  updateContactDraft,
  resetContactDraft,
} = uiSlice.actions;

export const selectPaused = (state: { ui: UiState }): boolean => state.ui.paused;
export const selectScrollProgress = (state: { ui: UiState }): number =>
  state.ui.scrollProgress;
export const selectModalDetail = (state: {
  ui: UiState;
}): DetailModalData | null => state.ui.modalDetail;
export const selectContactDraft = (state: { ui: UiState }): ContactDraft =>
  state.ui.contactDraft;

export default uiSlice.reducer;

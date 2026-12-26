import type { StateCreator } from "zustand";

export interface PlayListDrawerState {
  isPlayListDrawerOpen: boolean;
  setPlayListDrawerOpen: (isOpen: boolean) => void;
}

export const createPlayListDrawerSlice: StateCreator<PlayListDrawerState> = set => ({
  isPlayListDrawerOpen: false,
  setPlayListDrawerOpen: (isOpen: boolean) => set({ isPlayListDrawerOpen: isOpen }),
});

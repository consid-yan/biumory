import { create } from "zustand";

import { createConfirmModalSlice, type ConfirmModalState } from "./confirm-modal";
import { createFavSelectModalSlice, type FavSelectModalState } from "./fav-select-modal";
import { createFullScreenPlayerSlice, type FullScreenPlayerModalState } from "./full-screen-player";
import { createPlayListDrawerSlice, type PlayListDrawerState } from "./play-list-drawer";
import { createReleaseNoteModalSlice, type ReleaseNoteModalState } from "./release-note-modal";

export const useModalStore = create<
  FavSelectModalState & ConfirmModalState & ReleaseNoteModalState & FullScreenPlayerModalState & PlayListDrawerState
>((...a) => ({
  ...createFavSelectModalSlice(...a),
  ...createConfirmModalSlice(...a),
  ...createReleaseNoteModalSlice(...a),
  ...createFullScreenPlayerSlice(...a),
  ...createPlayListDrawerSlice(...a),
}));

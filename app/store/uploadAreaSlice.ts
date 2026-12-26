import { StateCreator } from "zustand";
import type { MapState } from "./mapStore";

/**
 * Visibility of the map's upload dialog. The upload itself (validation,
 * requests, errors) lives in `@/src/features/area-upload`, shared with the
 * dashboard entry point.
 */
export interface UploadAreaSlice {
  dialogVisible: boolean;
  pendingUploadFile: File | null;
  toggleUploadAreaDialog: () => void;
  setPendingUploadFile: (file: File | null) => void;
  openUploadDialog: (file?: File) => void;
}

export const createUploadAreaSlice: StateCreator<
  MapState,
  [],
  [],
  UploadAreaSlice
> = (set, get) => ({
  dialogVisible: false,
  pendingUploadFile: null,

  toggleUploadAreaDialog: () =>
    set((state) => {
      get().clearValidationError?.();
      if (state.dialogVisible) get().clearSelectionMode();
      return { dialogVisible: !state.dialogVisible };
    }),
  setPendingUploadFile: (file) => set({ pendingUploadFile: file }),
  openUploadDialog: (file) => {
    get().clearValidationError?.();
    get().setSelectionMode({ type: "Uploading", name: undefined });
    set({
      dialogVisible: true,
      pendingUploadFile: file ?? get().pendingUploadFile,
    });
  },
});

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from './storage';

interface SettingsState {
  simulateErrors: boolean;
  hasHydrated: boolean;
}

interface SettingsActions {
  toggleSimulateErrors: () => void;
  setSimulateErrors: (enabled: boolean) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export type SettingsStore = SettingsState & SettingsActions;

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      simulateErrors: false,
      hasHydrated: false,
      toggleSimulateErrors: () =>
        set((state) => ({ simulateErrors: !state.simulateErrors })),
      setSimulateErrors: (enabled) => set({ simulateErrors: enabled }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: 'cooknote-settings',
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({ simulateErrors: state.simulateErrors }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

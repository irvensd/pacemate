import { create } from 'zustand';

type ColorScheme = 'dark' | 'light';

interface AppStore {
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
  checkInSuccess: boolean;
  setCheckInSuccess: (value: boolean) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  colorScheme: 'dark',
  setColorScheme: (scheme) => set({ colorScheme: scheme }),
  checkInSuccess: false,
  setCheckInSuccess: (value) => set({ checkInSuccess: value }),
}));

export function useThemeColors() {
  const scheme = useAppStore((s) => s.colorScheme);
  const isDark = scheme === 'dark';
  return {
    isDark,
    bg: isDark ? 'bg-background' : 'bg-background-light',
    surface: isDark ? 'bg-surface' : 'bg-surface-light',
    surfaceElevated: isDark ? 'bg-surface-elevated' : 'bg-surface-light-elevated',
    border: isDark ? 'border-border' : 'border-border-light',
    textPrimary: isDark ? 'text-text-primary' : 'text-text-primary-light',
    textSecondary: isDark ? 'text-text-secondary' : 'text-text-secondary-light',
  };
}

export const colors = {
  background: { dark: '#0A0A0B', light: '#F5F5F7' },
  surface: { dark: '#141416', elevated: '#1C1C1F', light: '#FFFFFF', lightElevated: '#F0F0F2' },
  border: { dark: '#2A2A2E', light: '#E5E5EA' },
  accent: { DEFAULT: '#B8FF00', muted: '#8BC700', dim: 'rgba(184, 255, 0, 0.15)' },
  secondary: { DEFAULT: '#4DA3FF', muted: '#3D8AE6', dim: 'rgba(77, 163, 255, 0.15)' },
  warning: { DEFAULT: '#FFB020', dim: 'rgba(255, 176, 32, 0.15)' },
  danger: { DEFAULT: '#FF453A', dim: 'rgba(255, 69, 58, 0.15)' },
  text: {
    primary: '#FFFFFF',
    secondary: '#A1A1A6',
    tertiary: '#636366',
    primaryLight: '#1C1C1E',
    secondaryLight: '#636366',
  },
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, '2xl': 32, '3xl': 48 } as const;
export const radius = { sm: 8, md: 12, lg: 16, xl: 20, '2xl': 24, full: 9999 } as const;
export const iconSize = { sm: 16, md: 20, lg: 24, xl: 32 } as const;

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 8,
  },
} as const;

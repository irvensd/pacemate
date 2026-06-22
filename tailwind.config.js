/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#0A0A0B',
          light: '#F5F5F7',
        },
        surface: {
          DEFAULT: '#141416',
          elevated: '#1C1C1F',
          light: '#FFFFFF',
          'light-elevated': '#F0F0F2',
        },
        border: {
          DEFAULT: '#2A2A2E',
          light: '#E5E5EA',
        },
        accent: {
          DEFAULT: '#B8FF00',
          muted: '#8BC700',
          dim: 'rgba(184, 255, 0, 0.15)',
        },
        secondary: {
          DEFAULT: '#4DA3FF',
          muted: '#3D8AE6',
          dim: 'rgba(77, 163, 255, 0.15)',
        },
        warning: {
          DEFAULT: '#FFB020',
          dim: 'rgba(255, 176, 32, 0.15)',
        },
        danger: {
          DEFAULT: '#FF453A',
          dim: 'rgba(255, 69, 58, 0.15)',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#A1A1A6',
          tertiary: '#636366',
          'primary-light': '#1C1C1E',
          'secondary-light': '#636366',
        },
      },
      fontSize: {
        'display-lg': ['40px', { lineHeight: '44px', fontWeight: '700' }],
        'display': ['32px', { lineHeight: '38px', fontWeight: '700' }],
        'title-lg': ['24px', { lineHeight: '30px', fontWeight: '700' }],
        'title': ['20px', { lineHeight: '26px', fontWeight: '600' }],
        'body-lg': ['17px', { lineHeight: '24px', fontWeight: '400' }],
        'body': ['15px', { lineHeight: '22px', fontWeight: '400' }],
        'caption': ['13px', { lineHeight: '18px', fontWeight: '400' }],
        'overline': ['11px', { lineHeight: '14px', fontWeight: '600', letterSpacing: '0.08em' }],
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        '2xl': '32px',
        '3xl': '48px',
      },
    },
  },
  plugins: [],
};

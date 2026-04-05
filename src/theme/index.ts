/**
 * SecureM5 - Theme System
 *
 * Unified theming with dark/light mode support
 */

import {ColorPalette} from './colors';
import {TypographyScale} from './typography';
import colors, {lightPalette, darkPalette} from './colors';
import typography from './typography';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Theme {
  mode: ThemeMode;
  colors: ColorPalette;
  typography: TypographyScale;
  spacing: Spacing;
  borderRadius: BorderRadius;
  shadows: Shadows;
}

export interface Spacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
}

export interface BorderRadius {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  full: number;
}

export interface Shadows {
  sm: ViewStyle['shadowProperties'];
  md: ViewStyle['shadowProperties'];
  lg: ViewStyle['shadowProperties'];
}

export interface ViewStyle {
  shadowProperties: {
    shadowColor: string;
    shadowOffset: {width: number; height: number};
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
}

const spacing: Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

const borderRadius: BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

const shadows = {
  light: {
    sm: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 6,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 8},
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 12,
    },
  },
  dark: {
    sm: {
      shadowColor: '#FFF',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.03,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#FFF',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 6,
    },
    lg: {
      shadowColor: '#FFF',
      shadowOffset: {width: 0, height: 8},
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 12,
    },
  },
};

function createTheme(mode: 'light' | 'dark'): Theme {
  return {
    mode: mode,
    colors: mode === 'light' ? lightPalette : darkPalette,
    typography: typography[mode],
    spacing,
    borderRadius,
    shadows: shadows[mode],
  };
}

export function getEffectiveTheme(mode: ThemeMode, systemMode?: 'light' | 'dark'): Theme {
  const effectiveMode = mode === 'system' ? systemMode : mode;
  return createTheme(effectiveMode || 'dark');
}

export {colors, typography, spacing, borderRadius};
export default {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
};

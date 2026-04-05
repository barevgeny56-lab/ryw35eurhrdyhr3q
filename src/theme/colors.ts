/**
 * SecureM5 - Theme Colors
 *
 * Material Design inspired color palette with dark/light variants
 */

export interface ColorPalette {
  // Brand colors
  primary: string;
  primaryDark: string;
  primaryLight: string;

  // Backgrounds
  background: string;
  surface: string;
  card: string;

  // Text
  text: string;
  textSecondary: string;
  textInverse: string;

  // Status
  success: string;
  warning: string;
  error: string;
  info: string;

  // Border & Divider
  border: string;
  divider: string;

  // Miscellaneous
  overlay: string;
  shadow: string;
}

const lightPalette: ColorPalette = {
  // Brand - Cyber Blue
  primary: '#007AFF',
  primaryDark: '#0056CC',
  primaryLight: '#4DA3FF',

  // Backgrounds
  background: '#F2F2F7',
  surface: '#FFFFFF',
  card: '#FFFFFF',

  // Text
  text: '#000000',
  textSecondary: '#3C3C4399',
  textInverse: '#FFFFFF',

  // Status
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  info: '#5AC8FA',

  // Border & Divider
  border: '#C6C6C866',
  divider: '#C6C6C866',

  // Misc
  overlay: '#00000080',
  shadow: '#0000001F',
};

const darkPalette: ColorPalette = {
  // Brand - Enhanced Cyber Blue
  primary: '#0A84FF',
  primaryDark: '#0066CC',
  primaryLight: '#409CFF',

  // Backgrounds
  background: '#000000',
  surface: '#1C1C1E',
  card: '#2C2C2E',

  // Text
  text: '#FFFFFF',
  textSecondary: '#8E8E93',
  textInverse: '#000000',

  // Status
  success: '#30B0C0',
  warning: '#FF9F0A',
  error: '#FF453A',
  info: '#5AC8FA',

  // Border & Divider
  border: '#38383A',
  divider: '#38383A',

  // Misc
  overlay: '#000000B3',
  shadow: '#0000005C',
};

export const colors = {
  light: lightPalette,
  dark: darkPalette,
};

export default colors;

/**
 * SecureM5 - Typography Theme
 *
 * Consistent typography scales across the app
 */

export interface TypographyScale {
  // Headings
  h1: TextStyle;
  h2: TextStyle;
  h3: TextStyle;
  h4: TextStyle;
  h5: TextStyle;
  h6: TextStyle;

  // Body text
  body: TextStyle;
  bodySmall: TextStyle;

  // Caption & Label
  caption: TextStyle;
  label: TextStyle;

  // Button
  button: TextStyle;
}

export type TextStyle = {
  fontSize: number;
  lineHeight: number;
  fontWeight: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
  letterSpacing?: number;
};

const baseTypography = (): TypographyScale => ({
  // iOS system font stack compatible
  h1: {fontSize: 32, lineHeight: 40, fontWeight: '700'},
  h2: {fontSize: 28, lineHeight: 36, fontWeight: '600'},
  h3: {fontSize: 24, lineHeight: 32, fontWeight: '600'},
  h4: {fontSize: 20, lineHeight: 28, fontWeight: '600'},
  h5: {fontSize: 18, lineHeight: 24, fontWeight: '600'},
  h6: {fontSize: 16, lineHeight: 22, fontWeight: '600'},

  body: {fontSize: 16, lineHeight: 24, fontWeight: '400'},
  bodySmall: {fontSize: 14, lineHeight: 20, fontWeight: '400'},

  caption: {fontSize: 12, lineHeight: 16, fontWeight: '400'},
  label: {fontSize: 12, lineHeight: 16, fontWeight: '600'},

  button: {fontSize: 16, lineHeight: 24, fontWeight: '600'},
});

export const typography = {
  light: baseTypography(),
  dark: baseTypography(),
};

export default typography;

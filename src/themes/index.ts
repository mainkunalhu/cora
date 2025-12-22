export const Fonts = {
  light: 'space-light',
  regular: 'space-regular',
  medium: 'space-medium',
  semibold: 'space-semibold',
  bold: 'space-bold',
} as const;

export const Colors = {
  // Backgrounds
  background: 'hsl(0, 0%, 100%)',
  surface: 'hsl(0, 0%, 97%)',
  surfaceElevated: 'hsl(0, 0%, 94%)',

  // Text
  textPrimary: 'hsl(240, 10%, 4%)',
  textSecondary: 'hsl(240, 5%, 40%)',
  textDisabled: 'hsl(240, 5%, 65%)',

  // UI Elements
  border: 'hsl(0, 0%, 90%)',
  highlight: 'hsl(240, 10%, 4%)',
  pressed: 'hsl(0, 0%, 92%)',

  accent: 'hsl(42, 70.1%, 86.9%)',
} as const;

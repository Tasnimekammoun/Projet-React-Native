export const lightColors = {
  background: '#FFFFFF',
  surface: '#F7F7F5',
  text: '#20211F',
  textSecondary: '#6B6D68',
  primary: '#4D7C3A',
  primaryText: '#FFFFFF',
  border: '#E2E4DE',
  error: '#C0392B',
  success: '#2E7D32',
  card: '#FFFFFF',
};

export type ThemeColors = typeof lightColors;

export const darkColors = {
  background: '#171916',
  surface: '#222520',
  text: '#F4F5F1',
  textSecondary: '#B3B7AE',
  primary: '#A4CC82',
  primaryText: '#172012',
  border: '#3A3E37',
  error: '#FF8A80',
  success: '#81C784',
  card: '#222520',
} satisfies ThemeColors;

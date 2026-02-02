export const colors = {
  background: '#F8F3EC',
  surface: '#FFFFFF',
  surfaceMuted: '#F4EEE6',
  text: '#1E1A16',
  textMuted: '#6F655C',
  accent: '#E47E5A',
  accentSoft: '#F2C5B3',
  line: '#E7DED3',
  sage: '#A9C4B2',
  amber: '#F2C48D',
  danger: '#E06464',
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const radii = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
};

export const typography = {
  title: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 28,
    lineHeight: 34,
    color: colors.text,
  },
  headline: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 20,
    lineHeight: 26,
    color: colors.text,
  },
  subtitle: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  body: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  label: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.4,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  caption: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
};

export const shadow = {
  light: {
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
};

export const theme = {
  colors,
  spacing,
  radii,
  typography,
  shadow,
};

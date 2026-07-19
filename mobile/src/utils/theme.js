// ============================================
// Sahulat 911 - Design System & Theme
// Exact Match with Pixel-Perfect Mocks
// ============================================

export const getColors = (isDark) => ({
  // Core Brand
  primary: '#FF4343', // Bright red for main CTA (Login)
  accent: '#FF9A9A', // Light coral for tabs, 911 text, active states
  
  // Backgrounds
  background: isDark ? '#111111' : '#F8FAFC',
  surface: isDark ? '#1C1C1E' : '#FFFFFF',
  surfaceLight: isDark ? '#2C2C2E' : '#F1F5F9',
  surfaceGlass: isDark ? 'rgba(28, 28, 30, 0.8)' : 'rgba(255, 255, 255, 0.8)',
  surfaceGlassLight: isDark ? 'rgba(44, 44, 46, 0.8)' : 'rgba(241, 245, 249, 0.8)',

  // Text
  text: isDark ? '#FFFFFF' : '#111827',
  textSecondary: isDark ? '#A0A0A5' : '#4B5563',
  textMuted: isDark ? '#6E6E73' : '#9CA3AF',
  textInverse: isDark ? '#111111' : '#FFFFFF',
  textRose: '#FF9A9A', // Coral text

  // Semantic & Alerts
  success: '#34C759',
  successDark: '#248A3D',
  warning: '#FF9F0A',
  warningDark: '#CC7F08',
  error: '#FF453A',
  errorDark: '#C13229',
  info: '#0A84FF',
  infoDark: '#0863BF',

  // Status colors (Incident)
  statusRequested: '#FF9F0A',
  statusOnTheWay: '#FF9F0A', // Orange for glowing ETA
  statusArrived: '#6E6E73',
  statusResolved: '#34C759',
  statusActive: '#0A84FF',
  statusCancelled: '#6E6E73',
  statusClosed: '#0A84FF',

  // Category colors
  police: '#0A84FF',
  rescue: '#FF9F0A',
  ambulance: '#FF453A',
  fire: '#FF453A',
  disaster: '#8E8E93',

  // Utility
  border: isDark ? '#2C2C2E' : '#E2E8F0',
  borderLight: isDark ? '#3A3A3C' : '#CBD5E1',
  borderFocus: '#FF4343',
  overlay: 'rgba(0, 0, 0, 0.6)',
  overlayHeavy: 'rgba(0, 0, 0, 0.85)',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
});

// Default export for backward compatibility
export const COLORS = getColors(true);

export const getGradients = (colors, isDark) => ({
  primary: [colors.primary, '#D32F2F'],
  sos: ['#FF4343', '#C13229'],
  sosPulse: ['rgba(255, 67, 67, 0.4)', 'rgba(255, 67, 67, 0)'],
  accent: [colors.accent, '#FF7F7F'],
  surface: isDark ? ['rgba(28, 28, 30, 0.9)', 'rgba(17, 17, 17, 0.9)'] : ['rgba(255, 255, 255, 0.9)', 'rgba(248, 250, 252, 0.9)'],
  hero: isDark ? ['#111111', '#1C1C1E', '#111111'] : ['#F8FAFC', '#FFFFFF', '#F8FAFC'],
  success: ['#34C759', '#248A3D'],
  button: [colors.primary, '#D32F2F'], // Re-added to prevent LinearGradient crash on other screens
});

export const GRADIENTS = getGradients(COLORS, true);

export const FONTS = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  hero: 32,
  giant: 48,

  light: '300',
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 40,
};

export const RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  round: 999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  glow: (color = '#FF9A9A') => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  }),
  sosGlow: {
    shadowColor: '#FF4343',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 25,
    elevation: 15,
  },
};

export const ANIMATION = {
  fast: 150,
  normal: 300,
  slow: 500,
  pulse: 1500,
};


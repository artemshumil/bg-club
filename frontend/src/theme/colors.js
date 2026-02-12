// Dark Glass Theme Colors
const colors = {
  // Primary colors - Violet/Pink gradient
  primary: {
    main: '#8B5CF6',    // Violet 500
    light: '#A78BFA',   // Violet 400
    dark: '#7C3AED',    // Violet 600
    contrastText: '#FFFFFF',
  },
  // Secondary colors - Pink
  secondary: {
    main: '#EC4899',    // Pink 500
    light: '#F472B6',   // Pink 400
    dark: '#DB2777',    // Pink 600
    contrastText: '#FFFFFF',
  },
  // Accent colors - Teal
  accent: {
    main: '#14B8A6',    // Teal 500
    light: '#2DD4BF',   // Teal 400
    dark: '#0D9488',    // Teal 600
    contrastText: '#FFFFFF',
  },
  // Error colors
  error: {
    main: '#EF4444',    // Red 500
    light: '#F87171',   // Red 400
    dark: '#DC2626',    // Red 600
  },
  // Warning colors
  warning: {
    main: '#F59E0B',    // Amber 500
    light: '#FBBF24',   // Amber 400
    dark: '#D97706',    // Amber 600
  },
  // Success colors
  success: {
    main: '#10B981',    // Emerald 500
    light: '#34D399',   // Emerald 400
    dark: '#059669',    // Emerald 600
  },
  // Info colors
  info: {
    main: '#3B82F6',    // Blue 500
    light: '#60A5FA',   // Blue 400
    dark: '#2563EB',    // Blue 600
  },
};

// Light mode colors
const lightPalette = {
  mode: 'light',
  ...colors,
  background: {
    default: '#F8FAFC',      // Slate 50
    paper: '#FFFFFF',        // White
    glass: 'rgba(255, 255, 255, 0.7)',
  },
  text: {
    primary: '#1E293B',      // Slate 800
    secondary: '#64748B',    // Slate 500
    disabled: '#94A3B8',     // Slate 400
  },
  divider: 'rgba(139, 92, 246, 0.12)',  // Violet with opacity
};

// Dark mode colors (Dark Glass theme)
const darkPalette = {
  mode: 'dark',
  ...colors,
  background: {
    default: '#0F172A',      // Slate 900
    paper: '#1E293B',        // Slate 800
    glass: 'rgba(30, 41, 59, 0.7)',
  },
  text: {
    primary: '#F1F5F9',      // Slate 100
    secondary: '#CBD5E1',    // Slate 300
    disabled: '#64748B',     // Slate 500
  },
  divider: 'rgba(139, 92, 246, 0.15)',  // Violet with opacity
};

export { lightPalette, darkPalette };

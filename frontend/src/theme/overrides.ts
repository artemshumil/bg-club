// Component overrides for Dark Glass theme
import { alpha, type Theme } from '@mui/material/styles';
import type { Palette } from '@mui/material/styles';

interface PaletteExtended extends Palette {
  primary: Palette['primary'] & {
    main: string;
  };
  secondary: Palette['secondary'] & {
    main: string;
  };
  accent: Palette['primary'] & {
    main: string;
  };
}

const getOverrides = (palette: PaletteExtended) => ({
  // AppBar with glass effect
  MuiAppBar: {
    styleOverrides: {
      root: {
        background: palette.mode === 'dark' ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${palette.divider}`,
        boxShadow: 'none',
      },
      colorPrimary: {
        background: palette.mode === 'dark' ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.8)',
      },
    },
  },

  // Cards with glass effect
  MuiCard: {
    styleOverrides: {
      root: {
        background: palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.6)' : 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        border: `1px solid ${alpha(palette.primary.main, 0.15)}`,
        borderRadius: 16,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow:
            palette.mode === 'dark' ? '0 20px 40px rgba(139, 92, 246, 0.15)' : '0 20px 40px rgba(0, 0, 0, 0.1)',
          borderColor: alpha(palette.primary.main, 0.3),
        },
      },
    },
  },

  // Paper component
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: 'none',
        background: palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.6)' : 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      },
      elevation1: {
        boxShadow: palette.mode === 'dark' ? '0 4px 20px rgba(0, 0, 0, 0.3)' : '0 4px 20px rgba(0, 0, 0, 0.08)',
      },
    },
  },

  // Buttons with gradient
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: 12,
        textTransform: 'none',
        fontWeight: 600,
        transition: 'all 0.2s ease',
      },
      containedPrimary: {
        background: `linear-gradient(135deg, ${palette.primary.main} 0%, ${palette.secondary.main} 100%)`,
        '&:hover': {
          background: `linear-gradient(135deg, ${palette.primary.dark} 0%, ${palette.secondary.dark} 100%)`,
          boxShadow: `0 8px 24px ${alpha(palette.primary.main, 0.4)}`,
        },
      },
      outlined: {
        borderWidth: 2,
        '&:hover': {
          borderWidth: 2,
          backgroundColor: alpha(palette.primary.main, 0.08),
        },
      },
    },
  },

  // Text fields with modern style
  MuiTextField: {
    styleOverrides: {
      root: {
        '& .MuiOutlinedInput-root': {
          borderRadius: 12,
          transition: 'all 0.2s ease',
          '&:hover': {
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: palette.primary.main,
            },
          },
          '&.Mui-focused': {
            '& .MuiOutlinedInput-notchedOutline': {
              borderWidth: 2,
            },
          },
        },
      },
    },
  },

  // Chips with modern style
  MuiChip: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        fontWeight: 500,
      },
      colorPrimary: {
        background: `linear-gradient(135deg, ${alpha(palette.primary.main, 0.15)} 0%, ${alpha(palette.secondary.main, 0.15)} 100%)`,
        color: palette.primary.main,
      },
      colorSecondary: {
        background: `linear-gradient(135deg, ${alpha(palette.secondary.main, 0.15)} 0%, ${alpha(palette.accent.main, 0.15)} 100%)`,
        color: palette.secondary.main,
      },
    },
  },

  // Avatar with gradient
  MuiAvatar: {
    styleOverrides: {
      root: {
        background: `linear-gradient(135deg, ${palette.primary.main} 0%, ${palette.secondary.main} 100%)`,
        fontWeight: 600,
      },
      colorDefault: {
        background: `linear-gradient(135deg, ${palette.primary.main} 0%, ${palette.secondary.main} 100%)`,
      },
    },
  },

  // Menu with glass effect
  MuiMenu: {
    styleOverrides: {
      paper: {
        background: palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: `1px solid ${alpha(palette.primary.main, 0.15)}`,
        borderRadius: 12,
        boxShadow: palette.mode === 'dark' ? '0 20px 60px rgba(0, 0, 0, 0.4)' : '0 20px 60px rgba(0, 0, 0, 0.15)',
      },
    },
  },

  // Dialog with glass effect
  MuiDialog: {
    styleOverrides: {
      paper: {
        background: palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: `1px solid ${alpha(palette.primary.main, 0.15)}`,
        borderRadius: 16,
      },
    },
  },

  // Drawer with glass effect
  MuiDrawer: {
    styleOverrides: {
      paper: {
        background: palette.mode === 'dark' ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderRight: `1px solid ${alpha(palette.primary.main, 0.15)}`,
      },
    },
  },

  // Tabs
  MuiTab: {
    styleOverrides: {
      root: {
        textTransform: 'none',
        fontWeight: 600,
        minWidth: 'auto',
        padding: '12px 20px',
        borderRadius: 8,
        marginRight: 8,
        '&:hover': {
          backgroundColor: alpha(palette.primary.main, 0.08),
        },
      },
      textColorPrimary: {
        color: palette.text.secondary,
        '&.Mui-selected': {
          color: palette.primary.main,
          backgroundColor: alpha(palette.primary.main, 0.12),
        },
      },
    },
  },

  // Linear progress with gradient
  MuiLinearProgress: {
    styleOverrides: {
      root: {
        borderRadius: 999,
        height: 8,
      },
      bar: {
        background: `linear-gradient(90deg, ${palette.primary.main} 0%, ${palette.secondary.main} 100%)`,
        borderRadius: 999,
      },
      barColorPrimary: {
        background: `linear-gradient(90deg, ${palette.primary.main} 0%, ${palette.secondary.main} 100%)`,
      },
    },
  },

  // Divider with gradient
  MuiDivider: {
    styleOverrides: {
      root: {
        borderColor: alpha(palette.primary.main, 0.1),
      },
    },
  },
});

export default getOverrides;

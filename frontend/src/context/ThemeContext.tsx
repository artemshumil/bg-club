import { createContext, useContext, useState, type ReactNode } from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { lightTheme, darkTheme } from '../theme';
import type { ThemeContextValue, ThemeMode } from '../types';

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Get theme from localStorage or default to 'dark'
  const [mode, setMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('themeMode');
    return (saved as ThemeMode) || 'dark';
  });

  // Toggle theme function
  const toggleTheme = () => {
    setMode((prev) => {
      const newMode: ThemeMode = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('themeMode', newMode);
      return newMode;
    });
  };

  // Set specific theme
  const setTheme = (themeMode: ThemeMode) => {
    setMode(themeMode);
    localStorage.setItem('themeMode', themeMode);
  };

  // Get current theme
  const theme = mode === 'dark' ? darkTheme : lightTheme;

  const value: ThemeContextValue = {
    mode,
    theme,
    toggleTheme,
    setTheme,
    isDark: mode === 'dark',
  };

  return (
    <ThemeContext.Provider value={value}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

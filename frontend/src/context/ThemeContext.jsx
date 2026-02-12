import { createContext, useContext, useEffect, useState } from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { lightTheme, darkTheme } from '../theme/index.js';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // Get theme from localStorage or default to 'dark'
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem('themeMode');
    return saved || 'dark';
  });

  // Toggle theme function
  const toggleTheme = () => {
    setMode((prev) => {
      const newMode = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('themeMode', newMode);
      return newMode;
    });
  };

  // Set specific theme
  const setTheme = (themeMode) => {
    setMode(themeMode);
    localStorage.setItem('themeMode', themeMode);
  };

  // Get current theme
  const theme = mode === 'dark' ? darkTheme : lightTheme;

  const value = {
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

export function useTheme() {
  return useContext(ThemeContext);
}

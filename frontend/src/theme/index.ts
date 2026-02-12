import { createTheme, type Theme } from '@mui/material/styles';
import { lightPalette, darkPalette } from './colors';
import getOverrides from './overrides';

// Typography settings
const typography = {
  fontFamily: [
    '-apple-system',
    'BlinkMacSystemFont',
    '"Segoe UI"',
    'Roboto',
    '"Helvetica Neue"',
    'Arial',
    'sans-serif',
    '"Apple Color Emoji"',
    '"Segoe UI Emoji"',
    '"Segoe UI Symbol"',
  ].join(','),
  h1: {
    fontWeight: 700,
    fontSize: '2.5rem',
  },
  h2: {
    fontWeight: 700,
    fontSize: '2rem',
  },
  h3: {
    fontWeight: 600,
    fontSize: '1.75rem',
  },
  h4: {
    fontWeight: 600,
    fontSize: '1.5rem',
  },
  h5: {
    fontWeight: 600,
    fontSize: '1.25rem',
  },
  h6: {
    fontWeight: 600,
    fontSize: '1rem',
  },
  button: {
    textTransform: 'none',
    fontWeight: 600,
  },
};

// Common theme settings
const commonSettings = {
  typography,
  shape: {
    borderRadius: 12,
  },
  transitions: {
    duration: {
      shortest: 150,
      shorter: 200,
      short: 250,
      standard: 300,
      complex: 375,
      enteringScreen: 225,
      leavingScreen: 195,
    },
  },
};

// Create light theme
export const lightTheme: Theme = createTheme({
  ...commonSettings,
  palette: lightPalette,
  components: getOverrides(lightPalette as any),
});

// Create dark theme (Dark Glass)
export const darkTheme: Theme = createTheme({
  ...commonSettings,
  palette: darkPalette,
  components: getOverrides(darkPalette as any),
});

// Default export (dark theme as default for Dark Glass concept)
export default darkTheme;

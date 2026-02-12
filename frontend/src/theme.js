import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#7c4dff' },
    secondary: { main: '#00bcd4' },
    background: { default: '#f7f7fb', paper: '#ffffff' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif',
    h6: { fontWeight: 700 },
  },
  components: {
    MuiButton: { defaultProps: { variant: 'contained' } },
    MuiCard: { styleOverrides: { root: { boxShadow: '0 10px 30px rgba(0,0,0,0.04)' } } },
    MuiAppBar: { defaultProps: { color: 'default', elevation: 0 } },
    MuiContainer: { defaultProps: { maxWidth: 'lg' } },
  },
})

export default theme



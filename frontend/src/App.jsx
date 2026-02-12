import './App.css'
import { AppBar, Avatar, Box, Button, Container, IconButton, Menu, MenuItem, Toolbar, Typography, Tooltip, Chip, Stack } from '@mui/material'
import {
  Person,
  Announcement,
  Event,
  Poll,
  TableRestaurant,
  Groups,
  AdminPanelSettings,
  LightMode,
  DarkMode,
  Logout,
  CalendarToday,
} from '@mui/icons-material'
import { Route, Routes, Link as RouterLink, Navigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import AnnouncementsPage from './pages/AnnouncementsPage.jsx'
import EventsPage from './pages/EventsPage.jsx'
import PollPage from './pages/PollPage.jsx'
import TablesPage from './pages/TablesPage.jsx'
import PresencePage from './pages/PresencePage.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import { useAuth } from './context/AuthContext.jsx'
import { useTheme } from './context/ThemeContext.jsx'
import { ErrorBoundary } from './components/error-handling/ErrorBoundary.jsx'
import { QueryErrorBoundary } from './components/error-handling/QueryErrorBoundary.jsx'

function NavigationButton({ to, icon: Icon, children }) {
  const location = useLocation()
  const isActive = location.pathname === to

  return (
    <Button
      color="inherit"
      component={RouterLink}
      to={to}
      startIcon={<Icon />}
      sx={{
        mx: 0.5,
        borderRadius: 2,
        px: 2,
        backgroundColor: isActive ? 'primary.main' : 'transparent',
        '&:hover': {
          backgroundColor: isActive ? 'primary.dark' : 'rgba(139, 92, 246, 0.1)',
        },
      }}
    >
      {children}
    </Button>
  )
}

function App() {
  const { user, logout } = useAuth()
  const { mode, toggleTheme, isDark } = useTheme()
  const [anchorEl, setAnchorEl] = useState(null)

  useEffect(() => {
    document.title = 'Roll&Move - Клуб настольных игр'
  }, [])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static" elevation={0}>
        <Container maxWidth="lg">
          <Toolbar sx={{ gap: 1, px: 0 }}>
            {/* Logo */}
            <Box
              component={RouterLink}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                flexGrow: 0,
                mr: 2,
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mr: 1,
                }}
              >
                <Typography variant="h6" sx={{ color: 'white', fontWeight: 700 }}>
                  R
                </Typography>
              </Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Roll&Move
              </Typography>
            </Box>

            {/* Navigation - desktop */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5, flexGrow: 1 }}>
              <NavigationButton to="/" icon={Announcement}>Анонсы</NavigationButton>
              <NavigationButton to="/events" icon={Event}>События</NavigationButton>
              <NavigationButton to="/calendar" icon={CalendarToday}>Календарь</NavigationButton>
              <NavigationButton to="/poll" icon={Poll}>Голосование</NavigationButton>
              <NavigationButton to="/tables" icon={TableRestaurant}>Столы</NavigationButton>
              <NavigationButton to="/presence" icon={Groups}>Кто в клубе</NavigationButton>
              {user && (user.role === 'admin' || user.role === 'moderator') && (
                <NavigationButton to="/admin" icon={AdminPanelSettings}>Админка</NavigationButton>
              )}
            </Box>

            {/* Right side actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* Theme toggle */}
              <Tooltip title={isDark ? 'Светлая тема' : 'Тёмная тема'}>
                <IconButton color="inherit" onClick={toggleTheme} sx={{ mr: 1 }}>
                  {isDark ? <LightMode /> : <DarkMode />}
                </IconButton>
              </Tooltip>

              {user ? (
                <>
                  <Tooltip title={user.name}>
                    <IconButton
                      color="inherit"
                      onClick={(e) => setAnchorEl(e.currentTarget)}
                      sx={{ gap: 1, pl: 1, pr: 1.5 }}
                    >
                      <Avatar sx={{ width: 36, height: 36 }}>
                        {user.name.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left' }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                          {user.name}
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.7, fontSize: '0.7rem' }}>
                          {user.role}
                        </Typography>
                      </Box>
                    </IconButton>
                  </Tooltip>
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={() => setAnchorEl(null)}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    PaperProps={{ sx: { minWidth: 200, mt: 1 } }}
                  >
                    <MenuItem component={RouterLink} to="/profile" onClick={() => setAnchorEl(null)}>
                      <Person sx={{ mr: 1.5 }} /> Профиль
                    </MenuItem>
                    <MenuItem onClick={() => { logout(); setAnchorEl(null); }}>
                      <Logout sx={{ mr: 1.5 }} /> Выйти
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <>
                  <Button color="inherit" component={RouterLink} to="/login">
                    Вход
                  </Button>
                  <Button variant="contained" component={RouterLink} to="/register">
                    Регистрация
                  </Button>
                </>
              )}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Navigation */}
      <Box sx={{ display: { xs: 'flex', md: 'none' }, overflowX: 'auto', bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="lg" sx={{ px: 0 }}>
          <Stack direction="row" spacing={0.5} sx={{ py: 1 }}>
            <NavigationButton to="/" icon={Announcement}>Анонсы</NavigationButton>
            <NavigationButton to="/events" icon={Event}>События</NavigationButton>
            <NavigationButton to="/calendar" icon={CalendarToday}>Календарь</NavigationButton>
            <NavigationButton to="/poll" icon={Poll}>Голосование</NavigationButton>
            <NavigationButton to="/tables" icon={TableRestaurant}>Столы</NavigationButton>
            <NavigationButton to="/presence" icon={Groups}>Кто в клубе</NavigationButton>
            {user && (user.role === 'admin' || user.role === 'moderator') && (
              <NavigationButton to="/admin" icon={AdminPanelSettings}>Админка</NavigationButton>
            )}
          </Stack>
        </Container>
      </Box>

      {/* Main content */}
      <Box sx={{ flexGrow: 1 }}>
        <Container maxWidth="lg" sx={{ py: 4, px: { xs: 2, sm: 3 } }}>
          <ErrorBoundary>
            <QueryErrorBoundary>
              <Routes>
                <Route path="/" element={<AnnouncementsPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/poll" element={<PollPage />} />
                <Route path="/tables" element={<TablesPage />} />
                <Route path="/presence" element={<PresencePage />} />
                <Route path="/admin" element={user?.role === 'admin' || user?.role === 'moderator' ? <AdminPage /> : <Navigate to="/" />} />
                <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" />} />
                <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/" />} />
                <Route path="/profile" element={user ? <ProfilePage /> : <Navigate to="/login" />} />
              </Routes>
            </QueryErrorBoundary>
          </ErrorBoundary>
        </Container>
      </Box>
    </Box>
  )
}

export default App

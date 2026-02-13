import './App.css'
import { AppBar, Box, IconButton, Toolbar, Typography, useTheme, useMediaQuery } from '@mui/material'
import { Menu as MenuIcon } from '@mui/icons-material'
import { Route, Routes, Link as RouterLink, Navigate } from 'react-router-dom'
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
import { useTheme as useAppTheme } from './context/ThemeContext.jsx'
import { ErrorBoundary } from './components/error-handling/ErrorBoundary.jsx'
import { QueryErrorBoundary } from './components/error-handling/QueryErrorBoundary.jsx'
import Sidebar, { DRAWER_WIDTH, DRAWER_COLLAPSED_WIDTH } from './components/layout/Sidebar.jsx'

function App() {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useAppTheme()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    document.title = 'Roll&Move - Клуб настольных игр'
  }, [])

  // Close sidebar when switching to desktop
  useEffect(() => {
    if (!isMobile) {
      setSidebarOpen(false)
    }
  }, [isMobile])

  const handleLogout = () => {
    logout()
    setSidebarOpen(false)
  }

  const mainContentMargin = isMobile
    ? 0
    : sidebarCollapsed
      ? DRAWER_COLLAPSED_WIDTH
      : DRAWER_WIDTH

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile AppBar with hamburger menu */}
      {isMobile && (
        <AppBar position="fixed" elevation={0}>
          <Toolbar>
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setSidebarOpen(true)}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Box
              component={RouterLink}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mr: 1,
                }}
              >
                <Typography variant="body1" sx={{ color: 'white', fontWeight: 700 }}>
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
          </Toolbar>
        </AppBar>
      )}

      {/* Sidebar */}
      <Sidebar
        user={user}
        open={sidebarOpen}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onLogout={handleLogout}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          ml: `${mainContentMargin}px`,
          width: `calc(100% - ${mainContentMargin}px)`,
          transition: theme.transitions.create(['margin', 'width'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Spacer for mobile AppBar */}
        {isMobile && <Toolbar />}

        <Box sx={{ flexGrow: 1, py: 4, px: { xs: 2, sm: 3 } }}>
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
        </Box>
      </Box>
    </Box>
  )
}

export default App

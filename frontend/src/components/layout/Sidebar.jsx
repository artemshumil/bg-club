import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Divider,
  Avatar,
  Tooltip,
  useTheme,
  useMediaQuery,
} from '@mui/material'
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
  ChevronLeft,
  Menu as MenuIcon,
} from '@mui/icons-material'
import { Link as RouterLink, useLocation } from 'react-router-dom'

const DRAWER_WIDTH = 240
const DRAWER_COLLAPSED_WIDTH = 72

const navItems = [
  { to: '/', icon: Announcement, label: 'Анонсы' },
  { to: '/events', icon: Event, label: 'События' },
  { to: '/calendar', icon: CalendarToday, label: 'Календарь' },
  { to: '/poll', icon: Poll, label: 'Голосование' },
  { to: '/tables', icon: TableRestaurant, label: 'Столы' },
  { to: '/presence', icon: Groups, label: 'Кто в клубе' },
]

export default function Sidebar({
  user,
  open,
  collapsed,
  onToggle,
  onCollapse,
  onLogout,
  isDark,
  onToggleTheme,
}) {
  const theme = useTheme()
  const location = useLocation()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const drawerWidth = collapsed ? DRAWER_COLLAPSED_WIDTH : DRAWER_WIDTH

  const handleNavClick = () => {
    if (isMobile) {
      onToggle()
    }
  }

  const drawerContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: collapsed && !isMobile ? DRAWER_COLLAPSED_WIDTH : DRAWER_WIDTH,
        transition: theme.transitions.create('width', {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
      }}
    >
      {/* Header with logo */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
          p: 2,
          gap: 1,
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
            flexShrink: 0,
          }}
        >
          <Typography variant="h6" sx={{ color: 'white', fontWeight: 700 }}>
            R
          </Typography>
        </Box>
        {(!collapsed || isMobile) && (
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              whiteSpace: 'nowrap',
            }}
          >
            Roll&Move
          </Typography>
        )}
      </Box>

      <Divider />

      {/* Navigation items */}
      <List sx={{ flex: 1, px: 1, py: 2 }}>
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to
          return (
            <ListItem key={to} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={RouterLink}
                to={to}
                onClick={handleNavClick}
                sx={{
                  minHeight: 48,
                  justifyContent: collapsed && !isMobile ? 'center' : 'initial',
                  px: 2.5,
                  borderRadius: 2,
                  backgroundColor: isActive ? 'primary.main' : 'transparent',
                  '&:hover': {
                    backgroundColor: isActive
                      ? 'primary.dark'
                      : 'rgba(139, 92, 246, 0.1)',
                  },
                  color: isActive ? 'white' : 'inherit',
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: collapsed && !isMobile ? 0 : 3,
                    justifyContent: 'center',
                    color: isActive ? 'white' : 'inherit',
                  }}
                >
                  <Icon />
                </ListItemIcon>
                {(!collapsed || isMobile) && (
                  <ListItemText
                    primary={label}
                    primaryTypographyProps={{
                      fontWeight: isActive ? 600 : 400,
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          )
        })}

        {/* Admin section */}
        {user && (user.role === 'admin' || user.role === 'moderator') && (
          <>
            <Divider sx={{ my: 1 }} />
            <ListItem disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={RouterLink}
                to="/admin"
                onClick={handleNavClick}
                sx={{
                  minHeight: 48,
                  justifyContent: collapsed && !isMobile ? 'center' : 'initial',
                  px: 2.5,
                  borderRadius: 2,
                  backgroundColor:
                    location.pathname === '/admin' ? 'primary.main' : 'transparent',
                  '&:hover': {
                    backgroundColor:
                      location.pathname === '/admin'
                        ? 'primary.dark'
                        : 'rgba(139, 92, 246, 0.1)',
                  },
                  color: location.pathname === '/admin' ? 'white' : 'inherit',
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: collapsed && !isMobile ? 0 : 3,
                    justifyContent: 'center',
                    color: location.pathname === '/admin' ? 'white' : 'inherit',
                  }}
                >
                  <AdminPanelSettings />
                </ListItemIcon>
                {(!collapsed || isMobile) && (
                  <ListItemText
                    primary="Админка"
                    primaryTypographyProps={{
                      fontWeight: location.pathname === '/admin' ? 600 : 400,
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          </>
        )}
      </List>

      <Divider />

      {/* Bottom section */}
      <Box sx={{ p: 1 }}>
        {/* Theme toggle */}
        <Tooltip title={isDark ? 'Светлая тема' : 'Тёмная тема'} placement="right">
          <ListItemButton
            onClick={onToggleTheme}
            sx={{
              minHeight: 48,
              justifyContent: collapsed && !isMobile ? 'center' : 'initial',
              px: 2.5,
              borderRadius: 2,
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 0,
                mr: collapsed && !isMobile ? 0 : 3,
                justifyContent: 'center',
              }}
            >
              {isDark ? <LightMode /> : <DarkMode />}
            </ListItemIcon>
            {(!collapsed || isMobile) && <ListItemText primary={isDark ? 'Светлая тема' : 'Тёмная тема'} />}
          </ListItemButton>
        </Tooltip>

        {/* User section */}
        {user ? (
          <>
            <ListItemButton
              component={RouterLink}
              to="/profile"
              onClick={handleNavClick}
              sx={{
                minHeight: 48,
                justifyContent: collapsed && !isMobile ? 'center' : 'initial',
                px: 2.5,
                borderRadius: 2,
                mt: 0.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: collapsed && !isMobile ? 0 : 3,
                  justifyContent: 'center',
                }}
              >
                <Avatar sx={{ width: 32, height: 32, fontSize: '0.875rem' }}>
                  {user.name.charAt(0).toUpperCase()}
                </Avatar>
              </ListItemIcon>
              {(!collapsed || isMobile) && (
                <ListItemText
                  primary={user.name}
                  secondary={user.role}
                  primaryTypographyProps={{ fontWeight: 600 }}
                  secondaryTypographyProps={{ fontSize: '0.7rem' }}
                />
              )}
            </ListItemButton>
            <Tooltip title="Выйти" placement="right">
              <ListItemButton
                onClick={onLogout}
                sx={{
                  minHeight: 48,
                  justifyContent: collapsed && !isMobile ? 'center' : 'initial',
                  px: 2.5,
                  borderRadius: 2,
                  color: 'error.main',
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: collapsed && !isMobile ? 0 : 3,
                    justifyContent: 'center',
                    color: 'error.main',
                  }}
                >
                  <Logout />
                </ListItemIcon>
                {(!collapsed || isMobile) && <ListItemText primary="Выйти" />}
              </ListItemButton>
            </Tooltip>
          </>
        ) : (
          (!collapsed || isMobile) && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
              <ListItemButton
                component={RouterLink}
                to="/login"
                onClick={handleNavClick}
                sx={{ borderRadius: 2, justifyContent: 'center' }}
              >
                <ListItemText primary="Вход" primaryTypographyProps={{ textAlign: 'center' }} />
              </ListItemButton>
              <ListItemButton
                component={RouterLink}
                to="/register"
                onClick={handleNavClick}
                sx={{
                  borderRadius: 2,
                  bgcolor: 'primary.main',
                  color: 'white',
                  justifyContent: 'center',
                  '&:hover': { bgcolor: 'primary.dark' },
                }}
              >
                <ListItemText primary="Регистрация" primaryTypographyProps={{ textAlign: 'center' }} />
              </ListItemButton>
            </Box>
          )
        )}

        {/* Collapse button - desktop only */}
        {!isMobile && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
            <IconButton onClick={onCollapse} size="small">
              <ChevronLeft
                sx={{
                  transform: collapsed ? 'rotate(180deg)' : 'none',
                  transition: theme.transitions.create('transform'),
                }}
              />
            </IconButton>
          </Box>
        )}
      </Box>
    </Box>
  )

  // Mobile: temporary drawer
  if (isMobile) {
    return (
      <Drawer
        anchor="left"
        open={open}
        onClose={onToggle}
        ModalProps={{ keepMounted: true }}
        PaperProps={{
          sx: {
            width: DRAWER_WIDTH,
            bgcolor: 'background.paper',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    )
  }

  // Desktop: permanent drawer
  return (
    <Drawer
      variant="permanent"
      PaperProps={{
        sx: {
          width: drawerWidth,
          bgcolor: 'background.paper',
          borderRight: 1,
          borderColor: 'divider',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflowX: 'hidden',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  )
}

export { DRAWER_WIDTH, DRAWER_COLLAPSED_WIDTH }

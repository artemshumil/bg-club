import { Box, Skeleton, Stack, Typography } from '@mui/material'
import PropTypes from 'prop-types'

/**
 * PageLoader - Full-page loading skeleton with pulsing logo
 * Used for initial page loads or full-content refreshes
 */
export function PageLoader({ message = 'Загрузка...' }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        py: 4,
      }}
    >
      <Stack spacing={3} alignItems="center" sx={{ width: '100%', maxWidth: 400 }}>
        {/* Logo/branding skeleton */}
        <Skeleton
          variant="circular"
          width={80}
          height={80}
          sx={{
            bgcolor: 'text.primary',
            opacity: 0.1,
            animation: 'pulse 2s ease-in-out infinite',
            '@keyframes pulse': {
              '0%, 100%': { opacity: 0.1 },
              '50%': { opacity: 0.3 },
            },
          }}
        />

        {/* Message */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            animation: 'pulse 2s ease-in-out infinite',
            '@keyframes pulse': {
              '0%, 100%': { opacity: 0.5 },
              '50%': { opacity: 1 },
            },
          }}
        >
          {message}
        </Typography>

        {/* Content skeleton lines */}
        <Stack spacing={2} sx={{ width: '100%' }}>
          <Skeleton variant="text" width="100%" height={40} />
          <Skeleton variant="text" width="90%" height={40} />
          <Skeleton variant="text" width="95%" height={40} />
        </Stack>
      </Stack>
    </Box>
  )
}

PageLoader.propTypes = {
  message: PropTypes.string,
}

import { Box, Button, Stack, Typography, alpha, useTheme } from '@mui/material'
import PropTypes from 'prop-types'

/**
 * EmptyState - Consistent empty state display
 * Shows when there's no data to display
 */
export function EmptyState({ icon, title, description, action }) {
  const theme = useTheme()

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '300px',
        py: 6,
        textAlign: 'center',
      }}
    >
      <Stack spacing={3} alignItems="center" sx={{ maxWidth: 400 }}>
        {/* Icon */}
        {icon && (
          <Box
            sx={{
              fontSize: 64,
              color: 'text.secondary',
              opacity: 0.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        )}

        {/* Title */}
        {title && (
          <Typography variant="h6" color="text.primary">
            {title}
          </Typography>
        )}

        {/* Description */}
        {description && (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        )}

        {/* Action button */}
        {action && action}
      </Stack>
    </Box>
  )
}

EmptyState.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.string,
  description: PropTypes.string,
  action: PropTypes.node,
}

import { Box, Stack, Typography } from '@mui/material'
import PropTypes from 'prop-types'

/**
 * PageHeader - Standardized page header component
 * Replaces the repeated <Box className="page-header"> pattern
 */
export function PageHeader({ title, icon, action, meta, subtitle }) {
  return (
    <Box className="page-header" sx={{ mb: 4 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={2}
      >
        {/* Title section with icon and optional meta */}
        <Stack direction="row" alignItems="center" spacing={2} sx={{ flex: 1 }}>
          {icon && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {icon}
            </Box>
          )}
          <Stack spacing={0.5}>
            <Typography variant="h4" component="h1">
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Stack>
          {meta && <Box sx={{ ml: 'auto' }}>{meta}</Box>}
        </Stack>

        {/* Action button */}
        {action && <Box>{action}</Box>}
      </Stack>
    </Box>
  )
}

PageHeader.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.node,
  action: PropTypes.node,
  meta: PropTypes.node,
  subtitle: PropTypes.string,
}

import { Alert, Box, Button, Stack, Typography } from '@mui/material'
import PropTypes from 'prop-types'

/**
 * ErrorState - Error display with retry option
 * Shows when an error occurs
 */
export function ErrorState({ title, message, onRetry, action }) {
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
      <Stack spacing={3} alignItems="center" sx={{ maxWidth: 500 }}>
        {/* Error alert */}
        <Alert severity="error" sx={{ width: '100%' }}>
          {title || 'Произошла ошибка'}
        </Alert>

        {/* Message */}
        {message && (
          <Typography variant="body2" color="text.secondary">
            {message}
          </Typography>
        )}

        {/* Actions */}
        <Stack direction="row" spacing={2}>
          {onRetry && (
            <Button variant="contained" onClick={onRetry} color="primary">
              Попробовать снова
            </Button>
          )}
          {action}
        </Stack>
      </Stack>
    </Box>
  )
}

ErrorState.propTypes = {
  title: PropTypes.string,
  message: PropTypes.string,
  onRetry: PropTypes.func,
  action: PropTypes.node,
}

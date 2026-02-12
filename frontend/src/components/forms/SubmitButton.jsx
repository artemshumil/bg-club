import { Button, CircularProgress } from '@mui/material'
import Box from '@mui/material/Box'
import PropTypes from 'prop-types'

/**
 * SubmitButton - Submit button with loading state
 * Automatically disables during form submission
 */
export function SubmitButton({
  children = 'Отправить',
  fullWidth = true,
  loading = false,
  disabled = false,
  variant = 'contained',
  color = 'primary',
  ...props
}) {
  return (
    <Button
      type="submit"
      fullWidth={fullWidth}
      variant={variant}
      color={color}
      disabled={disabled || loading}
      sx={{ position: 'relative', ...props.sx }}
      {...props}
    >
      {loading && (
        <Box
          sx={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <CircularProgress size={24} color="inherit" />
        </Box>
      )}
      <span style={{ opacity: loading ? 0 : 1 }}>{children}</span>
    </Button>
  )
}

SubmitButton.propTypes = {
  children: PropTypes.node,
  fullWidth: PropTypes.bool,
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  variant: PropTypes.string,
  color: PropTypes.string,
}

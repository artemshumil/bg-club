import { Component } from 'react'
import { Alert, Box, Button, Stack, Typography } from '@mui/material'
import PropTypes from 'prop-types'

/**
 * FallbackComponent - Default error UI for ErrorBoundary
 */
function FallbackComponent({ error, resetErrorBoundary }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        py: 4,
        px: 2,
      }}
    >
      <Stack spacing={3} alignItems="center" sx={{ maxWidth: 600 }}>
        <Alert severity="error" sx={{ width: '100%' }}>
          <Typography variant="h6">Что-то пошло не так</Typography>
        </Alert>

        <Typography variant="body1" color="text.secondary" textAlign="center">
          Произошла непредвиденная ошибка. Попробуйте перезагрузить страницу.
        </Typography>

        {process.env.NODE_ENV === 'development' && error && (
          <Box
            sx={{
              p: 2,
              bgcolor: 'error.dark',
              color: 'error.contrastText',
              borderRadius: 1,
              maxWidth: '100%',
              overflow: 'auto',
              fontSize: '0.75rem',
            }}
          >
            <Typography variant="caption" component="pre">
              {error.message}
              {'\n'}
              {error.stack}
            </Typography>
          </Box>
        )}

        <Stack direction="row" spacing={2}>
          <Button variant="contained" onClick={resetErrorBoundary}>
            Попробовать снова
          </Button>
          <Button variant="outlined" onClick={() => window.location.reload()}>
            Перезагрузить страницу
          </Button>
        </Stack>
      </Stack>
    </Box>
  )
}

FallbackComponent.propTypes = {
  error: PropTypes.object,
  resetErrorBoundary: PropTypes.func.isRequired,
}

/**
 * ErrorBoundary - Catches React component errors
 * Wrap route segments or individual components
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)

    // Call onError callback if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
  }

  resetErrorBoundary = () => {
    const { onReset } = this.props
    onReset?.()
    this.setState({ hasError: false, error: null })
  }

  render() {
    const { hasError, error } = this.state
    const { children, Fallback } = this.props

    if (hasError) {
      const fallbackProps = {
        error,
        resetErrorBoundary: this.resetErrorBoundary,
      }

      if (Fallback) {
        return <Fallback {...fallbackProps} />
      }

      return <FallbackComponent {...fallbackProps} />
    }

    return children
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
  Fallback: PropTypes.elementType,
  onError: PropTypes.func,
  onReset: PropTypes.func,
}

ErrorBoundary.defaultProps = {
  onReset: () => window.location.reload(),
}

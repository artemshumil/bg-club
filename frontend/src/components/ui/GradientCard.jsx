import { Box, Card, CardActions, CardContent } from '@mui/material'
import PropTypes from 'prop-types'

/**
 * GradientCard - Card with optional gradient accent bar
 * Standardizes card layout across the application
 */
export function GradientCard({
  title,
  icon,
  children,
  actions,
  accentTop = false,
  accentColor = 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
  ...props
}) {
  return (
    <Card
      {...props}
      sx={{
        position: 'relative',
        ...(accentTop && {
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: accentColor,
            borderRadius: '12px 12px 0 0',
          },
        }),
        ...props.sx,
      }}
    >
      {(title || icon) && (
        <CardContent>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              mb: title && children ? 2 : 0,
            }}
          >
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
            {title && (
              <Box
                component="h2"
                sx={{
                  m: 0,
                  fontSize: '1.25rem',
                  fontWeight: 600,
                }}
              >
                {title}
              </Box>
            )}
          </Box>
        </CardContent>
      )}

      {children && <CardContent>{children}</CardContent>}

      {actions && <CardActions>{actions}</CardActions>}
    </Card>
  )
}

GradientCard.propTypes = {
  title: PropTypes.string,
  icon: PropTypes.node,
  children: PropTypes.node,
  actions: PropTypes.node,
  accentTop: PropTypes.bool,
  accentColor: PropTypes.string,
}

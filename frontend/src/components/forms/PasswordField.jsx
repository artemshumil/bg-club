import { IconButton, InputAdornment, TextField } from '@mui/material'
import { useState } from 'react'
import { Visibility, VisibilityOff } from '@mui/icons-material'
import PropTypes from 'prop-types'
import { useFormField } from './Form'

/**
 * PasswordField - Password input with toggle visibility
 * Integrates with Form context for validation
 */
export function PasswordField({
  name,
  label = 'Пароль',
  required = false,
  showStrengthIndicator = false,
  ...props
}) {
  const { error, hasError, ...fieldProps } = useFormField(name)
  const [showPassword, setShowPassword] = useState(false)

  const handleClickShowPassword = () => {
    setShowPassword((show) => !show)
  }

  const handleMouseDownPassword = (event) => {
    event.preventDefault()
  }

  return (
    <TextField
      name={name}
      label={label}
      type={showPassword ? 'text' : 'password'}
      required={required}
      error={hasError}
      helperText={hasError ? error : props.helperText}
      inputRef={fieldProps.ref}
      onChange={(e) => {
        fieldProps.onChange(e)
        props.onChange?.(e)
      }}
      onBlur={(e) => {
        fieldProps.onBlur(e)
        props.onBlur?.(e)
      }}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              aria-label="toggle password visibility"
              onClick={handleClickShowPassword}
              onMouseDown={handleMouseDownPassword}
              edge="end"
              tabIndex={-1}
            >
              {showPassword ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        ),
      }}
      {...props}
    />
  )
}

PasswordField.displayName = 'PasswordField'

PasswordField.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string,
  required: PropTypes.bool,
  showStrengthIndicator: PropTypes.bool,
  helperText: PropTypes.string,
  onChange: PropTypes.func,
  onBlur: PropTypes.func,
}

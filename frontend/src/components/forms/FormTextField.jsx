import { TextField } from '@mui/material'
import PropTypes from 'prop-types'
import { useFormField } from './Form'

/**
 * FormTextField - Text input with validation
 * Integrates with Form context for validation and error display
 */
export function FormTextField({ name, label, type = 'text', required = false, ...props }) {
  const { error, hasError, ...fieldProps } = useFormField(name)

  return (
    <TextField
      name={name}
      label={label}
      type={type}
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
      {...props}
    />
  )
}

FormTextField.displayName = 'FormTextField'

FormTextField.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string,
  type: PropTypes.string,
  required: PropTypes.bool,
  helperText: PropTypes.string,
  onChange: PropTypes.func,
  onBlur: PropTypes.func,
}

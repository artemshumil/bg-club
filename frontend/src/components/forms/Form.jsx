import { createContext, useContext, forwardRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import PropTypes from 'prop-types'

const FormContext = createContext()

/**
 * Form - Wrapper component with validation context
 * Provides form state and validation to child inputs
 */
export const Form = ({ schema, defaultValues, onSubmit, children, ...props }, ref) => {
  const methods = useForm({
    resolver: schema ? zodResolver(schema) : undefined,
    defaultValues,
  })

  const handleSubmit = methods.handleSubmit(
    async (data) => {
      try {
        await onSubmit(data, methods)
      } catch (error) {
        // Let individual components handle errors
        console.error('Form submission error:', error)
      }
    },
    (errors) => {
      // Validation errors - react-hook-form handles these
      console.error('Validation errors:', errors)
    }
  )

  return (
    <FormContext.Provider value={methods}>
      <form ref={ref} onSubmit={handleSubmit} noValidate {...props}>
        {typeof children === 'function' ? children(methods) : children}
      </form>
    </FormContext.Provider>
  )
}

const FormForwardRef = forwardRef(Form)
FormForwardRef.displayName = 'Form'

export default FormForwardRef

Form.propTypes = {
  schema: PropTypes.object,
  defaultValues: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  children: PropTypes.oneOfType([PropTypes.func, PropTypes.node]).isRequired,
}

/**
 * useFormField - Hook to access form context
 * Used by child input components
 */
export function useFormField(name) {
  const context = useContext(FormContext)

  if (!context) {
    throw new Error('useFormField must be used within a Form component')
  }

  const {
    register,
    formState: { errors },
    getValues,
    setValue,
    trigger,
  } = context

  const error = errors[name]?.message
  const fieldRegister = register(name)

  return {
    ...fieldRegister,
    error,
    hasError: !!error,
    value: getValues(name),
    setValue,
    trigger,
  }
}

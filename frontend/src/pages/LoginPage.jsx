import { useState, useEffect } from 'react'
import { Box, Stack, Typography, Alert } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Form, { useFormField } from '../components/forms/Form.jsx'
import { FormTextField } from '../components/forms/FormTextField.jsx'
import { PasswordField } from '../components/forms/PasswordField.jsx'
import { SubmitButton } from '../components/forms/SubmitButton.jsx'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().min(1, 'Email обязателен').email('Некорректный email'),
  password: z.string().min(1, 'Пароль обязателен'),
})

export default function LoginPage() {
  const { login } = useAuth()

  useEffect(() => {
    document.title = 'Вход - Roll&Move'
  }, [])
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [pendingInfo, setPendingInfo] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (data) => {
    setError('')
    setPendingInfo(null)
    setIsSubmitting(true)

    try {
      await login(data.email, data.password)
      navigate('/')
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Ошибка входа. Проверьте email и пароль.'
      const status = err.response?.data?.status

      if (status === 'pending') {
        setPendingInfo(errorMsg)
      } else if (status === 'rejected') {
        setError(errorMsg + ' Ваша регистрация была отклонена администратором.')
      } else {
        setError(errorMsg)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Box sx={{ maxWidth: 400 }}>
      <Stack spacing={3}>
        <Typography variant="h5">Вход</Typography>

        {error && (
          <Alert severity="error" onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {pendingInfo && (
          <Alert severity="warning" onClose={() => setPendingInfo(null)}>
            {pendingInfo}. Ожидайте подтверждения регистрации администратором.
          </Alert>
        )}

        <Form schema={loginSchema} onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <FormTextField
              name="email"
              label="Email"
              type="email"
              required
              fullWidth
              autoComplete="email"
            />

            <PasswordField
              name="password"
              label="Пароль"
              required
              fullWidth
              autoComplete="current-password"
            />

            <SubmitButton loading={isSubmitting}>Войти</SubmitButton>
          </Stack>
        </Form>
      </Stack>
    </Box>
  )
}

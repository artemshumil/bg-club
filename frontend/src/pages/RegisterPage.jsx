import { useState, useEffect } from 'react'
import { Box, Stack, Typography, Alert, AlertTitle } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import api from '../api/client.js'
import Form from '../components/forms/Form.jsx'
import { FormTextField } from '../components/forms/FormTextField.jsx'
import { PasswordField } from '../components/forms/PasswordField.jsx'
import { SubmitButton } from '../components/forms/SubmitButton.jsx'
import { z } from 'zod'

const registerSchema = z
  .object({
    name: z.string().min(1, 'Имя обязательно').min(2, 'Имя должно содержать минимум 2 символа'),
    email: z.string().min(1, 'Email обязателен').email('Некорректный email'),
    password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
  })
  .refine((data) => !data.email || data.email.includes('@'), {
    message: 'Некорректный email',
    path: ['email'],
  })

export default function RegisterPage() {
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Регистрация - Roll&Move'
  }, [])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (data) => {
    setError('')
    setIsSubmitting(true)

    try {
      const res = await api.post('/auth/register', {
        name: data.name,
        email: data.email,
        password: data.password,
      })

      // Check if user status is pending (default for new users)
      if (res.data.user.status === 'pending') {
        setSuccess(true)
        // Redirect to login after 4 seconds
        setTimeout(() => {
          navigate('/login')
        }, 4000)
      } else {
        // Admin or auto-approved user - log them in
        localStorage.setItem('token', res.data.token)
        navigate('/')
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка регистрации. Попробуйте снова.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (success) {
    return (
      <Box sx={{ maxWidth: 400 }}>
        <Alert severity="success">
          <AlertTitle>Регистрация успешна!</AlertTitle>
          Ваша заявка отправлена на рассмотрение администратору. Вы сможете войти после подтверждения
          регистрации. Перенаправление на страницу входа...
        </Alert>
      </Box>
    )
  }

  return (
    <Box sx={{ maxWidth: 400 }}>
      <Stack spacing={3}>
        <Typography variant="h5">Регистрация</Typography>

        {error && (
          <Alert severity="error" onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Form schema={registerSchema} onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <FormTextField
              name="name"
              label="Имя"
              required
              fullWidth
              autoComplete="name"
              disabled={isSubmitting}
            />

            <FormTextField
              name="email"
              label="Email"
              type="email"
              required
              fullWidth
              autoComplete="email"
              disabled={isSubmitting}
            />

            <PasswordField
              name="password"
              label="Пароль"
              required
              helperText="Минимум 6 символов"
              fullWidth
              autoComplete="new-password"
              disabled={isSubmitting}
            />

            <SubmitButton loading={isSubmitting}>Создать аккаунт</SubmitButton>
          </Stack>
        </Form>
      </Stack>
    </Box>
  )
}

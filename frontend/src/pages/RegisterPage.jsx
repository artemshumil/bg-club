import { useState } from 'react';
import { Box, Button, Stack, TextField, Typography, Alert, AlertTitle } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import api from '../api/client.js'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setError('')
    try {
      const res = await api.post('/auth/register', {
        name: f.get('name'),
        email: f.get('email'),
        password: f.get('password')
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
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 400 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Регистрация</Typography>
        {error && (
          <Alert severity="error" onClose={() => setError('')}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success">
            <AlertTitle>Регистрация успешна!</AlertTitle>
            Ваша заявка отправлена на рассмотрение администратору. Вы сможете войти после подтверждения регистрации.
          </Alert>
        )}
        <TextField name="name" label="Имя" required fullWidth disabled={success} />
        <TextField name="email" label="Email" type="email" required fullWidth disabled={success} />
        <TextField name="password" label="Пароль" type="password" required helperText="Минимум 6 символов" fullWidth disabled={success} />
        <Button type="submit" variant="contained" fullWidth disabled={success}>Создать аккаунт</Button>
      </Stack>
    </Box>
  )
}



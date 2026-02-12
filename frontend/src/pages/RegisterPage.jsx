import { useState } from 'react';
import { Box, Button, Stack, TextField, Typography, Alert } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    try {
      await register(f.get('name'), f.get('email'), f.get('password'))
      navigate('/')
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
        <TextField name="name" label="Имя" required fullWidth />
        <TextField name="email" label="Email" type="email" required fullWidth />
        <TextField name="password" label="Пароль" type="password" required helperText="Минимум 6 символов" fullWidth />
        <Button type="submit" variant="contained" fullWidth>Создать аккаунт</Button>
      </Stack>
    </Box>
  )
}



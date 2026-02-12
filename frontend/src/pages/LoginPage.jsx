import { useState } from 'react';
import { Box, Button, Stack, TextField, Typography, Alert } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    try {
      await login(f.get('email'), f.get('password'))
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка входа. Проверьте email и пароль.')
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 400 }}>
      <Stack spacing={2}>
        <Typography variant="h5">Вход</Typography>
        {error && (
          <Alert severity="error" onClose={() => setError('')}>
            {error}
          </Alert>
        )}
        <TextField name="email" label="Email" type="email" required fullWidth />
        <TextField name="password" label="Пароль" type="password" required fullWidth />
        <Button type="submit" variant="contained" fullWidth>Войти</Button>
      </Stack>
    </Box>
  )
}



import { useState } from 'react';
import { Box, Button, Stack, TextField, Typography, Alert } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [pendingInfo, setPendingInfo] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setError('')
    setPendingInfo(null)
    try {
      await login(f.get('email'), f.get('password'))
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
        {pendingInfo && (
          <Alert severity="warning" onClose={() => setPendingInfo(null)}>
            {pendingInfo}. Ожидайте подтверждения регистрации администратором.
          </Alert>
        )}
        <TextField name="email" label="Email" type="email" required fullWidth />
        <TextField name="password" label="Пароль" type="password" required fullWidth />
        <Button type="submit" variant="contained" fullWidth>Войти</Button>
      </Stack>
    </Box>
  )
}



import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Avatar, Box, Button, Card, CardContent, Chip, Divider, Stack, Typography, Paper } from '@mui/material'
import { Groups, Login, Logout, AccessTimeFilled } from '@mui/icons-material'
import api from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function PresencePage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const { data } = useQuery({ queryKey: ['presence'], queryFn: async () => (await api.get('/presence')).data })

  const checkin = useMutation({
    mutationFn: async () => (await api.post('/presence/checkin')).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['presence'] }),
  })
  const checkout = useMutation({
    mutationFn: async () => (await api.post('/presence/checkout')).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['presence'] }),
  })

  return (
    <Stack spacing={3}>
      {/* Header with actions */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Box className="page-header">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Groups color="primary" />
                <Typography variant="h5">Кто в клубе</Typography>
              </Box>
              {user && (
                <Chip
                  label={`${data?.length || 0} человек`}
                  color="primary"
                  sx={{ fontWeight: 600, px: 1, py: 0.5 }}
                />
              )}
            </Box>

            {user && (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  variant="contained"
                  startIcon={<Login />}
                  onClick={() => checkin.mutate()}
                  disabled={checkin.isPending}
                  sx={{ borderRadius: 2, py: 1.5 }}
                >
                  Чекин
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Logout />}
                  onClick={() => checkout.mutate()}
                  disabled={checkout.isPending}
                  sx={{ borderRadius: 2, py: 1.5 }}
                >
                  Чекаут
                </Button>
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Present users */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
            Сейчас в клубе
          </Typography>

          {data && data.length > 0 ? (
            <Box className="cards-grid">
              {data.map((p) => (
                <Paper
                  key={p.user_id}
                  sx={{
                    p: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    borderRadius: 2,
                    bgcolor: 'background.paper',
                  }}
                >
                  <Avatar sx={{ bgcolor: 'success.main' }}>
                    {p.name.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {p.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                      <AccessTimeFilled fontSize="small" sx={{ fontSize: 12, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(p.checked_in_at).toLocaleTimeString('ru-RU', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip
                    label="Онлайн"
                    size="small"
                    color="success"
                    sx={{ borderRadius: 1 }}
                  />
                </Paper>
              ))}
            </Box>
          ) : (
            <Box
              sx={{
                textAlign: 'center',
                py: 6,
              }}
            >
              <Groups sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                Пока никого нет в клубе
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Будь первым! Сделай чекин
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Stack>
  )
}



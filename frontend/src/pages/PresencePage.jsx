import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
  Paper,
} from '@mui/material'
import { Groups, Login, Logout, AccessTimeFilled } from '@mui/icons-material'
import api from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { EmptyState } from '../components/feedback/EmptyState.jsx'
import { CardLoader } from '../components/feedback/CardLoader.jsx'

export default function PresencePage() {
  const { user } = useAuth()

  useEffect(() => {
    document.title = 'Кто в клубе - Roll&Move'
  }, [])
  const qc = useQueryClient()
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['presence'],
    queryFn: async () => (await api.get('/presence')).data,
  })

  const checkin = useMutation({
    mutationFn: async () => (await api.post('/presence/checkin')).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['presence'] }),
  })

  const checkout = useMutation({
    mutationFn: async () => (await api.post('/presence/checkout')).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['presence'] }),
  })

  if (isLoading) {
    return (
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <PageHeader title="Кто в клубе" icon={<Groups color="primary" />} />
          </CardContent>
        </Card>
        <CardLoader count={3} height={100} />
      </Stack>
    )
  }

  if (isError) {
    return (
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <PageHeader title="Кто в клубе" icon={<Groups color="primary" />} />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <EmptyState
              icon={<Groups sx={{ fontSize: 64 }} />}
              title="Ошибка загрузки"
              description={error?.message || 'Не удалось загрузить список присутствующих'}
              action={
                <Button variant="contained" onClick={() => refetch()}>
                  Попробовать снова
                </Button>
              }
            />
          </CardContent>
        </Card>
      </Stack>
    )
  }

  return (
    <Stack spacing={3}>
      {/* Header with actions */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <PageHeader
              title="Кто в клубе"
              icon={<Groups color="primary" />}
              meta={
                user && (
                  <Chip
                    label={`${data?.length || 0} человек`}
                    color="primary"
                    sx={{ fontWeight: 600, px: 1, py: 0.5 }}
                  />
                )
              }
            />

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
                  <Avatar sx={{ bgcolor: 'success.main' }}>{p.name.charAt(0).toUpperCase()}</Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {p.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                      <AccessTimeFilled
                        fontSize="small"
                        sx={{ fontSize: 12, color: 'text.secondary' }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(p.checked_in_at).toLocaleTimeString('ru-RU', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip label="Онлайн" size="small" color="success" sx={{ borderRadius: 1 }} />
                </Paper>
              ))}
            </Box>
          ) : (
            <EmptyState
              icon={<Groups sx={{ fontSize: 64 }} />}
              title="Пока никого нет в клубе"
              description="Будь первым! Сделай чекин"
            />
          )}
        </CardContent>
      </Card>
    </Stack>
  )
}

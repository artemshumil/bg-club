import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { Event, EventAvailable, EventBusy, CalendarToday } from '@mui/icons-material'
import api from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { CardLoader } from '../components/feedback/CardLoader.jsx'
import { EmptyState } from '../components/feedback/EmptyState.jsx'

export default function EventsPage() {
  const { user } = useAuth()

  useEffect(() => {
    document.title = 'События - Roll&Move'
  }, [])
  const qc = useQueryClient()
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['events'],
    queryFn: async () => (await api.get('/events')).data,
  })

  const createEvent = useMutation({
    mutationFn: async (payload) => (await api.post('/events', payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['events'] }),
  })

  const register = useMutation({
    mutationFn: async (id) => (await api.post(`/events/${id}/register`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['events'] }),
  })

  const unregister = useMutation({
    mutationFn: async (id) => (await api.post(`/events/${id}/unregister`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['events'] }),
  })

  const handleCreate = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    createEvent.mutate({
      title: f.get('title'),
      description: f.get('description'),
      date: f.get('date'),
      max_attendees: Number(f.get('max_attendees') || 0) || undefined,
    })
    e.currentTarget.reset()
  }

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr)
      return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })
    } catch {
      return dateStr
    }
  }

  if (isLoading) {
    return (
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <PageHeader title="События" icon={<Event color="primary" />} />
          </CardContent>
        </Card>
        <CardLoader count={3} height={250} />
      </Stack>
    )
  }

  if (isError) {
    return (
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <PageHeader title="События" icon={<Event color="primary" />} />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <EmptyState
              icon={<Event sx={{ fontSize: 64 }} />}
              title="Ошибка загрузки"
              description={error?.message || 'Не удалось загрузить события'}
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

  const events = data || []

  return (
    <Stack spacing={3}>
      {/* Header with create form */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <PageHeader title="События" icon={<Event color="primary" />} />

            {user && (
              <Box component="form" onSubmit={handleCreate}>
                <Stack spacing={2}>
                  <TextField
                    name="title"
                    label="Название"
                    required
                    fullWidth
                    disabled={createEvent.isPending}
                  />
                  <TextField
                    name="date"
                    label="Дата/время"
                    type="datetime-local"
                    InputLabelProps={{ shrink: true }}
                    required
                    fullWidth
                    disabled={createEvent.isPending}
                  />
                  <TextField
                    name="max_attendees"
                    label="Максимум участников"
                    type="number"
                    fullWidth
                    disabled={createEvent.isPending}
                  />
                  <TextField
                    name="description"
                    label="Описание"
                    fullWidth
                    multiline
                    minRows={2}
                    disabled={createEvent.isPending}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<Event />}
                    disabled={createEvent.isPending}
                  >
                    Создать событие
                  </Button>
                </Stack>
              </Box>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Events grid or empty state */}
      {events.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Event sx={{ fontSize: 64 }} />}
              title="Нет событий"
              description="Будьте первым - создайте событие!"
              action={
                user && (
                  <Button
                    variant="contained"
                    startIcon={<Event />}
                    onClick={() => window.scrollTo(0, 0)}
                  >
                    Создать событие
                  </Button>
                )
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Box className="cards-grid">
          {events.map((ev) => {
            const progress = ev.max_attendees
              ? Math.min(100, (ev.registered_count / ev.max_attendees) * 100)
              : 0
            const isFull = ev.max_attendees && ev.registered_count >= ev.max_attendees

            return (
              <Card key={ev.id} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  {/* Date badge */}
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      px: 1.5,
                      py: 0.5,
                      borderRadius: 1,
                      bgcolor: 'primary.main',
                      color: 'white',
                      mb: 2,
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    <CalendarToday fontSize="small" />
                    {formatDate(ev.date)}
                  </Box>

                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                    {ev.title}
                  </Typography>

                  {ev.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {ev.description}
                    </Typography>
                  )}

                  {/* Registration progress */}
                  {ev.max_attendees && (
                    <Stack spacing={1} sx={{ mt: 'auto' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" color="text.secondary">
                          Регистрации
                        </Typography>
                        <Chip
                          size="small"
                          label={`${ev.registered_count} / ${ev.max_attendees}`}
                          color={isFull ? 'error' : progress > 75 ? 'warning' : 'success'}
                        />
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={progress}
                        sx={{
                          height: 6,
                          borderRadius: 999,
                          bgcolor: 'action.hover',
                        }}
                      />
                    </Stack>
                  )}
                </CardContent>

                {user && (
                  <CardActions sx={{ px: 2, pb: 2, gap: 1 }}>
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<EventAvailable />}
                      onClick={() => register.mutate(ev.id)}
                      disabled={isFull || register.isPending}
                      sx={{ borderRadius: 2 }}
                    >
                      Пойду
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<EventBusy />}
                      onClick={() => unregister.mutate(ev.id)}
                      disabled={unregister.isPending}
                      sx={{ borderRadius: 2 }}
                    >
                      Отмена
                    </Button>
                  </CardActions>
                )}
              </Card>
            )
          })}
        </Box>
      )}
    </Stack>
  )
}

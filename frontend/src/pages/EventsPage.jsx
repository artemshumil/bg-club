import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Avatar, Box, Button, Card, CardActions, CardContent, Chip, LinearProgress, Stack, TextField, Typography, IconButton, Paper } from '@mui/material'
import { Event, EventAvailable, EventBusy, CalendarToday } from '@mui/icons-material'
import api from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function EventsPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const { data } = useQuery({ queryKey: ['events'], queryFn: async () => (await api.get('/events')).data })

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
    createEvent.mutate({ title: f.get('title'), description: f.get('description'), date: f.get('date'), max_attendees: Number(f.get('max_attendees') || 0) || undefined })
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

  return (
    <Stack spacing={3}>
      {/* Header with create form */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Box className="page-header">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Event color="primary" />
                <Typography variant="h5">События</Typography>
              </Box>
            </Box>
            {user && (
              <Box component="form" onSubmit={handleCreate}>
                <Stack spacing={2}>
                  <TextField name="title" label="Название" required fullWidth />
                  <TextField name="date" label="Дата/время" type="datetime-local" InputLabelProps={{ shrink: true }} required fullWidth />
                  <TextField name="max_attendees" label="Максимум участников" type="number" fullWidth />
                  <TextField name="description" label="Описание" fullWidth multiline minRows={2} />
                  <Button type="submit" variant="contained" startIcon={<Event />}>
                    Создать событие
                  </Button>
                </Stack>
              </Box>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Events grid */}
      <Box className="cards-grid">
        {(data || []).map((ev) => {
          const progress = ev.max_attendees ? Math.min(100, (ev.registered_count / ev.max_attendees) * 100) : 0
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
                    disabled={isFull}
                    sx={{ borderRadius: 2 }}
                  >
                    Пойду
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<EventBusy />}
                    onClick={() => unregister.mutate(ev.id)}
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
    </Stack>
  )
}



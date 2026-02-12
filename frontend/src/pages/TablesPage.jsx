import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Box, Button, Card, CardContent, Divider, Stack, TextField, Typography, Chip, Avatar } from '@mui/material'
import { TableRestaurant, Add, Event as EventIcon } from '@mui/icons-material'
import api from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function TablesPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const { data } = useQuery({ queryKey: ['tables'], queryFn: async () => (await api.get('/tables')).data })

  const createTable = useMutation({
    mutationFn: async (payload) => (await api.post('/tables', payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tables'] }),
  })

  const reserve = useMutation({
    mutationFn: async ({ id, start_time, end_time }) => (await api.post(`/tables/${id}/reservations`, { start_time, end_time })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tables'] }),
  })

  const handleCreate = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    createTable.mutate({ name: f.get('name'), capacity: Number(f.get('capacity')) })
    e.currentTarget.reset()
  }

  const handleReserve = (e, id) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    reserve.mutate({ id, start_time: f.get('start'), end_time: f.get('end') })
    e.currentTarget.reset()
  }

  const tables = data?.tables || []
  const reservations = data?.reservations || []

  return (
    <Stack spacing={3}>
      {/* Header with create form */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Box className="page-header">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TableRestaurant color="primary" />
                <Typography variant="h5">Столы</Typography>
              </Box>
            </Box>
            {user && (
              <Box component="form" onSubmit={handleCreate}>
                <Stack spacing={2}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField name="name" label="Название стола" required fullWidth />
                    <TextField name="capacity" label="Вместимость" type="number" required fullWidth />
                  </Stack>
                  <Button type="submit" variant="contained" startIcon={<Add />}>
                    Добавить стол
                  </Button>
                </Stack>
              </Box>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Tables grid */}
      <Box className="cards-grid">
        {tables.map((t) => {
          const tableReservations = reservations.filter(r => r.table_id === t.id)

          return (
            <Card key={t.id}>
              <CardContent>
                {/* Table header */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      <TableRestaurant />
                    </Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {t.name}
                      </Typography>
                      <Chip
                        size="small"
                        label={`${t.capacity} мест`}
                        color="primary"
                        variant="outlined"
                      />
                    </Box>
                  </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Reservations */}
                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
                    Ближайшие брони:
                  </Typography>
                  {tableReservations.length > 0 ? (
                    <Stack spacing={1}>
                      {tableReservations.map((r) => (
                        <Box
                          key={r.id}
                          sx={{
                            p: 1,
                            borderRadius: 1,
                            bgcolor: 'action.hover',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                          }}
                        >
                          <EventIcon fontSize="small" color="primary" />
                          <Typography variant="body2">
                            {new Date(r.start_time).toLocaleString('ru-RU', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                            {' — '}
                            {new Date(r.end_time).toLocaleString('ru-RU', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      Нет активных броней
                    </Typography>
                  )}
                </Box>

                {/* Reserve form */}
                {user && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box component="form" onSubmit={(e) => handleReserve(e, t.id)}>
                      <Stack spacing={1.5}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          Забронировать:
                        </Typography>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                          <TextField
                            name="start"
                            label="Начало"
                            type="datetime-local"
                            required
                            size="small"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                          />
                          <TextField
                            name="end"
                            label="Конец"
                            type="datetime-local"
                            required
                            size="small"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                          />
                          <Button type="submit" variant="contained" size="small" sx={{ minWidth: 120 }}>
                            Забронировать
                          </Button>
                        </Stack>
                      </Stack>
                    </Box>
                  </>
                )}
              </CardContent>
            </Card>
          )
        })}
      </Box>
    </Stack>
  )
}



import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Stack,
  TextField,
  Typography,
  Chip,
  Avatar,
} from '@mui/material'
import { TableRestaurant, Add, Event as EventIcon } from '@mui/icons-material'
import api from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { CardLoader } from '../components/feedback/CardLoader.jsx'
import { EmptyState } from '../components/feedback/EmptyState.jsx'

export default function TablesPage() {
  const { user } = useAuth()

  useEffect(() => {
    document.title = 'Столы - Roll&Move'
  }, [])
  const qc = useQueryClient()
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['tables'],
    queryFn: async () => (await api.get('/tables')).data,
  })

  const createTable = useMutation({
    mutationFn: async (payload) => (await api.post('/tables', payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tables'] }),
  })

  const reserve = useMutation({
    mutationFn: async ({ id, start_time, end_time }) =>
      (await api.post(`/tables/${id}/reservations`, { start_time, end_time })).data,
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

  if (isLoading) {
    return (
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <PageHeader title="Столы" icon={<TableRestaurant color="primary" />} />
          </CardContent>
        </Card>
        <CardLoader count={3} height={300} />
      </Stack>
    )
  }

  if (isError) {
    return (
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <PageHeader title="Столы" icon={<TableRestaurant color="primary" />} />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <EmptyState
              icon={<TableRestaurant sx={{ fontSize: 64 }} />}
              title="Ошибка загрузки"
              description={error?.message || 'Не удалось загрузить столы'}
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

  const tables = data?.tables || []
  const reservations = data?.reservations || []

  return (
    <Stack spacing={3}>
      {/* Header with create form */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <PageHeader title="Столы" icon={<TableRestaurant color="primary" />} />

            {user && (
              <Box component="form" onSubmit={handleCreate}>
                <Stack spacing={2}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      name="name"
                      label="Название стола"
                      required
                      fullWidth
                      disabled={createTable.isPending}
                    />
                    <TextField
                      name="capacity"
                      label="Вместимость"
                      type="number"
                      required
                      fullWidth
                      disabled={createTable.isPending}
                    />
                  </Stack>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<Add />}
                    disabled={createTable.isPending}
                  >
                    Добавить стол
                  </Button>
                </Stack>
              </Box>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Tables grid or empty state */}
      {tables.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<TableRestaurant sx={{ fontSize: 64 }} />}
              title="Нет столов"
              description="Добавьте первый стол!"
              action={
                user && (
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => window.scrollTo(0, 0)}
                  >
                    Добавить стол
                  </Button>
                )
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Box className="cards-grid">
          {tables.map((t) => {
            const tableReservations = reservations.filter((r) => r.table_id === t.id)

            return (
              <Card key={t.id}>
                <CardContent>
                  {/* Table header */}
                  <Box
                    sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}
                  >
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
                              disabled={reserve.isPending}
                            />
                            <TextField
                              name="end"
                              label="Конец"
                              type="datetime-local"
                              required
                              size="small"
                              fullWidth
                              InputLabelProps={{ shrink: true }}
                              disabled={reserve.isPending}
                            />
                            <Button
                              type="submit"
                              variant="contained"
                              size="small"
                              sx={{ minWidth: 120 }}
                              disabled={reserve.isPending}
                            >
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
      )}
    </Stack>
  )
}

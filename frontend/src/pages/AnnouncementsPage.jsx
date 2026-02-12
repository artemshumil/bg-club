import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  TextField,
  Typography,
  IconButton,
} from '@mui/material'
import { Delete, Announcement as AnnouncementIcon } from '@mui/icons-material'
import api from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { GradientCard } from '../components/ui/GradientCard.jsx'
import { CardLoader } from '../components/feedback/CardLoader.jsx'
import { EmptyState } from '../components/feedback/EmptyState.jsx'

export default function AnnouncementsPage() {
  const { user } = useAuth()

  useEffect(() => {
    document.title = 'Анонсы - Roll&Move'
  }, [])
  const qc = useQueryClient()
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['announcements'],
    queryFn: async () => (await api.get('/announcements')).data,
  })

  const addMutation = useMutation({
    mutationFn: async ({ title, content }) =>
      (await api.post('/announcements', { title, content })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['announcements'] }),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id) => (await api.delete(`/announcements/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['announcements'] }),
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    addMutation.mutate({
      title: formData.get('title'),
      content: formData.get('content'),
    })
    e.currentTarget.reset()
  }

  if (isLoading) {
    return (
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <PageHeader title="Анонсы" icon={<AnnouncementIcon color="primary" />} />
          </CardContent>
        </Card>
        <CardLoader count={3} height={150} />
      </Stack>
    )
  }

  if (isError) {
    return (
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <PageHeader title="Анонсы" icon={<AnnouncementIcon color="primary" />} />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <EmptyState
              icon={<AnnouncementIcon sx={{ fontSize: 64 }} />}
              title="Ошибка загрузки"
              description={error?.message || 'Не удалось загрузить анонсы'}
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

  const announcements = data || []

  return (
    <Stack spacing={3}>
      {/* Header with create form */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <PageHeader title="Анонсы" icon={<AnnouncementIcon color="primary" />} />

            {user && (
              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={2}>
                  <TextField name="title" label="Заголовок" required fullWidth disabled={addMutation.isPending} />
                  <TextField
                    name="content"
                    label="Сообщение"
                    required
                    multiline
                    minRows={3}
                    fullWidth
                    disabled={addMutation.isPending}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<AnnouncementIcon />}
                    disabled={addMutation.isPending}
                  >
                    Опубликовать
                  </Button>
                </Stack>
              </Box>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Announcements list */}
      {announcements.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<AnnouncementIcon sx={{ fontSize: 64 }} />}
              title="Нет анонсов"
              description="Будьте первым - создайте анонс!"
              action={
                user && (
                  <Button
                    variant="contained"
                    startIcon={<AnnouncementIcon />}
                    onClick={() => window.scrollTo(0, 0)}
                  >
                    Создать анонс
                  </Button>
                )
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={2}>
          {announcements.map((a, index) => (
            <Card key={a.id} sx={{ position: 'relative' }}>
              {index === 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 4,
                    background: 'linear-gradient(90deg, #8B5CF6 0%, #EC4899 100%)',
                    borderRadius: '16px 16px 0 0',
                  }}
                />
              )}
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {a.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(a.created_at).toLocaleString('ru-RU', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Typography>
                  </Box>
                  {user && (
                    <IconButton
                      color="error"
                      size="small"
                      onClick={() => deleteMutation.mutate(a.id)}
                      disabled={deleteMutation.isPending}
                      sx={{ bgcolor: 'error.main', '&:hover': { bgcolor: 'error.dark' } }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  )}
                </Stack>
                <Divider sx={{ my: 2 }} />
                <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                  {a.content}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  )
}

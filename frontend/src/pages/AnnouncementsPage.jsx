import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Box, Button, Card, CardContent, Chip, Divider, Stack, TextField, Typography, IconButton, Paper } from '@mui/material'
import { Delete, Announcement as AnnouncementIcon } from '@mui/icons-material'
import api from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function AnnouncementsPage() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const { data } = useQuery({ queryKey: ['announcements'], queryFn: async () => (await api.get('/announcements')).data })

  const addMutation = useMutation({
    mutationFn: async ({ title, content }) => (await api.post('/announcements', { title, content })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['announcements'] }),
  })
  const deleteMutation = useMutation({
    mutationFn: async (id) => (await api.delete(`/announcements/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['announcements'] }),
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    addMutation.mutate({ title: formData.get('title'), content: formData.get('content') })
    e.currentTarget.reset()
  }

  return (
    <Stack spacing={3}>
      {/* Header with create form */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Box className="page-header">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AnnouncementIcon color="primary" />
                <Typography variant="h5">Анонсы</Typography>
              </Box>
            </Box>
            {user && (
              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={2}>
                  <TextField name="title" label="Заголовок" required fullWidth />
                  <TextField name="content" label="Сообщение" required multiline minRows={3} fullWidth />
                  <Button type="submit" variant="contained" startIcon={<AnnouncementIcon />}>
                    Опубликовать
                  </Button>
                </Stack>
              </Box>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Announcements list */}
      <Stack spacing={2}>
        {(data || []).map((a, index) => (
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
    </Stack>
  )
}



import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Box, Button, Card, CardContent, CardActions, Typography, Grid, Alert } from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import api from '../../api/client.js';

export default function AdminContentTab() {
  const queryClient = useQueryClient();

  const { data: announcements = [] } = useQuery({
    queryKey: ['admin', 'announcements'],
    queryFn: async () => (await api.get('/admin/announcements')).data,
  });

  const deleteAnnouncementMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/announcements/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'announcements'] });
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
    },
  });

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>Управление контентом</Typography>
      <Alert severity="info" sx={{ mb: 2 }}>
        Здесь вы можете удалять любой контент в системе
      </Alert>

      <Typography variant="subtitle1" sx={{ mt: 3, mb: 1 }}>Объявления</Typography>
      <Grid container spacing={2}>
        {announcements.map((a) => (
          <Grid item xs={12} md={6} key={a.id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{a.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {new Date(a.created_at).toLocaleString('ru-RU')}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {a.content.length > 100 ? a.content.substring(0, 100) + '...' : a.content}
                </Typography>
              </CardContent>
              <CardActions>
                <Button
                  size="small"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={() => deleteAnnouncementMutation.mutate(a.id)}
                >
                  Удалить
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Typography,
  Grid,
  Alert,
  Chip,
  Stack,
  Divider,
} from '@mui/material';
import { Delete as DeleteIcon, TableRestaurant, Add } from '@mui/icons-material';
import api from '../../api/client.js';
import { CreateTableModal } from '../../components/modals/index.js';
import { useState } from 'react';

export default function AdminTablesTab() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: tables = [] } = useQuery({
    queryKey: ['tables'],
    queryFn: async () => {
      const response = await api.get('/tables');
      return response.data.tables || [];
    },
  });

  const createTableMutation = useMutation({
    mutationFn: async (data) => (await api.post('/tables', data)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      setIsModalOpen(false);
    },
  });

  const deleteTableMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/tables/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
    },
  });

  return (
    <Box sx={{ p: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="h6">Управление столами</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setIsModalOpen(true)}
          disabled={createTableMutation.isPending}
        >
          Добавить стол
        </Button>
      </Stack>

      <Alert severity="info" sx={{ mb: 2 }}>
        Здесь вы можете управлять столами: добавлять новые и удалять существующие
      </Alert>

      {tables.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body1" color="text.secondary">
              Нет столов. Добавьте первый стол!
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {tables.map((t) => (
            <Grid item xs={12} sm={6} md={4} key={t.id}>
              <Card>
                <CardContent>
                  <Stack spacing={1}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <TableRestaurant color="primary" />
                      <Typography variant="h6">{t.name}</Typography>
                    </Box>
                    <Chip
                      label={`${t.capacity} мест`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </Stack>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() => deleteTableMutation.mutate(t.id)}
                    disabled={deleteTableMutation.isPending}
                  >
                    Удалить
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <CreateTableModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={(data) => createTableMutation.mutate(data)}
        isPending={createTableMutation.isPending}
      />
    </Box>
  );
}

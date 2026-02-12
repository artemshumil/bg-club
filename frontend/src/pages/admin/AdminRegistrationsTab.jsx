import { Box, Button, Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, Alert } from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, Close } from '@mui/icons-material';
import api from '../../api/client.js';

export default function AdminRegistrationsTab() {
  const queryClient = useQueryClient();

  const { data: registrations = [], isLoading } = useQuery({
    queryKey: ['admin', 'registrations'],
    queryFn: async () => (await api.get('/admin/registrations')).data,
  });

  const approveMutation = useMutation({
    mutationFn: (userId) => api.post(`/admin/registrations/${userId}/approve`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'registrations'] }),
  });

  const rejectMutation = useMutation({
    mutationFn: (userId) => api.post(`/admin/registrations/${userId}/reject`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'registrations'] }),
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'rejected': return 'error';
      default: return 'warning';
    }
  };

  if (isLoading) {
    return <Typography sx={{ p: 2 }}>Загрузка...</Typography>;
  }

  return (
    <Box sx={{ p: 2 }}>
      {registrations.length === 0 ? (
        <Alert severity="info">Нет ожидающих подтверждения регистраций</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Имя</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Дата регистрации</TableCell>
                <TableCell>Статус</TableCell>
                <TableCell>Действия</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {registrations.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>{r.id}</TableCell>
                  <TableCell>{r.name}</TableCell>
                  <TableCell>{r.email}</TableCell>
                  <TableCell>
                    {r.created_at ? new Date(r.created_at).toLocaleString('ru-RU') : '-'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={r.status === 'pending' ? 'Ожидает' : r.status === 'active' ? 'Подтвержден' : 'Отклонен'}
                      color={getStatusColor(r.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {r.status === 'pending' && (
                      <>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<Check />}
                          onClick={() => approveMutation.mutate(r.id)}
                          disabled={approveMutation.isPending}
                          sx={{ mr: 1 }}
                        >
                          Подтвердить
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<Close />}
                          onClick={() => rejectMutation.mutate(r.id)}
                          disabled={rejectMutation.isPending}
                        >
                          Отклонить
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

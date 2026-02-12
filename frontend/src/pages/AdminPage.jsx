import { useState } from 'react';
import { Box, Paper, Tabs, Tab, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext.jsx';

import AdminUsersTab from './admin/AdminUsersTab.jsx';
import AdminContentTab from './admin/AdminContentTab.jsx';

export default function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);

  if (!user || (user.role !== 'admin' && user.role !== 'moderator')) {
    return <Typography>Доступ запрещен</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Панель администратора</Typography>
      <Paper>
        <Tabs value={tab} onChange={(e, v) => setTab(v)}>
          <Tab label="Пользователи" />
          <Tab label="Контент" />
        </Tabs>
        {tab === 0 && <AdminUsersTab isAdmin={user.role === 'admin'} />}
        {tab === 1 && <AdminContentTab />}
      </Paper>
    </Box>
  );
}

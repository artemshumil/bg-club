import { useState, useEffect } from 'react';
import { Box, Paper, Tabs, Tab, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext.jsx';

import AdminUsersTab from './admin/AdminUsersTab.jsx';
import AdminContentTab from './admin/AdminContentTab.jsx';
import AdminRegistrationsTab from './admin/AdminRegistrationsTab.jsx';
import AdminTablesTab from './admin/AdminTablesTab.jsx';

export default function AdminPage() {
  const { user } = useAuth();

  useEffect(() => {
    document.title = 'Панель администратора - Roll&Move'
  }, []);
  const [tab, setTab] = useState(0);

  if (!user || (user.role !== 'admin' && user.role !== 'moderator')) {
    return <Typography>Доступ запрещен</Typography>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Панель администратора</Typography>
      <Paper>
        <Tabs value={tab} onChange={(e, v) => setTab(v)}>
          <Tab label="Регистрации" />
          <Tab label="Пользователи" />
          <Tab label="Контент" />
          <Tab label="Столы" />
        </Tabs>
        {tab === 0 && <AdminRegistrationsTab />}
        {tab === 1 && <AdminUsersTab isAdmin={user.role === 'admin'} />}
        {tab === 2 && <AdminContentTab />}
        {tab === 3 && <AdminTablesTab />}
      </Paper>
    </Box>
  );
}

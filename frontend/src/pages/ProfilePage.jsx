import { useState, useEffect } from 'react';
import { Avatar, Box, Stack, TextField, Button, Typography, Alert, Divider, Paper, Grid, Card, CardContent, Chip, FormControlLabel, Switch, FormGroup } from '@mui/material';
import { Person, Email, Badge, Phone, LocationOn, Telegram, Lock, Save, CheckCircle, Notifications, Sms } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProfilePage() {
  const { user, updateProfile, changePassword, updateNotificationSettings, testNotification } = useAuth();

  useEffect(() => {
    document.title = 'Профиль - Roll&Move'
  }, []);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
  const [notifMessage, setNotifMessage] = useState({ type: '', text: '' });
  const [notifSettings, setNotifSettings] = useState({
    events: true,
    polls: true,
    announcements: true,
    reminders: true,
  });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      bio: formData.get('bio') || null,
      phone: formData.get('phone') || null,
      city: formData.get('city') || null,
      district: formData.get('district') || null,
      telegram: formData.get('telegram') || null,
    };
    try {
      await updateProfile(data);
      setProfileMessage({ type: 'success', text: 'Профиль обновлён' });
    } catch (err) {
      setProfileMessage({ type: 'error', text: err.response?.data?.error || 'Ошибка' });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await changePassword(formData.get('currentPassword'), formData.get('newPassword'));
      setPasswordMessage({ type: 'success', text: 'Пароль изменён' });
      e.currentTarget.reset();
    } catch (err) {
      setPasswordMessage({ type: 'error', text: err.response?.data?.error || 'Ошибка' });
    }
  };

  const handleNotifChange = (field) => (event) => {
    const value = event.target.checked;
    setNotifSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleNotifSave = async () => {
    try {
      await updateNotificationSettings(notifSettings);
      setNotifMessage({ type: 'success', text: 'Настройки сохранены' });
    } catch (err) {
      setNotifMessage({ type: 'error', text: err.response?.data?.error || 'Ошибка' });
    }
  };

  const handleTestNotification = async () => {
    try {
      await testNotification();
      setNotifMessage({ type: 'success', text: 'Тестовое сообщение отправлено в Telegram' });
    } catch (err) {
      setNotifMessage({ type: 'error', text: err.response?.data?.error || 'Ошибка отправки' });
    }
  };

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Card>
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={3}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                fontSize: '2rem',
                background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
              }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {user?.name}
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5 }}>
                <Email fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  {user?.email}
                </Typography>
              </Stack>
            </Box>
            <Chip
              label={user?.role}
              color={user?.role === 'admin' ? 'error' : user?.role === 'moderator' ? 'warning' : 'default'}
              sx={{ fontWeight: 600, px: 1, py: 0.5 }}
            />
          </Stack>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
            <Person color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Личная информация
            </Typography>
          </Stack>

          {profileMessage.text && (
            <Alert
              severity={profileMessage.type}
              sx={{ mb: 2 }}
              icon={profileMessage.type === 'success' ? <CheckCircle /> : undefined}
              onClose={() => setProfileMessage({ type: '', text: '' })}
            >
              {profileMessage.text}
            </Alert>
          )}

          <Box component="form" onSubmit={handleProfileSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  name="name"
                  label="Имя"
                  defaultValue={user?.name}
                  required
                  fullWidth
                  InputProps={{
                    startAdornment: <Person sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  name="bio"
                  label="О себе"
                  multiline
                  rows={3}
                  defaultValue={user?.bio || ''}
                  helperText="Максимум 500 символов"
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  name="phone"
                  label="Телефон"
                  type="tel"
                  defaultValue={user?.phone || ''}
                  placeholder="+79991234567"
                  fullWidth
                  InputProps={{
                    startAdornment: <Phone sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  name="telegram"
                  label="Telegram"
                  defaultValue={user?.telegram || ''}
                  placeholder="@username"
                  fullWidth
                  InputProps={{
                    startAdornment: <Telegram sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  name="city"
                  label="Город"
                  defaultValue={user?.city || ''}
                  fullWidth
                  InputProps={{
                    startAdornment: <LocationOn sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  name="district"
                  label="Район"
                  defaultValue={user?.district || ''}
                  fullWidth
                  InputProps={{
                    startAdornment: <LocationOn sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<Save />}
                  fullWidth
                  sx={{ py: 1.5, borderRadius: 2 }}
                >
                  Сохранить изменения
                </Button>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>

      {/* Telegram Notifications */}
      <Card>
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
            <Telegram color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Telegram уведомления
            </Typography>
          </Stack>

          {!user?.telegram_chat_id ? (
            <Box sx={{ p: 2, bgcolor: 'warning.main', color: 'warning.contrastText', borderRadius: 2, mb: 2 }}>
              <Typography variant="body2">
                💡 <strong>Чтобы получать уведомления:</strong><br />
                1. Найдите бота <strong>@bg_club_bot</strong> в Telegram<br />
                2. Нажмите "Начать" или отправьте /start<br />
                3. Введите код ниже в ответ (скоро будет реализовано)<br />
                4. Или введите ваш Chat ID вручную ниже
              </Typography>
            </Box>
          ) : (
            <Box sx={{ p: 2, bgcolor: 'success.main', color: 'success.contrastText', borderRadius: 2, mb: 2 }}>
              <Typography variant="body2">
                ✅ Telegram подключен! Chat ID: {user.telegram_chat_id}
              </Typography>
            </Box>
          )}

          {notifMessage.text && (
            <Alert
              severity={notifMessage.type}
              sx={{ mb: 2 }}
              icon={notifMessage.type === 'success' ? <CheckCircle /> : undefined}
              onClose={() => setNotifMessage({ type: '', text: '' })}
            >
              {notifMessage.text}
            </Alert>
          )}

          <Stack spacing={2}>
            <TextField
              label="Telegram Chat ID"
              helperText="Ваш уникальный ID в Telegram. Можно узнать у @userinfobot"
              defaultValue={user?.telegram_chat_id || ''}
              onBlur={(e) => {
                const value = e.target.value;
                if (value && value !== user?.telegram_chat_id) {
                  updateProfile({ telegram_chat_id: value || null });
                }
              }}
              fullWidth
            />

            <Divider sx={{ my: 1 }} />

            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Какие уведомления получать:
            </Typography>

            <FormGroup>
              <FormControlLabel
                control={
                  <Switch
                    checked={notifSettings.events}
                    onChange={handleNotifChange('events')}
                    color="primary"
                  />
                }
                label="Новые события"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={notifSettings.polls}
                    onChange={handleNotifChange('polls')}
                    color="primary"
                  />
                }
                label="Новые опросы"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={notifSettings.announcements}
                    onChange={handleNotifChange('announcements')}
                    color="primary"
                  />
                }
                label="Анонсы"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={notifSettings.reminders}
                    onChange={handleNotifChange('reminders')}
                    color="primary"
                  />
                }
                label="Напоминания о регистрации"
              />
            </FormGroup>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Button
                variant="contained"
                startIcon={<Notifications />}
                onClick={handleNotifSave}
                sx={{ borderRadius: 2 }}
              >
                Сохранить настройки
              </Button>
              <Button
                variant="outlined"
                startIcon={<Sms />}
                onClick={handleTestNotification}
                disabled={!user?.telegram_chat_id}
                sx={{ borderRadius: 2 }}
              >
                Тестовое сообщение
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
            <Lock color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Изменить пароль
            </Typography>
          </Stack>

          {passwordMessage.text && (
            <Alert
              severity={passwordMessage.type}
              sx={{ mb: 2 }}
              icon={passwordMessage.type === 'success' ? <CheckCircle /> : undefined}
              onClose={() => setPasswordMessage({ type: '', text: '' })}
            >
              {passwordMessage.text}
            </Alert>
          )}

          <Box component="form" onSubmit={handlePasswordSubmit}>
            <Stack spacing={2}>
              <TextField
                name="currentPassword"
                label="Текущий пароль"
                type="password"
                required
                fullWidth
              />
              <TextField
                name="newPassword"
                label="Новый пароль"
                type="password"
                required
                helperText="Минимум 6 символов"
                fullWidth
              />
              <Button
                type="submit"
                variant="contained"
                color="secondary"
                startIcon={<Lock />}
                fullWidth
                sx={{ py: 1.5, borderRadius: 2 }}
              >
                Изменить пароль
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Stack>
  );
}

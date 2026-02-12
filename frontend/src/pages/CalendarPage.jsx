import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import './CalendarPage.css';
import { Box, Card, CardContent, Stack, Typography, ToggleButton, ToggleButtonGroup, Chip } from '@mui/material';
import { CalendarToday, ViewWeek, ViewAgenda, Event as EventIcon } from '@mui/icons-material';
import api from '../api/client.js';
import { useTheme } from '@mui/material/styles';

export default function CalendarPage() {
  const theme = useTheme();

  useEffect(() => {
    document.title = 'Календарь - Roll&Move'
  }, []);
  const [viewType, setViewType] = useState('dayGridMonth');

  const { data: events = [] } = useQuery({
    queryKey: ['events'],
    queryFn: async () => (await api.get('/events')).data,
  });

  // Transform events for FullCalendar
  const calendarEvents = events.map((event) => ({
    id: event.id.toString(),
    title: event.title,
    start: event.date,
    backgroundColor: event.max_attendees && event.registered_count >= event.max_attendees
      ? theme.palette.error.main
      : `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
    borderColor: event.max_attendees && event.registered_count >= event.max_attendees
      ? theme.palette.error.main
      : theme.palette.primary.main,
    extendedProps: {
      description: event.description,
      maxAttendees: event.max_attendees,
      registeredCount: event.registered_count,
    },
  }));

  const handleEventClick = (info) => {
    const props = info.event.extendedProps;
    alert(`
      ${info.event.title}

      ${props.description || 'Без описания'}

      Участников: ${props.registeredCount}${props.maxAttendees ? ` / ${props.maxAttendees}` : ''}
    `);
  };

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarToday color="primary" />
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Календарь событий
                </Typography>
              </Box>

              <ToggleButtonGroup
                value={viewType}
                exclusive
                onChange={(_, newValue) => newValue && setViewType(newValue)}
                size="small"
              >
                <ToggleButton value="dayGridMonth" aria-label="месяц">
                  <CalendarToday sx={{ mr: 0.5 }} /> Месяц
                </ToggleButton>
                <ToggleButton value="timeGridWeek" aria-label="неделя">
                  <ViewWeek sx={{ mr: 0.5 }} /> Неделя
                </ToggleButton>
                <ToggleButton value="listWeek" aria-label="список">
                  <ViewAgenda sx={{ mr: 0.5 }} /> Список
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {/* Stats */}
            <Stack direction="row" spacing={2} flexWrap="wrap">
              <Chip
                icon={<EventIcon />}
                label={`Всего событий: ${events.length}`}
                color="primary"
                variant="outlined"
              />
              {events.filter((e) => e.max_attendees && e.registered_count >= e.max_attendees).length > 0 && (
                <Chip
                  label={`Полных: ${events.filter((e) => e.max_attendees && e.registered_count >= e.max_attendees).length}`}
                  color="error"
                  variant="outlined"
                />
              )}
              <Chip
                label={`Открытых: ${events.filter((e) => !e.max_attendees || e.registered_count < e.max_attendees).length}`}
                color="success"
                variant="outlined"
              />
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Calendar */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{
            '& .fc': {
              fontFamily: theme.typography.fontFamily,
            },
            '& .fc-toolbar-title': {
              fontWeight: 700,
              fontSize: '1.25rem',
            },
            '& .fc-button': {
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 8,
            },
            '& .fc-daygrid-day': {
              bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
            },
            '& .fc-day-today': {
              bgcolor: `${theme.palette.primary.main} !important`,
              opacity: 0.1,
            },
            '& .fc-col-header-cell': {
              fontWeight: 600,
            },
            '& .fc-event': {
              cursor: 'pointer',
              borderRadius: 4,
              border: 'none',
              padding: '2px 4px',
              fontSize: '0.85rem',
              fontWeight: 500,
            },
            '& .fc-event:hover': {
              filter: 'brightness(1.1)',
              transform: 'scale(1.02)',
            },
            '& .fc-list-event:hover': {
              bgcolor: `${theme.palette.primary.main} !important`,
              opacity: 0.8,
            },
          }}>
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
              initialView={viewType}
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,listWeek',
              }}
              events={calendarEvents}
              eventClick={handleEventClick}
              height="auto"
              locale="ru"
              firstDay={1} // Monday
              buttonText={{
                today: 'Сегодня',
                month: 'Месяц',
                week: 'Неделя',
                list: 'Список',
              }}
              allDayText="Весь день"
              noEventsText="Нет событий"
              dayMaxEvents={3}
              moreLinkText={({ num }) => `+ ещё ${num}`}
            />
          </Box>
        </CardContent>
      </Card>
    </Stack>
  );
}

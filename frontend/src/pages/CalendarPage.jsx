import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import './CalendarPage.css';
import { Box, Card, CardContent, Stack, Typography, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, Avatar, Divider, IconButton } from '@mui/material';
import { CalendarToday, Event as EventIcon, People, Description, Close } from '@mui/icons-material';
import api from '../api/client.js';
import { useTheme } from '@mui/material/styles';

export default function CalendarPage() {
  const theme = useTheme();

  useEffect(() => {
    document.title = 'Календарь - Roll&Move'
  }, []);
  const [viewType] = useState('dayGridMonth');
  const [selectedEvent, setSelectedEvent] = useState(null);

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
    setSelectedEvent({
      title: info.event.title,
      description: info.event.extendedProps.description,
      maxAttendees: info.event.extendedProps.maxAttendees,
      registeredCount: info.event.extendedProps.registeredCount,
      start: info.event.start,
    });
  };

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CalendarToday color="primary" />
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Календарь событий
              </Typography>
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
        <CardContent>
          <Box sx={{
            '& .fc': {
              fontFamily: theme.typography.fontFamily,
            },
            '& .fc-toolbar': {
              mb: 2,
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

      {/* Event Details Modal */}
      <Dialog
        open={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden',
          }
        }}
      >
        {selectedEvent && (
          <>
            {/* Header with gradient */}
            <Box
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                p: 3,
                color: 'white',
                position: 'relative',
              }}
            >
              <IconButton
                onClick={() => setSelectedEvent(null)}
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  color: 'white',
                  bgcolor: 'rgba(255,255,255,0.1)',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.2)',
                  },
                }}
              >
                <Close />
              </IconButton>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pr: 4 }}>
                <Avatar
                  sx={{
                    width: 56,
                    height: 56,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <EventIcon sx={{ fontSize: 32 }} />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
                    {selectedEvent.title}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    {selectedEvent.start ? new Date(selectedEvent.start).toLocaleDateString('ru-RU', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    }) : ''}
                  </Typography>
                </Box>
              </Box>
            </Box>

            <DialogContent sx={{ p: 0 }}>
              {/* Description */}
              {selectedEvent.description && (
                <Box sx={{ p: 3, pb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <Description color="action" fontSize="small" />
                    <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                      Описание
                    </Typography>
                  </Box>
                  <Typography variant="body1" sx={{ ml: 3.5, lineHeight: 1.6 }}>
                    {selectedEvent.description}
                  </Typography>
                </Box>
              )}

              {selectedEvent.description && (
                <Divider />
              )}

              {/* Attendees Info */}
              <Box sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <People color="action" fontSize="small" />
                  <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Участники
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, ml: 3.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={selectedEvent.registeredCount}
                      size="small"
                      sx={{
                        bgcolor: theme.palette.primary.main,
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '1rem',
                        height: 32,
                        px: 1,
                      }}
                    />
                    {selectedEvent.maxAttendees && (
                      <>
                        <Typography variant="h6" color="text.secondary">
                          /
                        </Typography>
                        <Chip
                          label={selectedEvent.maxAttendees}
                          size="small"
                          sx={{
                            bgcolor: selectedEvent.registeredCount >= selectedEvent.maxAttendees
                              ? theme.palette.error.main
                              : 'rgba(255,255,255,0.1)',
                            color: selectedEvent.registeredCount >= selectedEvent.maxAttendees
                              ? 'white'
                              : 'text.secondary',
                            fontWeight: 700,
                            fontSize: '1rem',
                            height: 32,
                            px: 1,
                          }}
                        />
                      </>
                    )}
                  </Box>

                  {/* Status chip */}
                  <Chip
                    label={
                      selectedEvent.maxAttendees && selectedEvent.registeredCount >= selectedEvent.maxAttendees
                        ? 'Мест нет'
                        : selectedEvent.maxAttendees
                          ? `${selectedEvent.maxAttendees - selectedEvent.registeredCount} мест(а)`
                          : 'Без ограничений'
                    }
                    color={
                      selectedEvent.maxAttendees && selectedEvent.registeredCount >= selectedEvent.maxAttendees
                        ? 'error'
                        : 'success'
                    }
                    size="small"
                    variant="outlined"
                  />
                </Box>

                {/* Progress bar */}
                {selectedEvent.maxAttendees && (
                  <Box sx={{ mt: 2, ml: 3.5 }}>
                    <Box
                      sx={{
                        width: '100%',
                        height: 8,
                        bgcolor: 'rgba(0,0,0,0.08)',
                        borderRadius: 4,
                        overflow: 'hidden',
                      }}
                    >
                      <Box
                        sx={{
                          width: `${(selectedEvent.registeredCount / selectedEvent.maxAttendees) * 100}%`,
                          height: '100%',
                          bgcolor: selectedEvent.registeredCount >= selectedEvent.maxAttendees
                            ? theme.palette.error.main
                            : theme.palette.primary.main,
                          transition: 'width 0.3s ease',
                        }}
                      />
                    </Box>
                  </Box>
                )}
              </Box>
            </DialogContent>

            <DialogActions sx={{ p: 2, bgcolor: 'rgba(0,0,0,0.02)' }}>
              <Button
                onClick={() => setSelectedEvent(null)}
                variant="contained"
                sx={{ borderRadius: 2 }}
              >
                Закрыть
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Stack>
  );
}

import { useState } from 'react'
import { Box, Button, Stack, TextField, Typography } from '@mui/material'
import { Event } from '@mui/icons-material'
import { Modal } from './Modal.jsx'

/**
 * CreateEventModal - Modal for creating events
 *
 * @param {boolean} open - Controls visibility
 * @param {function} onClose - Callback when modal is closed
 * @param {function} onSubmit - Callback with form data { title, description, date, max_attendees }
 * @param {boolean} isPending - Is submission in progress
 */
export function CreateEventModal({ open, onClose, onSubmit, isPending = false }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState('')
  const [maxAttendees, setMaxAttendees] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (title.trim() && date) {
      onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        date,
        max_attendees: maxAttendees ? Number(maxAttendees) : undefined,
      })
      setTitle('')
      setDescription('')
      setDate('')
      setMaxAttendees('')
    }
  }

  const handleClose = () => {
    setTitle('')
    setDescription('')
    setDate('')
    setMaxAttendees('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        <Stack direction="row" spacing={1} alignItems="center">
          <Event color="primary" />
          <Typography variant="h6">Новое событие</Typography>
        </Stack>
      }
      maxWidth="sm"
      actions={
        <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ px: 2, pb: 2 }}>
          <Button onClick={handleClose} disabled={isPending}>
            Отмена
          </Button>
          <Button
            type="submit"
            form="event-form"
            variant="contained"
            startIcon={<Event />}
            disabled={isPending || !title.trim() || !date}
          >
            Создать
          </Button>
        </Stack>
      }
    >
      <Box component="form" id="event-form" onSubmit={handleSubmit} sx={{ pt: 1 }}>
        <Stack spacing={2.5}>
          <TextField
            label="Название"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            required
            autoFocus
            disabled={isPending}
            placeholder="Название события..."
          />
          <TextField
            label="Дата и время"
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            fullWidth
            required
            InputLabelProps={{ shrink: true }}
            disabled={isPending}
          />
          <TextField
            label="Максимум участников"
            type="number"
            value={maxAttendees}
            onChange={(e) => setMaxAttendees(e.target.value)}
            fullWidth
            disabled={isPending}
            placeholder="Оставьте пустым для безлимитного"
            inputProps={{ min: 1 }}
          />
          <TextField
            label="Описание"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            minRows={3}
            maxRows={6}
            disabled={isPending}
            placeholder="Описание события..."
          />
        </Stack>
      </Box>
    </Modal>
  )
}

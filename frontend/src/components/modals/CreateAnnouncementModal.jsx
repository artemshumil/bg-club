import { useState } from 'react'
import { Box, Button, Stack, TextField, Typography } from '@mui/material'
import { Add, Announcement } from '@mui/icons-material'
import { Modal } from './Modal.jsx'

/**
 * CreateAnnouncementModal - Modal for creating announcements
 *
 * @param {boolean} open - Controls visibility
 * @param {function} onClose - Callback when modal is closed
 * @param {function} onSubmit - Callback with form data { title, content }
 * @param {boolean} isPending - Is submission in progress
 */
export function CreateAnnouncementModal({ open, onClose, onSubmit, isPending = false }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (title.trim() && content.trim()) {
      onSubmit({ title: title.trim(), content: content.trim() })
      setTitle('')
      setContent('')
    }
  }

  const handleClose = () => {
    setTitle('')
    setContent('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        <Stack direction="row" spacing={1} alignItems="center">
          <Announcement color="primary" />
          <Typography variant="h6">Новый анонс</Typography>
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
            form="announcement-form"
            variant="contained"
            startIcon={<Announcement />}
            disabled={isPending || !title.trim() || !content.trim()}
          >
            Опубликовать
          </Button>
        </Stack>
      }
    >
      <Box component="form" id="announcement-form" onSubmit={handleSubmit} sx={{ pt: 1 }}>
        <Stack spacing={2.5}>
          <TextField
            label="Заголовок"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            required
            autoFocus
            disabled={isPending}
            placeholder="Введите заголовок анонса..."
          />
          <TextField
            label="Сообщение"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            fullWidth
            required
            multiline
            minRows={4}
            maxRows={8}
            disabled={isPending}
            placeholder="Введите текст анонса..."
          />
        </Stack>
      </Box>
    </Modal>
  )
}

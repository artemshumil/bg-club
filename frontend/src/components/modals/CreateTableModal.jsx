import { useState } from 'react'
import { Box, Button, Stack, TextField, Typography } from '@mui/material'
import { TableRestaurant } from '@mui/icons-material'
import { Modal } from './Modal.jsx'

/**
 * CreateTableModal - Modal for creating tables
 *
 * @param {boolean} open - Controls visibility
 * @param {function} onClose - Callback when modal is closed
 * @param {function} onSubmit - Callback with form data { name, capacity }
 * @param {boolean} isPending - Is submission in progress
 */
export function CreateTableModal({ open, onClose, onSubmit, isPending = false }) {
  const [name, setName] = useState('')
  const [capacity, setCapacity] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (name.trim() && capacity) {
      onSubmit({ name: name.trim(), capacity: Number(capacity) })
      setName('')
      setCapacity('')
    }
  }

  const handleClose = () => {
    setName('')
    setCapacity('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        <Stack direction="row" spacing={1} alignItems="center">
          <TableRestaurant color="primary" />
          <Typography variant="h6">Новый стол</Typography>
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
            form="table-form"
            variant="contained"
            startIcon={<TableRestaurant />}
            disabled={isPending || !name.trim() || !capacity}
          >
            Добавить
          </Button>
        </Stack>
      }
    >
      <Box component="form" id="table-form" onSubmit={handleSubmit} sx={{ pt: 1 }}>
        <Stack spacing={2.5}>
          <TextField
            label="Название стола"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            required
            autoFocus
            disabled={isPending}
            placeholder="Например: Стол 1"
          />
          <TextField
            label="Вместимость"
            type="number"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            fullWidth
            required
            disabled={isPending}
            placeholder="Количество мест"
            inputProps={{ min: 1 }}
          />
        </Stack>
      </Box>
    </Modal>
  )
}

import { useState } from 'react'
import { Box, Button, Stack, TextField, Typography, IconButton } from '@mui/material'
import { HowToVote, Add, Remove } from '@mui/icons-material'
import { Modal } from './Modal.jsx'

/**
 * CreatePollModal - Modal for creating polls
 *
 * @param {boolean} open - Controls visibility
 * @param {function} onClose - Callback when modal is closed
 * @param {function} onSubmit - Callback with form data { question, options }
 * @param {boolean} isPending - Is submission in progress
 */
export function CreatePollModal({ open, onClose, onSubmit, isPending = false }) {
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', ''])

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanOptions = options.map((o) => o.trim()).filter(Boolean)
    if (question.trim() && cleanOptions.length >= 2) {
      onSubmit({ question: question.trim(), options: cleanOptions })
      setQuestion('')
      setOptions(['', ''])
    }
  }

  const handleClose = () => {
    setQuestion('')
    setOptions(['', ''])
    onClose()
  }

  const updateOption = (index, value) => {
    setOptions((prev) => prev.map((o, i) => (i === index ? value : o)))
  }

  const addOption = () => {
    setOptions((prev) => [...prev, ''])
  }

  const removeOption = (index) => {
    if (options.length > 2) {
      setOptions((prev) => prev.filter((_, i) => i !== index))
    }
  }

  const isValid = question.trim() && options.filter((o) => o.trim()).length >= 2

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        <Stack direction="row" spacing={1} alignItems="center">
          <HowToVote color="primary" />
          <Typography variant="h6">Новое голосование</Typography>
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
            form="poll-form"
            variant="contained"
            startIcon={<HowToVote />}
            disabled={isPending || !isValid}
          >
            Создать
          </Button>
        </Stack>
      }
    >
      <Box component="form" id="poll-form" onSubmit={handleSubmit} sx={{ pt: 1 }}>
        <Stack spacing={2.5}>
          <TextField
            label="Вопрос"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            fullWidth
            required
            autoFocus
            disabled={isPending}
            placeholder="О чём хотите спросить?"
          />
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Варианты ответов (минимум 2):
          </Typography>
          <Stack spacing={1.5}>
            {options.map((option, index) => (
              <Stack key={index} direction="row" spacing={1} alignItems="flex-start">
                <TextField
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  label={`Вариант ${index + 1}`}
                  fullWidth
                  disabled={isPending}
                  placeholder={`Вариант ${index + 1}`}
                  size="small"
                />
                {options.length > 2 && (
                  <IconButton
                    color="error"
                    size="small"
                    onClick={() => removeOption(index)}
                    disabled={isPending}
                    sx={{ mt: 0.5 }}
                  >
                    <Remove fontSize="small" />
                  </IconButton>
                )}
              </Stack>
            ))}
          </Stack>
          <Button
            type="button"
            variant="outlined"
            startIcon={<Add />}
            onClick={addOption}
            disabled={isPending || options.length >= 10}
            sx={{ alignSelf: 'flex-start' }}
          >
            Добавить вариант
          </Button>
        </Stack>
      </Box>
    </Modal>
  )
}

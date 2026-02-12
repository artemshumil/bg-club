import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  TextField,
  Typography,
  LinearProgress,
} from '@mui/material'
import { Poll as PollIcon, HowToVote, Add, CheckCircle } from '@mui/icons-material'
import api from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useState, useEffect } from 'react'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { EmptyState } from '../components/feedback/EmptyState.jsx'
import { CardLoader } from '../components/feedback/CardLoader.jsx'

export default function PollPage() {
  const { user } = useAuth()

  useEffect(() => {
    document.title = 'Голосование - Roll&Move'
  }, [])
  const qc = useQueryClient()
  const { data: poll, isLoading: isLoadingPoll, isError: isErrorPoll, refetch: refetchPoll } = useQuery({
    queryKey: ['poll-active'],
    queryFn: async () => (await api.get('/polls/active')).data,
  })
  const [options, setOptions] = useState(['', ''])

  const createPoll = useMutation({
    mutationFn: async (payload) => (await api.post('/polls', payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['poll-active'] }),
  })

  const vote = useMutation({
    mutationFn: async ({ pollId, optionId }) =>
      (await api.post(`/polls/${pollId}/vote`, { optionId })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['poll-results', poll?.id] }),
  })

  const { data: results, isLoading: isLoadingResults } = useQuery({
    queryKey: ['poll-results', poll?.id],
    queryFn: async () => (await api.get(`/polls/${poll.id}/results`)).data,
    enabled: !!poll?.id,
  })

  const handleCreate = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const question = f.get('question')
    const cleanOptions = options.map((o) => o.trim()).filter(Boolean)
    if (cleanOptions.length >= 2) {
      createPoll.mutate({ question, options: cleanOptions })
      setOptions(['', ''])
      e.currentTarget.reset()
    }
  }

  const totalVotes = results?.reduce((sum, r) => sum + r.votes, 0) || 0

  return (
    <Stack spacing={3}>
      {/* Header with create form */}
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <PageHeader title="Голосование" icon={<PollIcon color="primary" />} />

            {user && (
              <Box component="form" onSubmit={handleCreate}>
                <Stack spacing={2}>
                  <TextField name="question" label="Вопрос" required fullWidth />
                  {options.map((opt, idx) => (
                    <TextField
                      key={idx}
                      value={opt}
                      onChange={(e) =>
                        setOptions((prev) => prev.map((p, i) => (i === idx ? e.target.value : p)))
                      }
                      label={`Опция ${idx + 1}`}
                      fullWidth
                    />
                  ))}
                  <Button
                    type="button"
                    variant="outlined"
                    startIcon={<Add />}
                    onClick={() => setOptions((prev) => [...prev, ''])}
                    sx={{ alignSelf: 'flex-start' }}
                  >
                    Добавить опцию
                  </Button>
                  <Button type="submit" variant="contained" startIcon={<HowToVote />}>
                    Создать опрос
                  </Button>
                </Stack>
              </Box>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Active poll */}
      {isLoadingPoll ? (
        <CardLoader count={1} height={300} />
      ) : isErrorPoll ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<PollIcon sx={{ fontSize: 64 }} />}
              title="Ошибка загрузки опроса"
              description="Не удалось загрузить активный опрос"
              action={
                <Button variant="contained" onClick={() => refetchPoll()}>
                  Попробовать снова
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : poll ? (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <HowToVote color="primary" />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {poll.question}
              </Typography>
              <Chip label="Активный" color="success" size="small" />
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Voting options */}
            <Stack spacing={2} sx={{ mb: 3 }}>
              {poll.options.map((o) => {
                const result = results?.find((r) => r.option_id === o.id)
                const votes = result?.votes || 0
                const percentage = totalVotes > 0 ? (votes / totalVotes) * 100 : 0

                return (
                  <Box key={o.id}>
                    {user ? (
                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={() => vote.mutate({ pollId: poll.id, optionId: o.id })}
                        sx={{
                          justifyContent: 'flex-start',
                          textTransform: 'none',
                          py: 1.5,
                          borderRadius: 2,
                        }}
                      >
                        {o.text}
                      </Button>
                    ) : (
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: 2,
                          border: 1,
                          borderColor: 'divider',
                        }}
                      >
                        <Typography>{o.text}</Typography>
                      </Box>
                    )}

                    {/* Results */}
                    {results && !isLoadingResults && (
                      <Stack direction="row" alignItems="center" spacing={2} sx={{ mt: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={percentage}
                          sx={{ flex: 1, height: 8, borderRadius: 999 }}
                        />
                        <Typography variant="body2" sx={{ minWidth: 60, textAlign: 'right' }}>
                          {votes} ({Math.round(percentage)}%)
                        </Typography>
                      </Stack>
                    )}
                  </Box>
                )
              })}
            </Stack>

            {/* Total votes */}
            {results && !isLoadingResults && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                <CheckCircle color="success" fontSize="small" />
                <Typography variant="body2" color="text.secondary">
                  Всего голосов: {totalVotes}
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent>
            <EmptyState
              icon={<PollIcon sx={{ fontSize: 64 }} />}
              title="Активного голосования нет"
              description="Будьте первым - создайте опрос!"
              action={
                user && (
                  <Button variant="contained" startIcon={<HowToVote />} onClick={() => window.scrollTo(0, 0)}>
                    Создать опрос
                  </Button>
                )
              }
            />
          </CardContent>
        </Card>
      )}
    </Stack>
  )
}

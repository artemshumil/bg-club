import { Box, Card, CardContent, Skeleton, Stack } from '@mui/material'
import PropTypes from 'prop-types'

/**
 * CardLoader - Skeleton for card grids
 * Simulates card content during loading
 */
export function CardLoader({ count = 3, height = 200 }) {
  return (
    <Box className="cards-grid">
      {Array.from({ length: count }).map((_, index) => (
        <Card
          key={index}
          sx={{
            height,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <CardContent sx={{ flexGrow: 1 }}>
            <Stack spacing={2}>
              {/* Title skeleton */}
              <Skeleton variant="text" width="60%" height={28} />

              {/* Content skeleton lines */}
              <Skeleton variant="text" width="100%" height={20} />
              <Skeleton variant="text" width="90%" height={20} />
              <Skeleton variant="text" width="80%" height={20} />

              {/* Action skeleton */}
              <Skeleton
                variant="rectangular"
                width={100}
                height={36}
                sx={{ mt: 2, borderRadius: 2 }}
              />
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Box>
  )
}

CardLoader.propTypes = {
  count: PropTypes.number,
  height: PropTypes.number,
}

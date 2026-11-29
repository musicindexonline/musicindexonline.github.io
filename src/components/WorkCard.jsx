import React from 'react'
import {Box, Card, CardContent, Chip, Typography} from '@mui/material'
import {Link as RouterLink} from 'react-router-dom'
import {buildWorkDisplayTitle} from '../utils/workDisplay'

function WorkCard({work}) {
  const destination = work.workId ? `/works/${work.workId}` : undefined

  return (
    <Card
      component={destination ? RouterLink : 'div'}
      to={destination}
      sx={{
        display: 'block',
        mb: 2,
        color: 'inherit',
        textDecoration: 'none',
        transition: 'box-shadow 0.2s ease',
        '&:hover': destination ? {boxShadow: 3} : {},
        '&:hover .work-card-title': destination
          ? {textDecoration: 'underline'}
          : {},
      }}
    >
      <CardContent>
        <Typography
          variant="h6"
          component="h2"
          className="work-card-title"
          sx={{
            fontWeight: 700,
            fontFamily: '"Playfair Display", "EB Garamond", Georgia, serif',
            mb: 1,
          }}
        >
          {buildWorkDisplayTitle(work)}
        </Typography>
        <Box sx={{display: 'flex', gap: 1, flexWrap: 'wrap'}}>
          <Chip label={work.composer} size="small" color="primary"/>
          {work.genre && (
            <Chip
              label={work.genre}
              size="small"
              color="secondary"
              variant="outlined"
            />
          )}
          {work.period && (
            <Chip
              label={work.period}
              size="small"
              variant="outlined"
            />
          )}
        </Box>
      </CardContent>
    </Card>
  )
}

export default WorkCard

import React from 'react'
import {Box, Button, Typography} from '@mui/material'
import {Link as RouterLink} from 'react-router-dom'
import Layout from '../components/Layout'

function NotFound() {
  return (
    <Layout showFooter={false}>
      <Box
        sx={{
          mt: 4,
          mb: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontFamily: '"Playfair Display", "EB Garamond", Georgia, serif',
            fontWeight: 700,
            mb: 4,
          }}
        >
          Page not found
        </Typography>

        <Typography
          variant="body1"
          sx={{
            maxWidth: '520px',
            mb: 2,
            color: 'text.secondary',
            lineHeight: 1.8,
          }}
        >
          The page you are looking for does not exist or may have been moved.
        </Typography>

        <Button
          component={RouterLink}
          to="/"
          variant="outlined"
          size="large"
          sx={{
            borderRadius: '9999px',
            px: 4,
            py: 1.2,
            textTransform: 'none',
            fontWeight: 500,
          }}
        >
          Back to Home
        </Button>
      </Box>
    </Layout>
  )
}

export default NotFound

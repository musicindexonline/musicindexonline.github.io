import React, {useState} from 'react'
import {Box, Button, Stack, Typography} from '@mui/material'
import {Link, useNavigate} from 'react-router-dom'
import Layout from '../components/Layout'

function Home() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')

  const handleSearchSubmit = () => {
    const query = searchTerm.trim()
    navigate(query ? `/works?q=${encodeURIComponent(query)}` : '/works')
  }

  return (
    <Layout
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
      onSearchSubmit={handleSearchSubmit}
      showFooter={false}
    >
      <Box
        sx={{
          minHeight: {xs: 'calc(100vh - 104px)', sm: 'calc(100vh - 112px)'},
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2,
          textAlign: 'center',
        }}
      >
        <Typography
          variant="h2"
          component="h1"
          sx={{
            fontFamily: '"Playfair Display", "EB Garamond", Georgia, serif',
            fontWeight: 700,
            fontSize: {xs: '2.25rem', sm: '3rem', md: '3.5rem'},
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
            mb: 3,
          }}
        >
          Music Index Online
        </Typography>

        <Typography
          variant="body1"
          color="text.secondary"
          sx={{
            maxWidth: 720,
            fontFamily: '"EB Garamond", "Times New Roman", Georgia, serif',
            fontSize: {xs: '1.1rem', sm: '1.25rem'},
            fontStyle: 'italic',
            lineHeight: 1.75,
            mb: 5,
          }}
        >
          An open-source catalog of classical masterworks — search, browse and explore.
        </Typography>

        <Stack
          direction="row"
          spacing={{xs: 1.5, sm: 2}}
          sx={{justifyContent: 'center'}}
        >
          <Button
            component={Link}
            to="/works"
            variant="contained"
            color="primary"
            size="large"
            sx={{
              minWidth: {xs: 120, sm: 150},
              py: 1.2,
              px: {xs: 3, sm: 4},
              borderRadius: '9999px',
              fontFamily: '"EB Garamond", Georgia, serif',
              fontSize: '1rem',
              fontWeight: 600,
              textTransform: 'none',
              boxShadow: 'none',
              '&:hover': {boxShadow: 'none'},
            }}
          >
            Works
          </Button>
          <Button
            component={Link}
            to="/readme"
            variant="outlined"
            color="primary"
            size="large"
            sx={{
              minWidth: {xs: 120, sm: 150},
              py: 1.2,
              px: {xs: 3, sm: 4},
              borderRadius: '9999px',
              fontFamily: '"EB Garamond", Georgia, serif',
              fontSize: '1rem',
              fontWeight: 600,
              textTransform: 'none',
            }}
          >
            Readme
          </Button>
        </Stack>
      </Box>
    </Layout>
  )
}

export default Home

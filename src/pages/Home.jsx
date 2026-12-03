import React, {useRef, useState} from 'react'
import {Box, Typography} from '@mui/material'
import {useNavigate} from 'react-router-dom'
import HeroTitle from '../components/home/HeroTitle'
import StaffLines from '../components/home/StaffLines'
import Layout from '../components/Layout'
import './Home.css'

function Home() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const heroRef = useRef(null)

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
      fullWidth
    >
      <Box ref={heroRef} className="home-hero">
        <Box className="home-score">
          <Box className="score-stage">
            <StaffLines interactionRef={heroRef}/>
            <HeroTitle/>
          </Box>
        </Box>

        <Box className="home-description-wrap">
          <Typography component="p" className="home-description">
            An open-source catalog of classical masterworks — search, browse and explore.
          </Typography>
        </Box>
      </Box>
    </Layout>
  )
}

export default Home

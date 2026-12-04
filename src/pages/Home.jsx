import React, {useEffect, useRef, useState} from 'react'
import {Box, Typography} from '@mui/material'
import HeroTitle from '../components/home/HeroTitle'
import HomeMenuButton from '../components/home/HomeMenuButton'
import HomeNavigation from '../components/home/HomeNavigation'
import StaffLines from '../components/home/StaffLines'
import Layout from '../components/Layout'
import './Home.css'

function Home() {
  const [menuOpen, setMenuOpen] = useState(false)
  const heroRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const toolbarAction = (
    <HomeMenuButton
      open={menuOpen}
      onClick={() => setMenuOpen((open) => !open)}
    />
  )

  const handleHomeClick = () => {
    if (!menuOpen) setMenuOpen(true)
  }

  const handleHomeWheel = () => {
    if (!menuOpen) setMenuOpen(true)
  }

  return (
    <Layout
      toolbarAction={toolbarAction}
      showFooter={false}
      fullWidth
    >
      <Box
        ref={heroRef}
        className={`home-hero ${menuOpen ? 'is-menu-open' : ''}`}
        onClick={handleHomeClick}
        onWheel={handleHomeWheel}
      >
        <Box className="home-main" aria-hidden={menuOpen}>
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
        <HomeNavigation open={menuOpen} onClose={() => setMenuOpen(false)}/>
      </Box>
    </Layout>
  )
}

export default Home

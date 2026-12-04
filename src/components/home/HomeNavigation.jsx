import React, {useState} from 'react'
import {Box} from '@mui/material'
import {Link as RouterLink} from 'react-router-dom'
import {BRAVURA_CLEFS} from './bravuraClefs.mjs'
import NavWord from './NavWord'
import StaffLines from './StaffLines'

const NAV_ITEMS = [
  {label: 'WORKS', to: '/works', clef: 'treble'},
  {label: 'SETTINGS', to: '/settings', clef: 'alto'},
  {label: 'ABOUT', to: '/about', clef: 'bass'},
]

function Clef({type}) {
  const clef = BRAVURA_CLEFS[type]

  return (
    <svg
      className={`nav-clef nav-clef--${type}`}
      viewBox={`0 0 ${clef.width} ${clef.height}`}
      aria-hidden="true"
      style={{'--clef-aspect': clef.width / clef.height}}
    >
      <path d={clef.path}/>
    </svg>
  )
}

function HomeNavigation({open, onClose}) {
  const [activeIndex, setActiveIndex] = useState(null)

  const handleClick = (event) => {
    if (event.target.closest('.home-nav-item')) return
    onClose?.()
  }

  return (
    <Box
      component="nav"
      className="home-navigation"
      aria-label="Main navigation"
      aria-hidden={!open}
      onClick={handleClick}
    >
      {NAV_ITEMS.map((item, index) => (
        <RouterLink
          key={item.label}
          to={item.to}
          className={`home-nav-item ${activeIndex === index ? 'is-active' : ''}`}
          style={{'--nav-index': index}}
          tabIndex={open ? 0 : -1}
          onPointerEnter={() => setActiveIndex(index)}
          onPointerLeave={() => setActiveIndex(null)}
          onFocus={() => setActiveIndex(index)}
          onBlur={() => setActiveIndex(null)}
        >
          <span className="nav-score-decoration" aria-hidden="true">
            <StaffLines interactionSelector=".home-nav-item"/>
            <Clef type={item.clef}/>
          </span>
          <span className="nav-title-wrap" aria-hidden="true">
            <NavWord text={item.label}/>
          </span>
          <span className="nav-accessibility-label">{item.label}</span>
        </RouterLink>
      ))}
    </Box>
  )
}

export default HomeNavigation

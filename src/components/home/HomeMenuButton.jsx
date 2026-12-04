import React from 'react'

function HomeMenuButton({open, onClick}) {
  return (
    <button
      type="button"
      className={`home-menu-button ${open ? 'is-open' : ''}`}
      aria-label={open ? 'Close navigation' : 'Open navigation'}
      aria-expanded={open}
      onClick={onClick}
    >
      <span className="home-menu-bar home-menu-bar--top"/>
      <span className="home-menu-bar home-menu-bar--bottom"/>
    </button>
  )
}

export default HomeMenuButton

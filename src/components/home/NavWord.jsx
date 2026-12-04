import React from 'react'
import {PLAYFAIR_GLYPHS as PLAYFAIR_REGULAR_GLYPHS} from './playfairRegularGlyphs.mjs'

const WORD_HEIGHT = 1000
const LETTER_GAP = 56

function buildWord(word) {
  let x = 0
  const glyphs = []

  for (const letter of word) {
    const glyph = PLAYFAIR_REGULAR_GLYPHS[letter]
    if (!glyph) continue
    const scale = WORD_HEIGHT / glyph.height
    glyphs.push({
      key: `${letter}-${glyphs.length}`,
      path: glyph.path,
      x,
      scale,
    })
    x += glyph.width * scale + LETTER_GAP
  }

  return {
    glyphs,
    width: Math.max(0, x - LETTER_GAP),
  }
}

function NavWord({text}) {
  const word = buildWord(text)

  return (
    <svg
      className="nav-word"
      viewBox={`0 0 ${word.width} ${WORD_HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{'--word-ratio': word.width / WORD_HEIGHT}}
    >
      {word.glyphs.map((glyph) => (
        <g
          key={glyph.key}
          transform={`translate(${glyph.x} 0) scale(${glyph.scale})`}
        >
          <path d={glyph.path}/>
        </g>
      ))}
    </svg>
  )
}

export default NavWord

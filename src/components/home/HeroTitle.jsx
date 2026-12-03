import React from 'react'
import {PLAYFAIR_GLYPHS} from './playfairGlyphs.mjs'

const WORDS = [
  {text: 'MUSIC', className: 'score-word--music'},
  {text: 'INDEX', className: 'score-word--index'},
  {text: 'ONLINE', className: 'score-word--online'},
]

function Glyph({letter, initial}) {
  const glyph = PLAYFAIR_GLYPHS[letter]
  if (!glyph) return null

  return (
    <svg
      className={`score-glyph ${initial ? 'score-letter--initial' : 'score-letter--rest'}`}
      viewBox={`0 0 ${glyph.width} ${glyph.height}`}
      role="presentation"
      focusable="false"
      style={{'--glyph-aspect': glyph.width / glyph.height}}
    >
      <path d={glyph.path}/>
    </svg>
  )
}

function HeroTitle() {
  return (
    <h1 className="hero-score-title" aria-label="Music Index Online">
      {WORDS.map((word, wordIndex) => (
        <span
          key={word.text}
          className={`score-word ${word.className}`}
          style={{'--word-index': wordIndex}}
          aria-hidden="true"
        >
          {[...word.text].map((letter, letterIndex) => (
            <Glyph
              key={`${letter}-${letterIndex}`}
              letter={letter}
              initial={letterIndex === 0}
            />
          ))}
        </span>
      ))}
    </h1>
  )
}

export default HeroTitle

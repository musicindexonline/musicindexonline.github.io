import React, {useEffect, useRef} from 'react'

const POINT_XS = Array.from({length: 41}, (_, index) => index / 40)
const LINE_COUNT = 5
const HORIZONTAL_SIGMA = 0.025
const MAX_BEND_PX = 12

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function smoothPath(points) {
  if (points.length < 2) return ''

  let path = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`
  for (let index = 0; index < points.length - 1; index++) {
    const previous = points[Math.max(0, index - 1)]
    const current = points[index]
    const next = points[index + 1]
    const afterNext = points[Math.min(points.length - 1, index + 2)]
    const control1 = [
      current[0] + (next[0] - previous[0]) / 6,
      current[1] + (next[1] - previous[1]) / 6,
    ]
    const control2 = [
      next[0] - (afterNext[0] - current[0]) / 6,
      next[1] - (afterNext[1] - current[1]) / 6,
    ]
    path += ` C ${control1[0].toFixed(2)} ${control1[1].toFixed(2)}, `
      + `${control2[0].toFixed(2)} ${control2[1].toFixed(2)}, `
      + `${next[0].toFixed(2)} ${next[1].toFixed(2)}`
  }
  return path
}

function StaffLines({interactionRef, interactionSelector = '.home-hero'}) {
  const svgRef = useRef(null)
  const pathRefs = useRef([])

  useEffect(() => {
    const svgElement = svgRef.current
    const interactionElement = interactionRef?.current
      || svgElement?.closest(interactionSelector)
    if (!interactionElement || !svgElement) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(pointer: fine)')
    const offsets = new Array(LINE_COUNT).fill(0)
    const size = {width: 0, height: 0}
    let frame = null
    let active = false
    let pointerInside = false
    let pointerTargetX = null
    let pointerTargetY = null
    let pointerX = null
    let pointerY = null
    let velocityY = 0
    let previousPointerY = null

    const lineY = (index) => size.height * index / (LINE_COUNT - 1)

    const updatePath = (lineIndex, offsetPx = 0) => {
      const baseline = lineY(lineIndex)
      const points = POINT_XS.map((x) => {
        let localOffset = 0
        if (offsetPx !== 0 && pointerX !== null) {
          const horizontalInfluence = Math.exp(
            -Math.pow((x - pointerX) / HORIZONTAL_SIGMA, 2),
          )
          const edgeWeight = Math.sin(Math.PI * x)
          localOffset = offsetPx * horizontalInfluence * edgeWeight
        }
        return [x * size.width, baseline + localOffset]
      })
      pathRefs.current[lineIndex]?.setAttribute('d', smoothPath(points))
    }

    const drawAllPaths = () => {
      for (let index = 0; index < LINE_COUNT; index++) {
        updatePath(index, offsets[index])
      }
    }

    const resize = () => {
      const rectangle = svgElement.getBoundingClientRect()
      size.width = rectangle.width
      size.height = rectangle.height
      if (size.width > 0 && size.height > 0) drawAllPaths()
    }

    const draw = () => {
      if (pointerX !== null && pointerY !== null) {
        pointerX += (pointerTargetX - pointerX) * 0.2
        pointerY += (pointerTargetY - pointerY) * 0.22
      }

      let moving = false
      const existingBendingLine = offsets.findIndex((offset) => offset !== 0)
      const activeLine = pointerInside && pointerY !== null
        ? clamp(Math.round(pointerY * (LINE_COUNT - 1)), 0, LINE_COUNT - 1)
        : existingBendingLine

      for (let index = 0; index < LINE_COUNT; index++) {
        if (activeLine !== index) {
          offsets[index] = 0
          updatePath(index)
          continue
        }

        const verticalDistance = pointerY * size.height - lineY(index)
        const velocityPixels = velocityY * size.height
        const direction = Math.sign(verticalDistance || velocityPixels || 1)
        const targetOffset = pointerInside
          ? clamp(
              verticalDistance * 0.25
                + velocityPixels * 0.35
                + direction * 4,
              -MAX_BEND_PX,
              MAX_BEND_PX,
            )
          : 0
        const nextOffset = offsets[index]
          + (targetOffset - offsets[index]) * 0.16
        offsets[index] = Math.abs(nextOffset) < 0.03 ? 0 : nextOffset
        if (offsets[index] !== 0) moving = true
        updatePath(index, offsets[index])
      }

      velocityY *= 0.78
      if (moving || pointerInside) {
        frame = window.requestAnimationFrame(draw)
      } else {
        frame = null
        active = false
      }
    }

    const startDrawing = () => {
      if (!active) {
        active = true
        frame = window.requestAnimationFrame(draw)
      }
    }

    const handlePointerMove = (event) => {
      if (reducedMotion.matches || !finePointer.matches) return
      const rectangle = svgElement.getBoundingClientRect()
      if (rectangle.width === 0 || rectangle.height === 0) return

      pointerTargetX = clamp((event.clientX - rectangle.left) / rectangle.width, 0, 1)
      pointerTargetY = clamp((event.clientY - rectangle.top) / rectangle.height, 0, 1)
      if (pointerX === null || pointerY === null) {
        pointerX = pointerTargetX
        pointerY = pointerTargetY
      }
      if (previousPointerY !== null) {
        velocityY = clamp(pointerTargetY - previousPointerY, -0.08, 0.08)
      }
      previousPointerY = pointerTargetY
      pointerInside = true
      startDrawing()
    }

    const handlePointerLeave = () => {
      pointerInside = false
      previousPointerY = null
      velocityY = 0
      startDrawing()
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(svgElement)
    resize()
    interactionElement.addEventListener('pointermove', handlePointerMove)
    interactionElement.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      resizeObserver.disconnect()
      interactionElement.removeEventListener('pointermove', handlePointerMove)
      interactionElement.removeEventListener('pointerleave', handlePointerLeave)
      if (frame !== null) window.cancelAnimationFrame(frame)
    }
  }, [interactionRef, interactionSelector])

  return (
    <svg ref={svgRef} className="staff-lines" aria-hidden="true">
      {Array.from({length: LINE_COUNT}, (_, index) => (
        <path
          key={index}
          ref={(element) => {
            pathRefs.current[index] = element
          }}
          className="staff-line"
          style={{'--line-index': index}}
          pathLength="1"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}

export default StaffLines

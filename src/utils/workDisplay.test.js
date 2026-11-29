import {describe, expect, it} from 'vitest'
import {buildWorkDisplayTitle} from './workDisplay'

describe('work display title', () => {
  it('adds the primary identifier and alias when present', () => {
    expect(buildWorkDisplayTitle({
      title: 'Symphony No. 2 in C Minor',
      titleAlias: 'Resurrection',
      identifierDetails: [
        {display: 'GMW 29', primary: false},
        {display: 'GMW 30', primary: true},
      ],
    })).toBe("Symphony No. 2 in C Minor, GMW 30 'Resurrection'")
  })

  it('omits optional title parts when absent', () => {
    expect(buildWorkDisplayTitle({
      title: 'Symphony No. 1',
      titleAlias: '',
      identifierDetails: [],
    })).toBe('Symphony No. 1')
  })
})

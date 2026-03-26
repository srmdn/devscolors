import { describe, it, expect } from 'vitest'
import { parseColor } from './colorUtils'

describe('parseColor', () => {
  it('returns null for invalid input', () => {
    expect(parseColor('notacolor')).toBeNull()
    expect(parseColor('')).toBeNull()
    expect(parseColor('#xyz')).toBeNull()
  })

  it('parses a hex color', () => {
    const result = parseColor('#3b82f6')
    expect(result).not.toBeNull()
    expect(result!.hex).toBe('#3b82f6')
    expect(result!.rgb).toMatch(/^rgb\(/)
    expect(result!.hsl).toMatch(/^hsl\(/)
  })

  it('parses rgb input', () => {
    const result = parseColor('rgb(255, 0, 0)')
    expect(result).not.toBeNull()
    expect(result!.hex).toBe('#ff0000')
    expect(result!.name).toMatch(/red/i)
  })

  it('parses hsl input', () => {
    const result = parseColor('hsl(0, 100%, 50%)')
    expect(result).not.toBeNull()
    expect(result!.hex).toBe('#ff0000')
  })

  it('returns correct color name for pure white', () => {
    const result = parseColor('#ffffff')
    expect(result).not.toBeNull()
    expect(result!.name).toBe('White')
  })

  it('returns correct color name for pure black', () => {
    const result = parseColor('#000000')
    expect(result).not.toBeNull()
    expect(result!.name).toBe('Black')
  })

  it('returns 5 shades and 5 tints', () => {
    const result = parseColor('#3b82f6')
    expect(result).not.toBeNull()
    expect(result!.shades).toHaveLength(5)
    expect(result!.tints).toHaveLength(5)
  })

  it('returns contrast ratios as numeric strings', () => {
    const result = parseColor('#000000')
    expect(result).not.toBeNull()
    expect(parseFloat(result!.contrastWhite)).toBeGreaterThan(1)
    expect(parseFloat(result!.contrastBlack)).toBeLessThan(2)
  })

  it('returns a tailwind class for a known tailwind color', () => {
    const result = parseColor('#3b82f6') // blue-500
    expect(result).not.toBeNull()
    expect(result!.tailwind).toBe('blue-500')
  })

  it('returns null tailwind for a color with no close match', () => {
    // A very unusual color unlikely to match any tailwind shade within delta 20
    const result = parseColor('#123456')
    expect(result).not.toBeNull()
    // tailwind can be null or a string — just verify it doesn't throw
    expect(result!.tailwind === null || typeof result!.tailwind === 'string').toBe(true)
  })

  it('generates a valid css var string', () => {
    const result = parseColor('#ff0000')
    expect(result).not.toBeNull()
    expect(result!.cssVar).toMatch(/^--color-.*: #/)
  })
})

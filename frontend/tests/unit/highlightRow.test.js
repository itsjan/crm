import { highlightRow } from '@/extensions/highlightRow'

describe('highlightRow', () => {
  it('rings the row with the corners of its card and ends without a ring', () => {
    const row = document.createElement('div')
    const card = document.createElement('div')
    card.style.borderRadius = '10px'
    row.appendChild(card)
    document.body.appendChild(row)
    row.animate = vi.fn()
    highlightRow(row)
    const [frames, options] = row.animate.mock.calls[0]
    expect(frames[0]).toEqual({ boxShadow: '0 0 0 2px var(--outline-gray-5)', borderRadius: '10px' })
    expect(frames.at(-1).boxShadow).toBe('0 0 0 2px transparent')
    expect(options.duration).toBeGreaterThan(1000)
    expect(row.getAttribute('style')).toBe(null)
    row.remove()
  })

  it('does nothing without a row or where animations are not supported', () => {
    expect(() => highlightRow(null)).not.toThrow()
    expect(() => highlightRow({})).not.toThrow()
  })
})

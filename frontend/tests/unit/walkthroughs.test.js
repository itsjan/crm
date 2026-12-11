import { fill, findAnchor, isStepPage } from '@/extensions/walkthroughs'

describe('walkthroughs', () => {
  afterEach(() => (document.body.innerHTML = ''))

  it('fills the records of the run into a route and leaves unknown names', () => {
    expect(fill('/deals/{deal}#notes', { deal: 'D-1' })).toBe(
      '/deals/D-1#notes',
    )
    expect(fill('/deals/{deal}', {})).toBe('/deals/{deal}')
    expect(fill(undefined, {})).toBe(undefined)
  })

  it('finds the control of the run’s own record', () => {
    document.body.innerHTML = `
      <div data-walkthrough="row:L-1"></div>
      <div data-walkthrough="row:L-2"></div>`
    const el = findAnchor('row:{lead}', { lead: 'L-2' })
    expect(el).toBe(document.body.children[1])
  })

  it('takes the first control of a list that is on the page', () => {
    document.body.innerHTML = '<span data-walkthrough="notes-tab"></span>'
    expect(findAnchor(['new-note', 'notes-tab'], {})).toBe(
      document.body.firstElementChild,
    )
    document.body.innerHTML += '<button data-walkthrough="new-note"></button>'
    expect(findAnchor(['new-note', 'notes-tab'], {}).tagName).toBe('BUTTON')
  })

  it('knows the step’s own page, not the same page of another record', () => {
    const step = { route: '/deals/{deal}#notes' }
    expect(isStepPage('/deals/D-1', step, { deal: 'D-1' })).toBe(true)
    expect(isStepPage('/deals/D-2', step, { deal: 'D-1' })).toBe(false)
    expect(isStepPage('/leads/L-1', {}, {})).toBe(false)
  })

  it('finds nothing without a control or an anchor', () => {
    expect(findAnchor('convert-to-deal', {})).toBe(null)
    expect(findAnchor(undefined, {})).toBe(null)
  })
})

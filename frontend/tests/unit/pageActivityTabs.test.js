import { activityLayout, newMenuTabs, pageActivityTabs } from '@/extensions/pageActivityTabs'

const values = (page) => pageActivityTabs(page).map((tab) => tab.value)

describe('pageActivityTabs', () => {
  it('gives no activity tab without the key', () => {
    expect(values({})).toEqual([])
    expect(values({ activity_tabs: false })).toEqual([])
  })

  it('gives every activity tab of the CRM, in its order, for true', () => {
    expect(values({ activity_tabs: true })).toEqual([
      'activity', 'emails', 'comments', 'data', 'calls', 'tasks', 'notes', 'attachments',
    ])
  })

  it('gives the tabs a list names, in the order of the list', () => {
    expect(values({ activity_tabs: ['notes', 'activity', 'emails'] })).toEqual([
      'notes', 'activity', 'emails',
    ])
    const [notes] = pageActivityTabs({ activity_tabs: ['notes'] })
    expect(notes).toMatchObject({ name: 'Notes', label: 'Notes' })
    expect(notes.iconLeft).toBeTruthy()
  })

  it('adds no tab for an unknown value or one named twice', () => {
    expect(values({ activity_tabs: ['activity', 'whatsapp', 'items', 'activity', 'tasks'] })).toEqual([
      'activity', 'tasks',
    ])
    expect(values({ activity_tabs: [] })).toEqual([])
  })
})

describe('activityLayout', () => {
  it('is set by activity_tabs on a page without declared tabs', () => {
    expect(activityLayout({ activity_tabs: true })).toBe(true)
    expect(activityLayout({ activity_tabs: ['activity', 'notes'] })).toBe(true)
    expect(activityLayout({ activity_tabs: true, tabs: [] })).toBe(true)
  })

  it('is not set on a page with declared tabs, nor without activity tabs', () => {
    const tabs = [{ value: 'items', label: 'Items', content: 'record_views' }]
    expect(activityLayout({ activity_tabs: ['activity', 'notes'], tabs })).toBe(false)
    expect(activityLayout({ activity_tabs: true, tabs })).toBe(false)
    expect(activityLayout({ tabs })).toBe(false)
    expect(activityLayout({})).toBe(false)
  })

  it('is not set by an empty list, which selects no tab', () => {
    expect(activityLayout({ activity_tabs: [] })).toBe(false)
  })
})

describe('newMenuTabs', () => {
  const shown = ['items', 'activity', 'tasks', 'notes']

  it('limits the New menu to the tabs of a page that selects its activity tabs', () => {
    expect(newMenuTabs({ activity_tabs: ['activity', 'tasks', 'notes'] }, shown)).toEqual(shown)
  })

  it('leaves the menu to the CRM on a page with every activity tab and on Lead and Deal pages', () => {
    // A phone's Deal page hides Calls without telephony, and still offers Log a Call.
    expect(newMenuTabs({ activity_tabs: true }, shown)).toBe(null)
    expect(newMenuTabs({}, ['activity', 'emails', 'comments', 'tasks', 'notes'])).toBe(null)
  })
})

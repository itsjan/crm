import { chooseRecordTab, hashNamesTab } from '@/extensions/chooseRecordTab'

const tabs = ['items', 'summary']
const collectionTab = 'items'

describe('chooseRecordTab', () => {
  it('opens the tab the hash names, also over a selected item and the remembered tab', () => {
    expect(
      chooseRecordTab(tabs, {
        hash: '#summary',
        collectionTab,
        itemSelected: true,
        remembered: 'items',
      }),
    ).toBe('summary')
  })

  it('ignores a hash that names no tab of the page', () => {
    expect(
      chooseRecordTab(tabs, { hash: '#attachments', collectionTab, remembered: 'summary' }),
    ).toBe('summary')
    expect(chooseRecordTab(tabs, { hash: '#attachments', collectionTab })).toBe('items')
  })

  it('opens the collection tab for an address that selects an item and names no tab', () => {
    expect(
      chooseRecordTab(tabs, { collectionTab, itemSelected: true, remembered: 'summary' }),
    ).toBe('items')
  })

  it('does not open a collection tab the page does not have', () => {
    expect(
      chooseRecordTab(['data', 'notes'], { itemSelected: true, remembered: 'notes' }),
    ).toBe('notes')
  })

  it('opens the remembered tab', () => {
    expect(chooseRecordTab(tabs, { collectionTab, remembered: 'summary' })).toBe('summary')
  })

  it('opens the first tab when nothing is remembered or the remembered tab is gone', () => {
    expect(chooseRecordTab(tabs, { collectionTab })).toBe('items')
    expect(chooseRecordTab(tabs, { collectionTab, remembered: 'calls' })).toBe('items')
  })

  it('chooses nothing before the tabs are known', () => {
    expect(chooseRecordTab([], { hash: '#items', remembered: 'items' })).toBe('')
  })

  it('opens the tab of a <tab>/<anchor> hash', () => {
    const page = ['answers', 'activity', 'tasks', 'notes']
    expect(chooseRecordTab(page, { hash: '#notes/x', remembered: 'tasks' })).toBe('notes')
    expect(chooseRecordTab(page, { hash: '#tasks', remembered: 'notes' })).toBe('tasks')
    expect(chooseRecordTab(page, { hash: '#calls/x', remembered: 'tasks' })).toBe('tasks')
  })
})

describe('hashNamesTab', () => {
  it('keeps a hash whose first part is the selected tab, with or without an anchor', () => {
    expect(hashNamesTab('#notes/x', 'notes')).toBe(true)
    expect(hashNamesTab('#notes', 'notes')).toBe(true)
  })

  it('rewrites a hash that names another tab, a row alone or nothing', () => {
    expect(hashNamesTab('#notes/x', 'tasks')).toBe(false)
    expect(hashNamesTab('#x', 'notes')).toBe(false)
    expect(hashNamesTab('', 'answers')).toBe(false)
    expect(hashNamesTab('#answers-x', 'answers')).toBe(false)
  })

  it('names no tab before one is selected', () => {
    expect(hashNamesTab('', '')).toBe(false)
  })
})

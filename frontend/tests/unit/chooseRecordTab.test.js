import { chooseRecordTab } from '@/extensions/chooseRecordTab'

const tabs = ['answers', 'application-attachments']
const collectionTab = 'answers'

describe('chooseRecordTab', () => {
  it('opens the tab the hash names, also over a selected item and the remembered tab', () => {
    expect(
      chooseRecordTab(tabs, {
        hash: '#application-attachments',
        collectionTab,
        itemSelected: true,
        remembered: 'answers',
      }),
    ).toBe('application-attachments')
  })

  it('ignores a hash that names no tab of the page', () => {
    expect(
      chooseRecordTab(tabs, { hash: '#attachments', collectionTab, remembered: 'application-attachments' }),
    ).toBe('application-attachments')
    expect(chooseRecordTab(tabs, { hash: '#attachments', collectionTab })).toBe('answers')
  })

  it('opens the collection tab for an address that selects an item and names no tab', () => {
    expect(
      chooseRecordTab(tabs, { collectionTab, itemSelected: true, remembered: 'application-attachments' }),
    ).toBe('answers')
  })

  it('does not open a collection tab the page does not have', () => {
    expect(
      chooseRecordTab(['data', 'notes'], { itemSelected: true, remembered: 'notes' }),
    ).toBe('notes')
  })

  it('opens the remembered tab', () => {
    expect(chooseRecordTab(tabs, { collectionTab, remembered: 'application-attachments' })).toBe(
      'application-attachments',
    )
  })

  it('opens the first tab when nothing is remembered or the remembered tab is gone', () => {
    expect(chooseRecordTab(tabs, { collectionTab })).toBe('answers')
    expect(chooseRecordTab(tabs, { collectionTab, remembered: 'calls' })).toBe('answers')
  })

  it('chooses nothing before the tabs are known', () => {
    expect(chooseRecordTab([], { hash: '#answers', remembered: 'answers' })).toBe('')
  })
})

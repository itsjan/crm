import { offersAction } from '@/extensions/activityActions'

const actions = [
  { label: 'Email', tab: 'emails' },
  { label: 'Comment', tab: 'comments' },
  { label: 'Log a Call', tab: 'calls' },
  { label: 'Make a Call', tab: 'calls', condition: () => false },
  { label: 'Note', tab: 'notes' },
  { label: 'Task', tab: 'tasks' },
  { label: 'Upload Attachment', tab: 'attachments' },
  { label: 'WhatsApp Message', condition: () => true },
]
const offered = (tabs) => actions.filter((action) => offersAction(action, tabs)).map((action) => action.label)
const crmTabs = ['activity', 'emails', 'comments', 'data', 'calls', 'tasks', 'notes', 'attachments']

describe('offersAction', () => {
  it('offers every action whose condition holds when the page shows every activity tab', () => {
    expect(offered(crmTabs)).toEqual([
      'Email', 'Comment', 'Log a Call', 'Note', 'Task', 'Upload Attachment', 'WhatsApp Message',
    ])
  })

  it('leaves out an action whose tab the page does not show', () => {
    expect(offered(['answers', 'activity', 'emails', 'comments', 'calls', 'tasks', 'notes'])).toEqual([
      'Email', 'Comment', 'Log a Call', 'Note', 'Task', 'WhatsApp Message',
    ])
    expect(offered(['activity', 'notes'])).toEqual(['Note', 'WhatsApp Message'])
  })

  it('offers every action without a list of tabs', () => {
    expect(offered(null)).toEqual(offered(crmTabs))
    expect(offered(undefined)).toEqual(offered(crmTabs))
  })

  it('keeps an action that names no tab, and an action whose condition fails stays out', () => {
    expect(offersAction({ label: 'Other' }, ['activity'])).toBe(true)
    expect(offersAction({ label: 'Make a Call', tab: 'calls', condition: () => false }, crmTabs)).toBe(false)
  })
})

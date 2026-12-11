import { activityTabs } from '@/components/Activities/activityTabs'

// A page's `activity_tabs` is `true` for every activity tab of the CRM, or a list of
// tab values that selects and orders them:
//
//   "activity_tabs": ["activity", "emails", "comments", "calls", "tasks", "notes"]
//
// An unknown value, or one named twice, adds no tab.
export function pageActivityTabs(page) {
  const value = page.activity_tabs
  if (!value) return []
  const all = activityTabs()
  if (!Array.isArray(value)) return all
  return [...new Set(value)].map((name) => all.find((tab) => tab.value === name)).filter(Boolean)
}

// The activity layout: the details panel on the right with its toggle, the header Save
// and Data as the default tab. A page with declared `tabs` keeps its own layout.
export function activityLayout(page) {
  return Boolean(page.activity_tabs) && !page.tabs?.length
}

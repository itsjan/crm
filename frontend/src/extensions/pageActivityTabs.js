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
  const value = page.activity_tabs
  return (Array.isArray(value) ? value.length > 0 : Boolean(value)) && !page.tabs?.length
}

// The tab values that limit the New menu of the activity tabs: only a page that selects its
// activity tabs with a list limits it. Lead and Deal pages, and `activity_tabs: true`, give
// null, so the CRM's own menu (with its own conditions, e.g. the Calls tab on a phone) stays.
export function newMenuTabs(page, tabValues) {
  return Array.isArray(page.activity_tabs) ? tabValues : null
}

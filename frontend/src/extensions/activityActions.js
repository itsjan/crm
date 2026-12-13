// Whether the New menu of the activity tabs offers an action. An action that names its
// tab is offered only when the page shows that tab; `tabs` null offers every action.
export function offersAction(action, tabs) {
  if (action.condition && !action.condition()) return false
  return !tabs || !action.tab || tabs.includes(action.tab)
}

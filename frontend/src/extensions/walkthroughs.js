// Walkthroughs that installed apps register with the hook `crm_walkthroughs`: a list
// of methods, each returning the definitions the user may start. `get_boot`
// (crm/www/crm.py) passes them to the page as `window.walkthroughs`.
//
//   crm_walkthroughs = ["my_app.walkthroughs.get_definitions"]
//
//   {
//     name, title, description,
//     start_method,  // POST { walkthrough }, returns the records of the run, e.g. { lead }
//     check_method,  // { walkthrough, step, ...records }, returns { done, records }
//     steps: [{
//       kind,        // 'info': a card with Next; 'open': done when the page `done_route`
//                    // is open; 'action': done when `check_method` says so
//       title, text, // already translated
//       anchor,      // value of a `data-walkthrough` attribute, or a list: the first found
//       route,       // the step's page, opened when the step begins
//       reload,      // open the page with a page load (a list then shows a new record)
//       done_route,
//     }],
//   }
//
// `anchor`, `route` and `done_route` may name a record of the run, e.g. `/leads/{lead}`.
import { StorageSerializers, useStorage } from '@vueuse/core'

export function getWalkthroughs() {
  return window.walkthroughs || []
}

// The run in progress, { name, step, records }, kept over a reload.
export const run = useStorage('crm_walkthrough', null, localStorage, {
  serializer: StorageSerializers.object,
})

export function fill(text, records) {
  return text?.replace(/\{(\w+)\}/g, (match, key) => records?.[key] ?? match)
}

// Opens the page of a step. A step with `reload` is loaded afresh, so that e.g. a list
// that was open already shows the record the run created.
export function openStep(router, step, records) {
  const route = fill(step?.route, records)
  if (!route) return
  if (step.reload) window.location.assign(router.resolve(route).href)
  else router.push(route)
}

// A step's control is looked for only on the step's own page, so that the bubble never
// points at the same control on another record (e.g. Convert to Deal of another Lead).
export function isStepPage(path, step, records) {
  return path === fill(step?.route, records)?.split('#')[0]
}

export function findAnchor(anchor, records, root = document) {
  for (const key of [].concat(anchor || [])) {
    const el = root.querySelector(`[data-walkthrough="${fill(key, records)}"]`)
    if (el) return el
  }
  return null
}

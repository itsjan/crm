import { parseActivityHash } from '@/utils/activityHash'

// The tab a page with declared `tabs` shows. `tabs` are the values of its tabs, in order.
//
// A hash that names a tab wins, also as `<tab>/<anchor>`, the CRM's form for a row of an
// activity tab such as `#notes/<note>`. Without one, an address that selects an item of the
// record collection opens the collection's tab, then the remembered tab, then the first.
export function chooseRecordTab(tabs, { hash = '', collectionTab, itemSelected, remembered } = {}) {
  const named = parseActivityHash(hash).tab
  if (tabs.includes(named)) return named
  if (itemSelected && tabs.includes(collectionTab)) return collectionTab
  if (tabs.includes(remembered)) return remembered
  return tabs[0] ?? ''
}

// Whether the address hash already names the selected tab. The page keeps such a hash, so
// the anchor of `<tab>/<anchor>` stays for the activity tab to scroll to.
export function hashNamesTab(hash, tab) {
  return Boolean(tab) && parseActivityHash(hash).tab === tab
}

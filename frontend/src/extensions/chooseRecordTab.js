// The tab a page with declared `tabs` shows. `tabs` are the values of its tabs, in order.
//
// A hash that names a tab wins. Without one, an address that selects an item of the
// record collection opens the collection's tab, then the remembered tab, then the first.
export function chooseRecordTab(tabs, { hash = '', collectionTab, itemSelected, remembered } = {}) {
  const named = hash.replace(/^#/, '')
  if (tabs.includes(named)) return named
  if (itemSelected && tabs.includes(collectionTab)) return collectionTab
  if (tabs.includes(remembered)) return remembered
  return tabs[0] ?? ''
}

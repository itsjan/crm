import { getRecordRoute, getRegisteredPage } from './pages'

// Where the CRM opens the record a task refers to: the page registered for its type, and a
// Lead and a Deal as before. A record without a page in the CRM gets no route.
export function taskRecordRoute(doctype, docname) {
  if (!doctype || !docname) return
  if (doctype == 'CRM Lead')
    return { name: 'Lead', params: { leadId: docname } }
  return getRecordRoute(doctype, docname)
}

// What the open action and the board button call the record, untranslated: the page's
// record_label, else its label_singular, else the type without "CRM ".
export function taskRecordLabel(doctype) {
  const page = getRegisteredPage(doctype)
  return (
    page?.record_label || page?.label_singular || doctype?.replace('CRM ', '')
  )
}

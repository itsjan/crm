import { call } from 'frappe-ui'
import router from '@/router'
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

// The server maps the record of every notification that is not a Deal's to a Lead, but names
// the task: when such a task notification is opened, the task's reference type is read with
// one permission-checked call. A task that cannot be read opens as the server says.
// Bound as a capture listener, so that it runs before RouterLink's own navigation.
export async function openTaskNotification(notification, event) {
  if (
    notification.notification_type_doctype != 'CRM Task' ||
    notification.route_name == 'Deal'
  )
    return
  event.preventDefault()
  const task = await call('frappe.client.get_value', {
    doctype: 'CRM Task',
    filters: { name: notification.notification_type_doc },
    fieldname: 'reference_doctype',
  }).catch(() => null)
  const route = taskRecordRoute(
    task?.reference_doctype || 'CRM Lead',
    notification.reference_name,
  )
  if (route) router.push({ ...route, hash: notification.hash })
}

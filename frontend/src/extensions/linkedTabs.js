// Tabs of linked records.
//
// An installed app registers a tab in its hooks.py:
//
//   crm_linked_tabs = [{
//       "parent_doctype": "CRM Deal",   # the page that gets the tab
//       "doctype": "Project Note",         # the records listed
//       "link_field": "deal",           # their field that names the page's record
//       "label": "Project Notes",       # tab name
//       "add_label": "Add Project Note",  # optional, text of the button
//       "columns": ["title", "status"],
//       # optional: in the creation dialog, the picker of the field `deal` offers only
//       # records whose field `organization` is the page's record
//       "add_filters": {"deal": "organization"},
//       # optional: the order of the rows, newest first without it
//       "order_by": "sequence asc, creation asc",
//       # optional: shorter column headings, by field
//       "column_labels": {"is_rd": "R&D"},
//   }]
//
// `get_boot` (crm/www/crm.py) passes the hook to the page as `window.linked_tabs`.
import FileTextIcon from '@/components/Icons/FileTextIcon.vue'
import { createDocument } from '@/composables/document'
import { useDocument } from '@/data/document'
import { createListResource, createResource } from 'frappe-ui'
import { computed } from 'vue'

const slug = (doctype) => doctype.toLowerCase().replace(/ /g, '-')

export function linkedTabs(parentDoctype, docname) {
  return (window.linked_tabs || [])
    .filter((t) => t.parent_doctype === parentDoctype)
    .map((t) => {
      // An attachment tab supplies permission-checked rows of { file, records }
      // and a method that opens or creates a linked record for a direct upload.
      const list = t.attachments ? createResource({
        url: t.attachments.list_method,
        params: { parent: docname },
        auto: true,
      }) : createListResource({
        type: 'list',
        doctype: t.doctype,
        cache: ['linkedTab', t.doctype, docname],
        fields: ['name', ...t.columns],
        filters: { [t.link_field]: docname },
        orderBy: t.order_by || 'creation desc',
        // the count on the tab is the number of rows fetched
        pageLength: 100,
        auto: true,
      })
      return {
        name: t.label,
        // the value is the address hash and the remembered last tab: no space or slash
        value: t.attachments ? 'attachments' : slug(t.doctype),
        previousValue: t.attachments ? slug(t.doctype) : undefined,
        label: __(t.label),
        iconLeft: FileTextIcon,
        count: computed(() => list.data?.length ?? 0),
        linked: {
          ...t,
          list,
          deskRoute: `/desk/${slug(t.doctype)}`,
          // opens the CRM's creation dialog with the page's record filled in
          add: () => {
            // set on every opening: the dialog of a DocType is shared by all pages
            useDocument(t.doctype).document.fieldPropertyOverrides =
              Object.fromEntries(
                Object.entries(t.add_filters || {}).map(([field, key]) => [
                  field,
                  { link_filters: JSON.stringify({ [key]: docname }) },
                ]),
              )
            createDocument(t.doctype, { [t.link_field]: docname }, null, () =>
              list.reload(),
            )
          },
        },
      }
    })
}

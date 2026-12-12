import { taskRecordRoute, taskRecordLabel } from '@/extensions/taskRecords' // fund: the page of the note's record

export class FCRMNote {
  onRender() {
    if (this.doc.reference_doctype && this.doc.reference_docname) {
      let label = __(taskRecordLabel(this.doc.reference_doctype)) // fund: the page's label

      this.actions = [
        {
          name: 'Redirect Action',
          label: __('Open {0}', [label]),
          onClick: (close) => {
            if (!this.doc.reference_docname) return
            // fund: a record with a registered page opens that page, not a Lead
            let route =
              this.doc.reference_doctype != 'CRM Lead' &&
              taskRecordRoute(
                this.doc.reference_doctype,
                this.doc.reference_docname,
              )
            if (route) {
              this.router.push(route)
              return close?.()
            }
            let name =
              this.doc.reference_doctype == 'CRM Deal' ? 'Deal' : 'Lead'
            let params = { leadId: this.doc.reference_docname }
            if (name == 'Deal') {
              params = { dealId: this.doc.reference_docname }
            }
            this.router.push({ name: name, params: params })
            close?.()
          },
        },
      ]
    }
  }
}

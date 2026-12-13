import { fromAllDayDueDate, toAllDayDueDate } from '@/utils/task'
import { taskRecordRoute, taskRecordLabel } from '@/extensions/taskRecords' // fund: the page of the task's record

export class CRMTask {
  onRender() {
    this.setDueDateType()

    // fund: the page registered for the record's type, or a Lead or a Deal; no action without one
    if (
      taskRecordRoute(this.doc.reference_doctype, this.doc.reference_docname)
    ) {
      let label = __(taskRecordLabel(this.doc.reference_doctype)) // fund: the page's label

      this.actions = [
        {
          name: 'Redirect Action',
          label: __('Open {0}', [label]),
          onClick: (close) => {
            // fund: as the condition above
            let route = taskRecordRoute(
              this.doc.reference_doctype,
              this.doc.reference_docname,
            )
            if (!route) return
            this.router.push(route)
            close?.()
          },
        },
      ]
    }
  }

  all_day() {
    this.doc.due_date = this.doc.all_day
      ? toAllDayDueDate(this.doc.due_date)
      : fromAllDayDueDate(this.doc.due_date)
    this.setDueDateType()
  }

  setDueDateType() {
    this.setFieldProperty(
      'due_date',
      'fieldtype',
      this.doc.all_day ? 'Date' : 'Datetime',
    )
  }
}

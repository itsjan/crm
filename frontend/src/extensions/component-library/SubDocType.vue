<script setup>
import { provide, ref } from 'vue'
import { Badge, Button } from 'frappe-ui'
import Grid from '@/components/Controls/Grid.vue'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
const rows = ref([])
const revision = ref(0)

function resetRows() {
  rows.value = days.map((workday, index) => ({
    name: `sample-${workday}`,
    idx: index + 1,
    workday,
    start_time: '09:00:00',
    end_time: workday === 'Friday' ? '15:00:00' : '17:00:00',
  }))
  // Grid owns the selection and open row state. Reset those with the data.
  revision.value++
}
resetRows()

// Inline time pickers and the row dialog use the parent form's change handler.
provide('triggerOnChange', (field, value, row) => {
  row[field] = value
})
</script>

<template>
  <div class="min-w-0">
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 text-base-medium text-ink-gray-9">
          Palvelusopimuksen työajat
          <Badge :label="String(rows.length)" />
        </div>
        <p class="mt-1 text-sm text-ink-gray-6">
          CRM Service Day · Muutokset näkyvät vain tässä esimerkissä.
        </p>
      </div>
      <Button label="Palauta esimerkkirivit" icon-left="lucide-rotate-ccw" @click="resetRows" />
    </div>
    <div class="-mx-2 overflow-x-auto p-2" role="region" aria-label="Työajat" tabindex="0">
      <Grid
        :key="revision"
        v-model="rows"
        class="min-w-[31rem]"
        doctype="CRM Service Day"
        parent-doctype="CRM Service Level Agreement"
        parent-fieldname="working_hours"
        lock-layout
      />
    </div>
  </div>
</template>

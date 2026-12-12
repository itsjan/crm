<template>
  <!-- A section of the details panel, as SidePanelLayout draws one, holding the CRM
       dashboard's donut and the same numbers as text. -->
  <div class="record-details-chart border-b">
    <div class="p-1 sm:p-3">
      <Section
        labelClass="px-2 font-semibold"
        headerClass="h-8"
        :label="config.title"
      >
        <div class="mt-3 px-3">
          <div v-if="chart.total" class="relative h-44">
            <DonutChart
              :title="config.title"
              :data="chart.rows"
              :category="config.categoryColumn"
              :value="config.valueColumn"
              :palette="chart.palette"
              :maxSlices="chart.rows.length"
              :centerLabel="config.centerLabel"
              :hiddenSlices="noneHidden"
              @update:hiddenSlices="() => {}"
            >
              <template #center="{ formattedValue, label }">
                <div
                  class="text-center text-xl font-semibold tabular-nums text-ink-gray-8"
                >
                  {{ formattedValue }}
                </div>
                <div class="break-words text-center text-xs text-ink-gray-5">
                  {{ label }}
                </div>
              </template>
            </DonutChart>
            <!-- The ring's edges, as frappe-ui draws it: radii 64 % and 90 % of half the
                 plot's height, in a square as tall as the plot. -->
            <div
              v-if="chart.outline"
              class="pointer-events-none absolute inset-0 flex justify-center"
              aria-hidden="true"
            >
              <div class="relative aspect-square h-full">
                <span
                  v-for="inset in ['5%', '18%']"
                  :key="inset"
                  class="absolute rounded-full border"
                  :style="{ inset, borderColor: chart.outline }"
                />
              </div>
            </div>
          </div>
          <ul class="mb-1 flex flex-col gap-1.5" :class="{ 'mt-3': chart.total }">
            <li
              v-for="(item, index) in chart.list"
              :key="index"
              class="flex items-center gap-2 text-sm leading-5 text-ink-gray-8"
            >
              <span
                class="size-2.5 shrink-0 rounded-full"
                :class="{ border: item.border }"
                :style="{
                  backgroundColor: item.color,
                  borderColor: item.border || undefined,
                }"
                aria-hidden="true"
              />
              <span class="min-w-0 flex-1">{{ item.label }}</span>
              <span class="tabular-nums">{{ item.value }}</span>
            </li>
          </ul>
          <!-- The editor's own actions, e.g. a refresh of what the chart counts. -->
          <div v-if="config.actions?.length" class="mb-1 mt-3 flex flex-wrap gap-2">
            <Button
              v-for="action in config.actions"
              :key="action.label"
              :label="action.label"
              @click="action.onClick"
            />
          </div>
        </div>
      </Section>
    </div>
  </div>
</template>

<script setup>
import { useMutationObserver } from '@vueuse/core'
import { Button } from 'frappe-ui'
import { DonutChart } from 'frappe-ui/charts'
import { computed, ref } from 'vue'
import Section from '@/components/CollapsibleSection.vue'
import { detailsChart } from './detailsChart'

const props = defineProps({ config: { type: Object, required: true } })

// No slice can be hidden: the chart's legend is not shown, and its list is ours.
const noneHidden = []

// The colours are read again when the theme or the look changes.
const look = ref(0)
useMutationObserver(document.documentElement, () => look.value++, {
  attributeFilter: ['class', 'data-theme', 'data-crm-accent'],
})

// echarts takes concrete colours only. A property's own value can hold `calc()` or
// `color-mix()`, so it is read as the computed colour of a probe styled with it.
const chart = computed(() => {
  void look.value
  const root = document.documentElement
  const styles = getComputedStyle(root)
  const probe = root.appendChild(document.createElement('i'))
  try {
    return detailsChart(props.config, (property) => {
      if (!styles.getPropertyValue(property).trim()) return ''
      probe.style.color = `var(${property})`
      return getComputedStyle(probe).color
    })
  } finally {
    probe.remove()
  }
})
</script>

<style scoped>
/* The section's heading names the chart, and the list under it replaces the legend. */
.record-details-chart :deep([data-slot='chart-header']),
.record-details-chart :deep([data-slot='chart-legend']) {
  display: none;
}
.record-details-chart :deep([data-slot='chart-plot']) {
  padding-bottom: 0;
}
</style>

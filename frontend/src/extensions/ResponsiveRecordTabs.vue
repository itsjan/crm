<template>
  <Tabs v-model="selected" class="record-tabs">
    <div ref="bar" class="record-tabs-bar">
      <TabList class="record-tabs-list" :aria-label="__('Views')">
        <TabTrigger
          v-for="tab in tabs"
          :key="tab.value"
          ref="triggers"
          :data-view="tab.value"
          :value="tab.value"
          :label="tab.label"
          :icon-left="tab.iconLeft"
          :disabled="!visible.has(tab.value)"
          :class="{ 'off-rail': !visible.has(tab.value) }"
        >
          <template #suffix="{ active }">
            <slot name="tab-suffix" :tab="tab" :active="active" />
          </template>
        </TabTrigger>
      </TabList>
      <div ref="menu" class="record-tabs-menu" :class="{ 'off-rail': !options.length }" :inert="!options.length">
        <Dropdown :options="options" align="end">
          <template #trigger>
            <Button icon-right="lucide-chevron-down" :aria-label="visible.size === 1 ? __('Switch view') : __('More views')">
              <span class="menu-label">
                <span :class="{ invisible: visible.size === 1 }" :aria-hidden="visible.size === 1">{{ __('More views') }}</span>
                <span :class="{ invisible: visible.size !== 1 }" :aria-hidden="visible.size !== 1">{{ __('Switch view') }}</span>
              </span>
            </Button>
          </template>
        </Dropdown>
      </div>
    </div>
    <!-- A `keepMounted` tab keeps its content, and what the user typed there, while another
         tab is selected: hidden, and out of reach of the pointer and the keyboard. -->
    <TabPanel
      v-for="tab in tabs"
      :key="tab.value"
      :value="tab.value"
      v-bind="tab.keepMounted ? { forceMount: true, hidden: tab.value !== selected, inert: tab.value !== selected } : {}"
    >
      <slot name="tab-panel" :tab="tab" />
    </TabPanel>
  </Tabs>
</template>

<script setup>
import { computed, ref, shallowRef, unref } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import { Button, Dropdown, Tabs, TabList, TabPanel, TabTrigger } from 'frappe-ui'

const props = defineProps({ tabs: { type: Array, required: true } })
const selected = defineModel({ type: String, required: true })
const bar = ref(null)
const menu = ref(null)
const triggers = ref([])
const measurements = shallowRef(null)

// Hidden triggers keep their intrinsic widths for translated labels, changing
// badges and font sizes. Disabled triggers stay out of arrow-key navigation.
const measuredElements = computed(() => [
  bar.value, menu.value, ...triggers.value.map(trigger => trigger.$el),
].filter(Boolean))
useResizeObserver(measuredElements, () => {
  if (!bar.value || !menu.value || !triggers.value.length) return
  const list = bar.value.querySelector('[role="tablist"]')
  const style = getComputedStyle(bar.value)
  const listStyle = getComputedStyle(list)
  // The theme gives the tab row its own margin, border and padding.
  const inset = ['marginLeft', 'marginRight', 'borderLeftWidth', 'borderRightWidth', 'paddingLeft', 'paddingRight']
    .reduce((sum, side) => sum + parseFloat(listStyle[side]), 0)
  measurements.value = {
    available: bar.value.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - inset,
    menu: menu.value.getBoundingClientRect().width + parseFloat(style.columnGap)
      + parseFloat(getComputedStyle(menu.value).marginRight),
    gap: parseFloat(listStyle.columnGap) || 0,
    widths: new Map(triggers.value.map(({ $el }) => [$el.dataset.view, $el.getBoundingClientRect().width])),
  }
})

const visible = computed(() => {
  const values = props.tabs.map(tab => tab.value)
  const size = measurements.value
  if (!size || values.some(value => !size.widths.has(value))) return new Set(values)
  const total = values.reduce((width, value) => width + size.widths.get(value), 0)
  if (total + (values.length - 1) * size.gap <= size.available) return new Set(values)

  const result = new Set([selected.value])
  if (size.available < 420) return result
  let remaining = size.available - size.menu - (size.widths.get(selected.value) || 0)
  const priority = ['data', 'activity', ...props.tabs.filter(tab => tab.linked).map(tab => tab.value), ...values]
  for (const value of new Set(priority)) {
    if (result.has(value) || !size.widths.has(value)) continue
    const width = size.widths.get(value) + size.gap
    if (width <= remaining) {
      result.add(value)
      remaining -= width
    }
  }
  return result
})
const options = computed(() => props.tabs.filter(tab => !visible.value.has(tab.value)).map(tab => ({
  label: tab.linked ? `${tab.label} (${unref(tab.count)})` : tab.label,
  icon: tab.iconLeft,
  onClick: () => { selected.value = tab.value },
})))
</script>

<style scoped>
.record-tabs-bar {
  position: relative;
  container-type: inline-size;
  display: flex;
  align-items: center;
  flex: none;
  gap: .5rem;
  padding-inline: 0 .75rem;
  overflow: hidden;
  border-bottom: 1px solid var(--outline-gray-1);
}
/* The tab row of the Deal page (pages/Deal.vue); the bar's border completes its 45 px. */
.record-tabs-bar .record-tabs-list {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  overflow: clip;
  padding-inline: 1.25rem;
  border: 0;
  column-gap: 22px;
}
.record-tabs-list :deep([role='tab']) {
  flex: none;
  padding-inline: .25rem;
  white-space: nowrap;
}
.record-tabs-list :deep([data-slot='tab-indicator']) { --tw-translate-y: 0px; }
.record-tabs-bar .off-rail {
  position: absolute;
  inset-inline-start: 0;
  visibility: hidden;
  pointer-events: none;
}
.record-tabs-menu { flex: none; }
.menu-label { display: grid; }
.menu-label > span { grid-area: 1 / 1; }
@container (max-width: 18rem) {
  .menu-label { display: none; }
  .record-tabs-list :deep([aria-selected="true"]) {
    max-width: 100%;
    overflow: hidden;
  }
}
.record-tabs > :deep([role='tabpanel']:not([hidden])) {
  display: flex;
  flex-direction: column;
}
</style>

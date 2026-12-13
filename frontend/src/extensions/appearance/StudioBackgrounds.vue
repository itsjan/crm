<script setup>
import { computed, ref, useId, watch } from 'vue'
import { TabButtons } from 'frappe-ui'
import { useElementSize } from '@vueuse/core'
import { useAccentStore } from './accents'
import { studioGroups } from './studio'

const props = defineProps({ labels: { type: Object, required: true } })
const store = useAccentStore()
const name = useId()
const picker = ref(null)
const { width } = useElementSize(picker)

function label(item) {
  return props.labels.studioLabels?.[item.id] || props.labels[item.id] || __(item.label)
}

// Browsing a group is local to this picker. Only choosing a picture saves it.
const tabs = computed(() => studioGroups.map(group => ({ value: group.id, label: label(group) })))
const current = ref()
watch(() => store.backdrop, id => {
  const selected = studioGroups.find(group => group.options.some(option => option.id === id))
  if (selected) current.value = selected.id
}, { immediate: true })
const group = computed(() => studioGroups.find(group => group.id === current.value))
</script>

<template>
  <fieldset ref="picker" class="crm-studio-backgrounds">
    <legend class="text-sm-medium text-ink-gray-7">
      {{ labels.studio }} · {{ labels.backdrop }}
      <span class="text-ink-gray-6" aria-live="polite"> · {{ label(store.studioBackground) }}</span>
    </legend>
    <TabButtons
      v-model="current" :options="tabs" :aria-label="labels.backdrop"
      :vertical="width > 0 && width < 280"
    />
    <div class="crm-palette-options">
      <label v-for="option in group.options" :key="option.id" class="crm-palette-option">
        <input v-model="store.backdrop" type="radio" :name="name" :value="option.id" />
        <span
          class="crm-palette-art" aria-hidden="true"
          :data-crm-studio-frame="option.frame"
          :style="{ '--crm-artwork': option.image }"
        ></span>
        <span class="crm-palette-caption">
          {{ label(option) }}
          <span class="crm-palette-check" aria-hidden="true"></span>
        </span>
      </label>
    </div>
  </fieldset>
</template>

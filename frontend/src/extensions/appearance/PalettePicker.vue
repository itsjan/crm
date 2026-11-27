<script setup>
import { useId } from 'vue'
import { palettes, useAccentStore } from './accents'

defineProps({ label: { type: String, required: true } })
const store = useAccentStore()
const name = useId()
</script>

<template>
  <fieldset class="crm-palette-picker">
    <legend class="text-base-medium text-ink-gray-8">{{ label }}</legend>
    <div class="crm-palette-options">
      <label
        v-for="palette in palettes" :key="palette.id"
        class="crm-palette-option" :class="`crm-palette-${palette.id}`"
      >
        <input
          type="radio" class="sr-only" :name="name" :value="palette.id"
          :checked="store.activePalette.id === palette.id"
          @change="store.palette = palette.id"
        />
        <span class="crm-palette-sample" aria-hidden="true"></span>
        <span class="crm-palette-caption">
          {{ palette.label }}
          <span class="crm-palette-check" aria-hidden="true"></span>
        </span>
      </label>
    </div>
  </fieldset>
</template>

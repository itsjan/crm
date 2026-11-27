<script setup>
import { useId } from 'vue'
import { accentColors, palettes, useAccentStore } from './accents'

defineProps({ labels: { type: Object, required: true } })
const store = useAccentStore()
const name = useId()
</script>

<template>
  <div class="grid gap-3">
    <fieldset class="crm-palette-picker">
      <legend class="text-base-medium text-ink-gray-8">{{ labels.palette }}</legend>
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
    <fieldset>
      <legend class="text-base-medium text-ink-gray-8">Studio · {{ labels.accent }}</legend>
      <div class="crm-accent-options">
        <label
          v-for="option in accentColors" :key="option.id" class="crm-accent-option"
          :title="__(option.label)"
        >
          <input
            type="radio" class="sr-only" :name="`${name}-accent`" :value="option.id"
            :aria-label="__(option.label)"
            :checked="store.activePalette.id === 'studio' && store.activeColor.id === option.id"
            @change="store.selectStudioAccent(option.id)"
          />
          <span :style="{ '--swatch': option.swatch }" aria-hidden="true"></span>
        </label>
      </div>
    </fieldset>
    <fieldset v-if="store.activePalette.id !== 'studio'" class="crm-backdrop-picker">
      <legend class="text-base-medium text-ink-gray-8">{{ labels.backdrop }}</legend>
      <div class="flex flex-wrap gap-4 mt-2">
        <label v-for="value in ['light', 'original']" :key="value" class="flex items-center gap-2 cursor-pointer text-sm">
          <input v-model="store.backdrop" type="radio" :name="`${name}-backdrop`" :value="value" />
          {{ labels[value] }}
        </label>
        <label v-if="store.activePalette.id === 'shu'" class="flex items-center gap-2 cursor-pointer text-sm">
          <input v-model="store.backdrop" type="radio" :name="`${name}-backdrop`" value="fuji" />
          Fuji
        </label>
      </div>
    </fieldset>
  </div>
</template>

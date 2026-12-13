<script setup>
import { computed, useId } from 'vue'
import { Select, useColorScheme } from 'frappe-ui'
import GlassTintControl from './GlassTintControl.vue'
import StudioBackgrounds from './StudioBackgrounds.vue'
import { accentColors, paletteCollections, useAccentStore } from './accents'

const props = defineProps({ labels: { type: Object, required: true } })
const store = useAccentStore()
const name = useId()

// All Studio cards share the same saved palette and background.
const collections = computed(() => [
  {
    id: 'studio',
    palettes: accentColors.map(accent => ({
      id: 'studio', accent,
      label: props.labels.colors?.[accent.id] || __(accent.label),
    })),
  },
  ...paletteCollections,
])

function isSelected({ id, accent }) {
  return store.activePalette.id === id && (!accent || store.activeColor.id === accent.id)
}

function select({ id, accent }) {
  if (accent) store.selectStudioAccent(accent.id)
  else store.palette = id
}

const { resolvedColorScheme } = useColorScheme()
const photo = computed(() => {
  const current = store.activePalette.photos?.[store.backdrop]
  return resolvedColorScheme.value === 'dark' && current?.dark ? current.dark : current
})
</script>

<template>
  <div class="grid gap-3">
    <Select
      v-model="store.surface"
      class="w-full max-w-64"
      :label="labels.surface"
      :options="[{ value: 'standard', label: labels.standard }, { value: 'glass', label: 'Liquid Glass' }]"
    />
    <GlassTintControl v-if="store.surface === 'glass'" :labels="labels" />
    <fieldset class="crm-palette-picker">
      <legend class="text-base-medium text-ink-gray-8">{{ labels.palette }}</legend>
      <template v-for="collection in collections" :key="collection.id">
        <div class="mt-3" role="group" :aria-label="labels[collection.id]">
          <p class="text-sm-medium text-ink-gray-7">{{ labels[collection.id] }}</p>
          <div class="crm-palette-options" :class="{ 'crm-studio-options': collection.id === 'studio' }">
            <label
              v-for="palette in collection.palettes" :key="palette.accent?.id || palette.id"
              :data-crm-accent="palette.accent?.id"
              :style="palette.accent && { '--palette-accent': palette.accent.swatch }"
              class="crm-palette-option" :class="`crm-palette-${palette.id}`"
            >
              <input
                type="radio" :name="name" :value="palette.accent?.id || palette.id"
                :checked="isSelected(palette)"
                @change="select(palette)"
              />
              <span class="crm-palette-art" aria-hidden="true"></span>
              <span class="crm-palette-sample" aria-hidden="true"></span>
              <span class="crm-palette-caption">
                {{ palette.label }}
                <span class="crm-palette-check" aria-hidden="true"></span>
              </span>
            </label>
          </div>
        </div>
        <StudioBackgrounds
          v-if="collection.id === 'studio' && store.activePalette.id === 'studio'"
          :labels="labels"
        />
      </template>
    </fieldset>
    <fieldset v-if="store.activePalette.id !== 'studio'" class="crm-backdrop-picker">
      <legend class="text-base-medium text-ink-gray-8">{{ labels.backdrop }}</legend>
      <div class="flex flex-wrap gap-4 mt-2">
        <label v-for="value in store.activePalette.backdrops" :key="value" class="flex items-center gap-2 cursor-pointer text-sm">
          <input v-model="store.backdrop" type="radio" :name="`${name}-backdrop`" :value="value" />
          {{ labels[store.activePalette.backdropLabels?.[value] || value] }}
        </label>
      </div>
      <p v-if="photo" class="mt-2 text-sm text-ink-gray-7">
        <a class="underline" :href="photo.source" target="_blank" rel="noreferrer">{{ photo.author }}</a>
        <template v-if="photo.license">
          · <a class="underline" :href="photo.licenseUrl" target="_blank" rel="noreferrer">{{ photo.license }}</a>
        </template>
      </p>
    </fieldset>
  </div>
</template>

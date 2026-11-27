import { useStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, watchEffect } from 'vue'
import { sessionStore } from '@/stores/session'

export const accentColors = [
  { id: 'blue', label: 'Blue', swatch: '#4885d6' },
  { id: 'purple', label: 'Purple', swatch: '#805bb5' },
  { id: 'pink', label: 'Pink', swatch: '#d05e9c' },
  { id: 'red', label: 'Red', swatch: '#c4565c' },
  { id: 'orange', label: 'Orange', swatch: '#d6803f' },
  { id: 'yellow', label: 'Yellow', swatch: '#d5aa42' },
  { id: 'green', label: 'Green', swatch: '#609765' },
  { id: 'gray', label: 'Gray', swatch: '#78828e' },
]

export const palettes = [
  { id: 'studio', label: 'Studio' },
  { id: 'kintsugi', label: 'Kintsugi' },
  { id: 'shu', label: 'Shu' },
  { id: 'aizome', label: 'Aizome' },
]

export const useAccentStore = defineStore('crm-accent', () => {
  const session = sessionStore()
  // Keep the original key so existing browser preferences carry over.
  const storageKey = computed(() => `crm:preview-accent:${session.user || 'Guest'}`)
  const accent = useStorage(storageKey, 'blue', undefined, { writeDefaults: false })
  const activeColor = computed(() => accentColors.find(({ id }) => id === accent.value) || accentColors[0])

  watchEffect(() => {
    document.documentElement.dataset.crmAccent = activeColor.value.id
  })

  const palette = useStorage(
    computed(() => `crm:palette:${session.user || 'Guest'}`),
    'studio', undefined, { writeDefaults: false },
  )
  const activePalette = computed(() => palettes.find(p => p.id === palette.value) || palettes[0])
  watchEffect(onCleanup => {
    if (activePalette.value.id === 'studio') return
    // Frappe UI charts re-read their color tokens on root class changes.
    const className = `crm-palette-${activePalette.value.id}`
    document.documentElement.classList.add(className)
    onCleanup(() => document.documentElement.classList.remove(className))
  })

  const backdrop = useStorage(
    computed(() => `crm:backdrop:${session.user || 'Guest'}:${activePalette.value.id}`),
    'light', undefined, { writeDefaults: false },
  )
  watchEffect(() => {
    document.documentElement.dataset.crmBackdrop = backdrop.value
  })

  function selectStudioAccent(id) {
    accent.value = id
    palette.value = 'studio'
  }

  return { accent, activeColor, palette, activePalette, backdrop, selectStudioAccent }
})

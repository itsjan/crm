import { useStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, watchEffect } from 'vue'
import { sessionStore } from '@/stores/session'

export const bodyFonts = [
  { value: 'plex', label: 'IBM Plex Sans' },
  { value: 'geist', label: 'Geist Sans' },
]

export const useBodyFontStore = defineStore('crm-body-font', () => {
  const session = sessionStore()
  const preference = useStorage(
    computed(() => `crm:body-font:${session.user || 'Guest'}`),
    bodyFonts[0].value, undefined, { writeDefaults: false },
  )
  const selected = computed(() => bodyFonts.find(font => font.value === preference.value) || bodyFonts[0])
  watchEffect(() => { document.documentElement.dataset.crmBodyFont = selected.value.value })
  return { preference, selected }
})

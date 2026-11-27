<script setup>
import { Select } from 'frappe-ui'
import { bodyFonts, useBodyFontStore } from './body-font'
const store = useBodyFontStore()
defineProps({ label: { type: String, required: true } })
</script>

<template>
  <Select v-model="store.preference" :options="bodyFonts" :label="label" class="w-full max-w-64" />
</template>

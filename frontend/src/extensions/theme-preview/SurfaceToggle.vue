<script setup>
import { Button } from 'frappe-ui'
import { useAccentStore } from '@/extensions/appearance/accents'

const appearance = useAccentStore()
const show = import.meta.env.MODE === 'theme-preview' && location.origin === 'http://test.localhost:8012'
</script>

<template>
  <Button
    v-if="show"
    class="mx-1 shrink-0 self-center"
    variant="subtle"
    :icon-left="appearance.surface === 'glass' ? 'lucide-check' : undefined"
    :aria-pressed="appearance.surface === 'glass'"
    label="Liquid Glass"
    @click="appearance.surface = appearance.surface === 'glass' ? 'standard' : 'glass'"
  />
</template>

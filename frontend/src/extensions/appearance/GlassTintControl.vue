<script setup>
import { useId } from 'vue'
import { Button, Slider, TextInput } from 'frappe-ui'
import { useAccentStore } from './accents'

defineProps({ labels: { type: Object, required: true } })
const appearance = useAccentStore()
const labelId = useId()
</script>

<template>
  <div class="crm-glass-tint">
    <div class="flex items-center justify-between">
      <span :id="labelId" class="text-base-medium text-ink-gray-8">{{ labels.tint }}</span>
      <span class="text-sm text-ink-gray-6 tabular-nums" aria-hidden="true">{{ appearance.glassTint }}%</span>
    </div>
    <div class="crm-glass-landscape" inert aria-hidden="true">
      <Button variant="solid" icon-left="lucide-layers" label="CRM" />
      <TextInput :placeholder="labels.search" readonly>
        <template #prefix><span class="lucide-search size-4" /></template>
      </TextInput>
    </div>
    <Slider
      size="md"
      :model-value="[appearance.glassTint]"
      :aria-labelledby="labelId"
      :aria-valuetext="`${appearance.glassTint}%`"
      @update:model-value="([value]) => appearance.glassTint = value"
    />
    <div class="flex justify-between text-sm text-ink-gray-6">
      <span>{{ labels.clear }}</span><span>{{ labels.frosted }}</span>
    </div>
    <p class="crm-glass-display-note text-sm text-ink-gray-6">{{ labels.opaque }}</p>
  </div>
</template>

<style scoped>
.crm-glass-tint {
  display: grid;
  gap: 6px;
  width: min(100%, 24rem);
}
.crm-glass-landscape {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  min-height: 8rem;
  padding: 12px;
  border: 1px solid var(--outline-gray-2);
  border-radius: 14px;
  background: var(--crm-artwork) center 62% / cover, var(--surface-base);
  /* The preview has its own artwork inside the settings dialog. */
  --glass-control-filter: var(--glass-filter);
}
.crm-glass-landscape > :last-child { width: 44%; min-width: 0; }
.crm-glass-tint :deep([data-slot='control']:has([role='slider'])) {
  --surface-gray-10: var(--palette-action, var(--ink-gray-7));
}
.crm-glass-display-note { display: none; }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
  .crm-glass-display-note { display: block; }
}
.crm-glass-tint :deep([role='slider']:focus-visible) {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}
.crm-glass-tint :deep([role='slider']) {
  width: 1.6rem;
  background-color: var(--surface-elevation-2);
  border: 1px solid var(--outline-gray-2);
}
</style>

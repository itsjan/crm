<!--
  The round button on the inner edge of a record page's details panel: collapse or expand the panel,
  as the CRM's sidebar does from its edge (components/Layouts/SidebarEdge.vue). The panel's own
  edge is its width resizer, so this has no clickable seam. Placed inside a `group/panel` wrapper.
-->
<template>
  <button
    type="button"
    class="absolute bottom-1/3 z-20 flex size-6 translate-y-1/2 items-center justify-center rounded-full border border-outline-gray-2 bg-surface-base text-ink-gray-5 opacity-0 shadow-sm transition-opacity hover:bg-surface-gray-2 hover:opacity-100 focus-visible:opacity-100 focus-visible:focus-ring group-hover/panel:opacity-100"
    :class="
      side === 'left'
        ? 'right-full translate-x-1/2'
        : 'left-full -translate-x-1/2'
    "
    :aria-label="collapsed ? __('Expand') : __('Collapse')"
    :aria-expanded="!collapsed"
    aria-controls="record-details-panel"
    @click="emit('toggle')"
  >
    <!-- The chevron points the way the panel moves: toward its own side to collapse. -->
    <span
      class="size-4 transition-transform"
      :class="[
        side === 'left' ? 'lucide-chevron-right' : 'lucide-chevron-left',
        { 'rotate-180': collapsed },
      ]"
      aria-hidden="true"
    />
  </button>
</template>

<script setup>
defineProps({
  collapsed: { type: Boolean, default: false },
  // The panel's edge the button sits on: 'left' for a panel on the page's right side.
  side: { type: String, default: 'right' },
})

const emit = defineEmits(['toggle'])
</script>

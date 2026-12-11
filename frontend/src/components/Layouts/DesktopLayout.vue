<template>
  <div class="crm-theme-shell flex h-screen w-screen">
    <AppSidebar />
    <div class="crm-theme-main flex-1 flex flex-col h-full overflow-auto bg-surface-base">
      <AppHeader />
      <slot />
    </div>
    <GlobalModals />
    <WalkthroughRunner /><!-- fund -->
  </div>
</template>
<script setup>
import WalkthroughRunner from '@/extensions/WalkthroughRunner.vue' // fund
import AppSidebar from '@/components/Layouts/AppSidebar.vue'
import AppHeader from '@/components/Layouts/AppHeader.vue'
import GlobalModals from '@/components/Modals/GlobalModals.vue'
import { availabilityStore } from '@/stores/availability'

// listen for status changes from the start, not only once a picker opens
availabilityStore()
</script>

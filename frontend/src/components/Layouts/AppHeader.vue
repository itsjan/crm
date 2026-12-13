<template>
  <div class="flex border-b pr-5">
    <div id="app-header" class="flex-1"></div>
    <div class="flex items-center justify-center">
      <SurfaceToggle />
      <CallUI />
    </div>
  </div>
</template>

<script setup>
// fund: surface control for the local preview
import SurfaceToggle from '@/extensions/theme-preview/SurfaceToggle.vue'
import CallUI from '@/components/Telephony/CallUI.vue'
</script>

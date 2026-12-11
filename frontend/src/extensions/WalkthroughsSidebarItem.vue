<template>
  <!-- Shown only when an installed app registers walkthroughs (extensions/walkthroughs.js). -->
  <template v-if="walkthroughs.length">
    <SidebarItem :label="__('Walkthroughs')" @click="show = true">
      <template #prefix>
        <span
          class="lucide-signpost size-4 text-ink-gray-7"
          aria-hidden="true"
        />
      </template>
    </SidebarItem>
    <Dialog v-model:open="show" :title="__('Walkthroughs')">
      <div class="flex flex-col gap-3">
        <div
          v-for="walkthrough in walkthroughs"
          :key="walkthrough.name"
          class="flex items-start justify-between gap-4 rounded-4 border p-3"
        >
          <div class="flex flex-col gap-1">
            <div class="text-base-medium text-ink-gray-9">
              {{ walkthrough.title }}
            </div>
            <p class="text-p-sm text-ink-gray-6">
              {{ walkthrough.description }}
            </p>
          </div>
          <Button
            variant="solid"
            :label="__('Start', null, 'Walkthrough')"
            :loading="starting === walkthrough.name"
            @click="start(walkthrough)"
          />
        </div>
      </div>
    </Dialog>
  </template>
</template>

<script setup>
import { getWalkthroughs, openStep, run } from './walkthroughs'
import { Button, call, Dialog, SidebarItem, toast } from 'frappe-ui'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const walkthroughs = getWalkthroughs()
const show = ref(false)
const starting = ref(null)

async function start(walkthrough) {
  starting.value = walkthrough.name
  try {
    const records = await call(walkthrough.start_method, {
      walkthrough: walkthrough.name,
    })
    run.value = { name: walkthrough.name, step: 0, records }
    show.value = false
    openStep(router, walkthrough.steps[0], records)
  } catch (error) {
    toast.error(error.messages?.[0] || error.message)
  } finally {
    starting.value = null
  }
}
</script>

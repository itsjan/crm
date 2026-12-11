<template>
  <!-- One bubble for the step of the run in progress (extensions/walkthroughs.js).
       It points at the step's control on the step's own page; elsewhere it waits in
       the corner of the screen with a way back to the step. An open dialog of the CRM hides it. -->
  <Popover
    v-if="shown"
    :key="`${run.name}-${run.step}-${Boolean(anchorEl)}`"
    :open="true"
    trigger="manual"
    :reference="anchorEl"
    :side="anchorEl ? 'bottom' : 'top'"
    :align="anchorEl ? 'center' : 'end'"
    :offset="8"
    :dismissible="false"
    :auto-focus="false"
    :arrow="Boolean(anchorEl)"
  >
    <template #trigger>
      <div class="fixed bottom-6 right-6" />
    </template>
    <div class="flex w-72 flex-col gap-2 p-3" data-walkthrough-bubble>
      <div class="text-sm text-ink-gray-5">
        {{ run.step + 1 }} / {{ current.steps.length }}
      </div>
      <div class="text-base-semibold text-ink-gray-9">{{ step.title }}</div>
      <p class="text-p-sm text-ink-gray-7">{{ step.text }}</p>
      <div class="flex justify-end gap-2 pt-1">
        <Button
          v-if="!isLast"
          variant="ghost"
          :label="__('End', null, 'Walkthrough')"
          @click="end"
        />
        <Button
          v-if="step.kind === 'info'"
          variant="solid"
          :label="
            isLast
              ? __('Finish', null, 'Walkthrough')
              : __('Next', null, 'Walkthrough')
          "
          @click="next()"
        />
        <Button
          v-else-if="!anchorEl && step.route"
          variant="solid"
          :label="__('Go to the step')"
          @click="openStep(router, step, run.records)"
        />
      </div>
    </div>
  </Popover>
</template>

<script setup>
import {
  fill,
  findAnchor,
  getWalkthroughs,
  isStepPage,
  openStep,
  run,
} from './walkthroughs'
import { Button, call, Popover } from 'frappe-ui'
import { useIntervalFn } from '@vueuse/core'
import { computed, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const current = computed(() =>
  getWalkthroughs().find((walkthrough) => walkthrough.name === run.value?.name),
)
const step = computed(() => current.value?.steps[run.value.step])
const isLast = computed(
  () => run.value?.step === current.value?.steps.length - 1,
)
const anchorEl = shallowRef(null)
const misses = ref(0) // lookups that did not find the step's control
const dialogOpen = ref(false)
// The corner waits a moment for the control of a page that is still loading.
const shown = computed(
  () =>
    step.value &&
    !dialogOpen.value &&
    (anchorEl.value || !step.value.anchor || misses.value > 1),
)

function end() {
  run.value = null
}

function next(records = {}) {
  const nextStep = run.value.step + 1
  if (nextStep >= current.value.steps.length) return end()
  run.value = {
    ...run.value,
    step: nextStep,
    records: { ...run.value.records, ...records },
  }
  anchorEl.value = null
  misses.value = 0
  openStep(router, step.value, run.value.records)
}

// The control may appear and go with the page and its tabs, so it is looked up again
// and again. A step that only opens a page is done when that page is open.
useIntervalFn(() => {
  if (!step.value) return
  dialogOpen.value = Boolean(document.querySelector('.dialog-overlay'))
  const path = router.currentRoute.value.path
  anchorEl.value = isStepPage(path, step.value, run.value.records)
    ? findAnchor(step.value.anchor, run.value.records)
    : null
  misses.value = anchorEl.value ? 0 : misses.value + 1
  const doneRoute = fill(step.value.done_route, run.value.records)
  if (
    step.value.kind === 'open' &&
    router.currentRoute.value.path === doneRoute
  ) {
    next()
  }
}, 500)

// An action step is done when the app has read its saved result.
let checking = false
useIntervalFn(async () => {
  if (step.value?.kind !== 'action' || checking) return
  const asked = run.value
  checking = true
  try {
    const result = await call(current.value.check_method, {
      walkthrough: asked.name,
      step: asked.step + 1,
      ...asked.records,
    })
    const still =
      run.value?.name === asked.name && run.value?.step === asked.step
    if (result?.done && still) next(result.records)
  } catch {
    // tried again at the next tick
  } finally {
    checking = false
  }
}, 2000)
</script>

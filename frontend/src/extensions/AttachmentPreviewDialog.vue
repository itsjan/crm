<template>
  <!-- The layout of components/Modals/NoteViewModal.vue: title and ghost icon buttons, scrolling body. -->
  <Dialog v-model:open="open" size="2xl" bare>
    <template #default>
      <div
        data-attachment-preview
        :data-maximized="maximized ? '' : null"
        class="flex h-full flex-col px-4 pb-6 pt-5 sm:px-6"
      >
        <div class="mb-4 flex items-start justify-between gap-4">
          <Dialog.Title as-child>
            <h3 class="min-w-0 truncate text-3xl-semibold leading-8 text-ink-gray-9">
              {{ attachment?.file_name }}
            </h3>
          </Dialog.Title>
          <div class="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              class="w-7"
              :tooltip="maximized ? __('Minimize') : __('Maximize')"
              :icon="maximized ? 'lucide-minimize-2' : 'lucide-maximize-2'"
              @click="maximized = !maximized"
            />
            <Button
              variant="ghost"
              class="w-7"
              :tooltip="__('Open in new window')"
              icon="lucide-external-link"
              @click="openInWindow"
            />
            <Dialog.Close as-child>
              <Button
                :aria-label="__('Close')"
                variant="ghost"
                class="w-7"
                icon="lucide-x"
              />
            </Dialog.Close>
          </div>
        </div>
        <!-- Focus on open goes to the body: the arrow keys scroll it, and no
             tooltip of a header button pops up. -->
        <div
          autofocus
          tabindex="0"
          class="min-h-0 flex-1 overflow-y-auto rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-outline-gray-3"
        >
          <!-- The text and image of components/AttachmentItem.vue. -->
          <div
            v-if="isText"
            class="prose prose-sm max-w-none whitespace-pre-wrap"
          >
            {{ content }}
          </div>
          <img
            v-if="isImage"
            :src="attachment.file_url"
            class="m-auto rounded-4 border"
          />
        </div>
      </div>
    </template>
  </Dialog>
</template>

<script>
import mime from 'mime'

// The files the CRM's own attachment preview shows (components/AttachmentItem.vue).
function mimeType(fileName) {
  return mime.getType(fileName || '') || ''
}

export function canPreview(fileName) {
  const type = mimeType(fileName)
  return type === 'text/plain' || type.startsWith('image/')
}
</script>

<script setup>
import { computed, ref, watch } from 'vue'
import { Dialog } from 'frappe-ui'

const attachment = defineModel({ type: Object, default: null })
const content = ref('')
const maximized = ref(false)

const isText = computed(
  () => mimeType(attachment.value?.file_name) === 'text/plain',
)
const isImage = computed(() =>
  mimeType(attachment.value?.file_name).startsWith('image/'),
)
const open = computed({
  get: () => Boolean(attachment.value),
  set: (value) => {
    if (!value) attachment.value = null
  },
})

watch(attachment, (file) => {
  content.value = ''
  maximized.value = false
  if (file && isText.value) {
    fetch(file.file_url)
      .then((res) => res.text())
      .then((text) => (content.value = text))
  }
})

function openInWindow() {
  window.open(attachment.value.file_url, '_blank')
}
</script>

<style>
/* Opens smaller than the page, and the user can drag its corner to resize it
   (CSS resize). The body scrolls inside. A moved dialog keeps these rules:
   extensions/draggableDialogs.css only places it. */
.dialog-content:has(> [data-attachment-preview]) {
  width: min(42rem, 100vw - 2rem);
  height: min(32rem, 100dvh - 4rem);
  max-width: calc(100vw - 2rem);
  max-height: calc(100dvh - 2rem);
  min-width: 20rem;
  min-height: 12rem;
  overflow: hidden;
  resize: both;
}

/* Maximized: the whole browser window, over the size the user dragged. */
.dialog-content:has(> [data-attachment-preview][data-maximized]) {
  position: fixed !important;
  inset: 0 !important;
  width: 100vw !important;
  height: 100dvh !important;
  max-width: none;
  max-height: none;
  margin: 0;
  border-radius: 0;
  resize: none;
}
</style>

<template>
  <Dialog v-model:open="open" :title="attachment?.file_name" :size="'4xl'">
    <template #default>
      <div v-if="isText" class="prose prose-sm max-w-none whitespace-pre-wrap">
        {{ content }}
      </div>
      <img
        v-if="isImage"
        :src="attachment.file_url"
        class="m-auto rounded-4 border"
      />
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
// The dialog of components/AttachmentItem.vue for a record's Attachments tab.
import { computed, ref, watch } from 'vue'
import { Dialog } from 'frappe-ui'

const attachment = defineModel({ type: Object, default: null })
const content = ref('')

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
  if (file && isText.value) {
    fetch(file.file_url)
      .then((res) => res.text())
      .then((text) => (content.value = text))
  }
})
</script>

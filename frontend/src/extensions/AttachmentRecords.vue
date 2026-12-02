<template>
  <section class="mx-3 my-4 min-w-0 sm:mx-8">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-xl-semibold">{{ __(linked.label) }}</h2>
      <Button v-if="writable" variant="solid" icon-left="lucide-upload"
        :label="__('Upload Attachment')" @click="upload = true" />
    </div>
    <p v-if="error" role="alert" class="mb-3 text-ink-red-3">{{ error }}</p>
    <p v-if="linked.list.loading && !linked.list.data" role="status">{{ __('Loading...') }}</p>
    <p v-else-if="linked.list.error" role="alert" class="text-ink-red-3">
      {{ linked.list.error.messages?.[0] || linked.list.error.message }}
    </p>
    <ul v-else-if="linked.list.data?.length" class="divide-y divide-outline-gray-1">
      <li v-for="row in linked.list.data" :key="row.file ? 'file/' + row.file.name : 'record/' + row.records[0].name"
        class="flex flex-col gap-2 py-3">
        <a v-if="row.file && fileLink(row.file.file_url)" :href="fileLink(row.file.file_url)"
          target="_blank" rel="noopener noreferrer" class="w-fit max-w-full break-all text-base font-medium underline">
          {{ row.file.file_name }}
        </a>
        <span v-else-if="row.file">{{ row.file.file_name }}</span>
        <div v-for="record in row.records" :key="record.name" class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <RouterLink class="break-words text-base underline" :to="getRecordRoute(linked.doctype, record.name)">
            {{ record.title === row.file?.file_name ? __('Open evidence details') : record.title }}
          </RouterLink>
          <span class="text-sm text-ink-gray-6">
            {{ recordDetails(record) }}
          </span>
        </div>
        <div v-if="!row.records.length" class="flex flex-wrap items-center gap-3">
          <span class="text-sm text-ink-gray-5">{{ __('No evidence details') }}</span>
          <Button v-if="writable" :label="__('Add evidence details')" :loading="opening === row.file.name"
            :disabled="Boolean(opening)" @click="addDetails(row.file.name)" />
        </div>
      </li>
    </ul>
    <p v-else class="text-ink-gray-5">{{ __('No evidence or attachments yet.') }}</p>
    <FilesUploader v-if="upload" v-model="upload" :doctype="linked.parent_doctype" :docname="docname"
      @after="linked.list.reload()" />
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Button, call } from 'frappe-ui'
import FilesUploader from '@/components/FilesUploader/FilesUploader.vue'
import { getRecordRoute } from './pages'

const props = defineProps({
  linked: { type: Object, required: true },
  docname: { type: String, required: true },
  writable: Boolean,
})
const router = useRouter()
const upload = ref(false)
const opening = ref('')
const error = ref('')

function fileLink(value) {
  if (!value) return null
  try {
    const url = new URL(value, window.location.origin)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

function recordDetails(record) {
  const details = [__(record.kind), record.evidence_type, __(record.review_status)]
  if (record.status === 'Inactive') details.push(__(record.status))
  if (record.reference_name) details.push(__(record.reference_doctype), record.reference_name)
  return details.filter(Boolean).join(' · ')
}

async function addDetails(fileName) {
  if (opening.value) return
  opening.value = fileName
  error.value = ''
  try {
    const name = await call(props.linked.attachments.details_method, {
      parent: props.docname, file_name: fileName,
    })
    await router.push(getRecordRoute(props.linked.doctype, name))
  } catch (err) {
    error.value = err.messages?.[0] || err.message
  } finally {
    opening.value = ''
  }
}
</script>

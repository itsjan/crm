<template>
  <section ref="section" class="mx-3 my-4 min-w-0 sm:mx-8">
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
    <template v-else-if="rows.length">
      <List
        :columns="columns"
        :row-height="44"
        divider="full"
        class="list-row-px-2 max-h-[50dvh] overflow-y-auto"
        :aria-label="__(linked.label)"
      >
        <ListHeader class="sticky top-0 z-10 bg-surface-base">
          <ListHeaderCell>{{ __('Name') }}</ListHeaderCell>
          <ListHeaderCell>{{ __('Type') }}</ListHeaderCell>
          <ListHeaderCell>{{ __('Review Status') }}</ListHeaderCell>
          <ListHeaderCell v-if="inlineMetadata"><span class="sr-only">{{ __('Actions') }}</span></ListHeaderCell>
        </ListHeader>
        <ListRow
          v-for="row in rows"
          :key="row.key"
          :value="row.key"
          :aria-current="selectedKey === row.key || undefined"
          class="relative rounded-4 hover:bg-surface-gray-1"
          :class="{ 'bg-surface-gray-3': selectedKey === row.key }"
        >
          <ListCell class="gap-2">
            <button
              type="button"
              class="shrink-0 text-ink-gray-6 after:absolute after:inset-0 after:rounded-4 focus-visible:after:outline focus-visible:after:outline-2"
              :aria-label="__('Select {0}', [row.title])"
              :aria-pressed="selectedKey === row.key"
              @click="selectedKey = row.key"
            >
              <span class="block size-4" aria-hidden="true"
                :class="selectedKey === row.key ? 'lucide-circle-dot' : 'lucide-circle'" />
            </button>
            <a v-if="row.url" :href="row.url" target="_blank" rel="noopener noreferrer"
              class="relative truncate text-base-medium underline" :title="row.title"
              @click="openRow(row, $event)">{{ row.title }}</a>
            <button v-else-if="row.note" type="button" class="relative truncate text-left text-base-medium underline"
              :title="row.title" @click="openRow(row, $event)">{{ row.title }}</button>
            <span v-else class="truncate text-base-medium" :title="row.title">{{ row.title }}</span>
          </ListCell>
          <ListCell><span class="truncate" :title="row.type">{{ row.type }}</span></ListCell>
          <ListCell><span class="truncate" :title="row.review">{{ row.review }}</span></ListCell>
          <ListCell v-if="inlineMetadata" data-metadata-action class="justify-center">
            <Button v-if="row.records.length || writable"
              class="relative rounded-4 border-0 !text-ink-gray-7" variant="outline" :icon="EditIcon"
              :aria-label="metadataLabel(row)" :tooltip="metadataLabel(row)" @click="openMetadata(row)" />
          </ListCell>
        </ListRow>
      </List>
      <section v-if="!inlineMetadata && selected" class="mt-4 border-t border-outline-gray-1 pt-3"
        :aria-label="__('Selected item')">
        <div class="mb-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h3 class="break-all text-base font-medium">{{ selected.title }}</h3>
          <a v-if="selected.url" :href="selected.url" target="_blank" rel="noopener noreferrer"
            class="text-base underline">{{ __('Open file') }}</a>
        </div>
        <div v-for="record in selected.records" :key="record.name"
          class="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-1">
          <RouterLink class="break-words text-base underline" :to="getRecordRoute(linked.doctype, record.name)">
            {{ record.title === selected.title ? __('Open evidence details') : record.title }}
          </RouterLink>
          <span class="text-sm text-ink-gray-6">{{ recordDetails(record) }}</span>
        </div>
        <div v-if="!selected.records.length" class="flex flex-wrap items-center gap-3">
          <span class="text-sm text-ink-gray-5">{{ __('No evidence details') }}</span>
          <Button v-if="writable" :label="__('Add evidence details')" :loading="opening === selected.file.name"
            :disabled="Boolean(opening)" @click="addDetails(selected.file.name)" />
        </div>
      </section>
      <p v-else-if="!inlineMetadata" class="mt-3 text-sm text-ink-gray-6">
        {{ __('Select a row to see its evidence details.') }}
      </p>
    </template>
    <p v-else class="text-ink-gray-5">{{ __('No evidence or attachments yet.') }}</p>
    <AttachmentPreviewDialog v-model="preview" />
    <AttachmentMetadataDialog v-if="editing" :row="editing" :parent="docname" :methods="linked.attachments"
      @close="closeMetadata" @saved="refreshMetadata" />
    <FilesUploader v-if="upload" v-model="upload" :doctype="linked.parent_doctype" :docname="docname"
      @after="linked.list.reload()" />
  </section>
</template>

<script setup>
import { computed, nextTick, ref, shallowRef } from 'vue'
import { useSessionStorage } from '@vueuse/core'
import { List, ListCell, ListHeader, ListHeaderCell, ListRow } from 'frappe-ui/list'
import { sessionStore } from '@/stores/session'
import { useRouter } from 'vue-router'
import { Button, call } from 'frappe-ui'
import FilesUploader from '@/components/FilesUploader/FilesUploader.vue'
import EditIcon from '@/components/Icons/EditIcon.vue'
import AttachmentMetadataDialog from './AttachmentMetadataDialog.vue'
import AttachmentPreviewDialog, { canPreview } from './AttachmentPreviewDialog.vue'
import { useNoteView } from '@/composables/noteView'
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

const inlineMetadata = computed(() => Boolean(props.linked.attachments.metadata_method && props.linked.attachments.save_metadata_method))
const columns = computed(() => [
  'minmax(0, 2fr)', 'minmax(0, 1fr)', 'minmax(0, 1fr)', ...(inlineMetadata.value ? ['2.5rem'] : []),
])
const editing = shallowRef(null)
const section = ref(null)
const preview = ref(null)
const { openNote } = useNoteView()

// A note opens in the CRM's note view; a text or an image file in the attachment preview, as on
// the attachments tab (components/Activities/AttachmentArea.vue); another file, or a click with a
// modifier key, opens in a new tab.
function openRow(row, event) {
  selectedKey.value = row.key
  if (row.note) return openNote({ name: row.note })
  if (event.metaKey || event.ctrlKey || event.shiftKey || !canPreview(row.file?.file_name)) return
  event.preventDefault()
  preview.value = row.file
}

function metadataLabel(row) {
  if (!row.records.length) return __('Add metadata')
  return props.writable ? __('Edit metadata') : __('View metadata')
}

function openMetadata(row) {
  selectedKey.value = row.key
  editing.value = row
}

async function closeMetadata() {
  editing.value = null
  await nextTick()
  requestAnimationFrame(() => {
    section.value?.querySelector('[aria-current="true"] [data-metadata-action] button')?.focus()
  })
}

async function refreshMetadata() {
  try {
    await props.linked.list.reload()
  } catch (err) {
    error.value = err.messages?.[0] || err.message
  } finally {
    closeMetadata()
  }
}

const selectedKey = useSessionStorage(
  JSON.stringify(['crm-attachment-row', sessionStore().user, props.linked.parent_doctype, props.docname]),
  '',
  { writeDefaults: false, flush: 'sync' },
)

const rows = computed(() =>
  (props.linked.list.data || []).map(({ file, records }) => {
    const types = records.map(record => record.evidence_type || __(record.kind))
    const statuses = records.map(record => __(record.review_status))
    return {
      key: file ? 'file/' + file.name : 'record/' + records[0].name,
      title: file ? file.file_name : records[0].title,
      type: [...new Set(types)].join(', ') || __('File'),
      review: [...new Set(statuses)].join(', ') || '—',
      url: fileLink(file?.file_url),
      // Evidence whose source is a note of the record has no file; it opens the note.
      note: !file && records[0]?.reference_doctype === 'FCRM Note' ? records[0].reference_name : null,
      file,
      records,
    }
  }),
)
const selected = computed(() => rows.value.find(row => row.key === selectedKey.value))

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

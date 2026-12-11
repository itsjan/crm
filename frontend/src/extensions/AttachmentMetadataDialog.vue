<template>
  <!-- An edit form: closed by its buttons or Escape only, not by a click beside it. -->
  <Dialog :open="true" size="xl" bare :dismissible="false" @update:open="close">
    <div class="flex max-h-[85dvh] flex-col" @keydown.esc="close">
      <header class="shrink-0 select-none border-b px-5 py-3">
        <Dialog.Title as-child>
          <h2 class="truncate text-xl-semibold" :title="row.title">{{ row.title }}</h2>
        </Dialog.Title>
      </header>
      <div class="min-h-0 overflow-y-auto p-5">
        <div v-if="choosing" class="space-y-2">
          <p>{{ __('Choose an evidence record') }}</p>
          <Button v-for="card in row.records" :key="card.name" :label="card.title"
            @click="load(card)" />
        </div>
        <p v-else-if="loading" role="status">{{ __('Loading...') }}</p>
        <form v-else-if="fields.length" :id="formId" class="grid gap-4 sm:grid-cols-2" @submit.prevent>
          <template v-for="field in fields" :key="field.fieldname">
            <Link v-if="field.fieldtype === 'Link'" v-model="draft[field.fieldname]"
              :doctype="field.options" :label="field.label" :disabled="field.read_only || saving" />
            <FormControl v-else v-model="draft[field.fieldname]" :type="inputType(field)"
              :label="__(field.label)" :required="field.required" :disabled="field.read_only || saving"
              :class="{ 'sm:col-span-2': inputType(field) === 'textarea' }"
              :options="field.fieldtype === 'Select'
                ? field.options.split('\n').map(value => ({ label: __(value), value })) : undefined" />
          </template>
        </form>
        <p v-if="record?.reference_name" class="mt-4 text-sm text-ink-gray-6">
          {{ __(record.reference_doctype) }} · {{ record.reference_name }}
        </p>
        <p v-if="error" role="alert" class="mt-3 text-ink-red-3">{{ error }}</p>
      </div>
      <footer class="flex shrink-0 justify-end gap-2 border-t px-5 py-3">
        <Button :label="__('Cancel editing')" :disabled="saving" @click="close" />
        <!-- Not a submit button: the trigger of a link field is one, and it would save and close the form. -->
        <Button v-if="editable" variant="solid" :label="__('Save')" :loading="saving" @click="save" />
      </footer>
    </div>
  </Dialog>
</template>

<script setup>
import { computed, ref, useId } from 'vue'
import { Button, Dialog, FormControl, call } from 'frappe-ui'
import Link from '@/components/Controls/Link.vue'

const props = defineProps({
  row: { type: Object, required: true },
  parent: { type: String, required: true },
  methods: { type: Object, required: true },
})
const emit = defineEmits(['close', 'saved'])
const formId = useId()
const record = ref(null)
const choosing = ref(props.row.records.length > 1)
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const draft = ref({})
const fields = ref([])
const editable = computed(() => fields.value.some(f => !f.read_only))
let original = {}
let modified
let recordName

function inputType(field) {
  return ({ 'Small Text': 'textarea', 'Long Text': 'textarea', Select: 'select', Date: 'date' })[field.fieldtype] || 'text'
}

function target() {
  return recordName ? { record: recordName } : { file_name: props.row.file.name }
}

async function load(card) {
  record.value = card
  recordName = card?.name
  choosing.value = false
  loading.value = true
  try {
    const result = await call(props.methods.metadata_method, { parent: props.parent, ...target() })
    fields.value = result.fields
    original = result.values
    draft.value = { ...original }
    modified = result.modified
    recordName = result.record
  } catch (err) {
    error.value = err.messages?.[0] || err.message
  } finally {
    loading.value = false
  }
}

function close() {
  if (!saving.value) emit('close')
}

async function save() {
  if (!editable.value || saving.value || !document.getElementById(formId).reportValidity()) return
  saving.value = true
  error.value = ''
  const values = Object.fromEntries(fields.value
    .filter(f => !f.read_only && draft.value[f.fieldname] !== original[f.fieldname])
    .map(f => [f.fieldname, draft.value[f.fieldname]]))
  try {
    await call(props.methods.save_metadata_method, { parent: props.parent, ...target(), modified, values })
    emit('saved')
  } catch (err) {
    error.value = err.messages?.[0] || err.message
    saving.value = false
  }
}

if (!choosing.value) load(props.row.records[0])
</script>

<template>
  <div class="flex min-w-0 flex-col">
    <ViewControls
      v-if="editor"
      :key="selectionKey"
      ref="controls"
      v-model="list"
      v-model:loadMore="loadMore"
      v-model:resizeColumn="resizeColumn"
      v-model:updatedPageCount="pageCount"
      :doctype="config.doctype"
      :record="{ doctype: page.doctype, name: docname }"
      :options="options"
      @selectView="selectView"
      @refresh="refresh"
    />
    <ErrorPage
      v-if="error || list.error"
      :errorMessage="message"
      :errorTitle="__('Error Occurred')"
    />
    <Button v-if="error || list.error" :label="__('Retry')" @click="refresh" />
    <KanbanView
      v-else-if="type === 'kanban' && list.data?.view_type === 'kanban'"
      v-model="list"
      class="max-h-[75vh]"
      :options="{
        fixedColumns: !!config.column_field,
        onClick: (row) => editor.open(row.name),
        allowMove: (name, to) => !!editor.moveAction(name, to),
        columnColor: editor.columnColor?.bind(editor),
      }"
      @update="move"
      @loadMore="controls.loadMoreKanban"
    >
      <!-- The editor may give a card its symbols and its context (cardInfo). -->
      <template #title="{ fields, titleField }">
        <div class="min-w-0">
          <div
            v-if="editor.cardInfo?.(fields.name)?.context"
            class="mb-1 text-xs text-ink-gray-5"
          >
            {{ editor.cardInfo(fields.name).context }}
          </div>
          <div class="flex items-start gap-1.5">
            <Icon
              v-for="(symbol, index) in editor.cardInfo?.(fields.name)?.icons || []"
              :key="index"
              :icon="symbol.icon"
              :title="symbol.label"
              class="mt-0.5 size-4 shrink-0 text-ink-gray-6"
            />
            <span class="line-clamp-2">
              {{
                editor.cellLabel?.(fields.name, titleField, fields[titleField]) ??
                fields[titleField]
              }}
            </span>
          </div>
        </div>
      </template>
      <template #actions><span /></template>
      <template #fields="{ fields, fieldName }">
        <span class="line-clamp-3">{{
          editor.cellLabel?.(
            fields.name,
            fieldName,
            translatedField(fields, fieldName),
          ) ?? translatedField(fields, fieldName)
        }}</span>
      </template>
    </KanbanView>
    <RecordListView
      v-else-if="
        type === 'list' &&
        list.data?.view_type === 'list' &&
        list.data.data.length
      "
      v-model="list.data.page_length_count"
      v-model:list="list"
      :doctype="config.doctype"
      :rows="list.data.data"
      :columns="list.data.columns"
      :options="{
        onRowClick: (row) => editor.open(row.name),
        resizeColumn: true,
        cellLabel: editor.cellLabel?.bind(editor),
        rowCount: list.data.row_count,
        totalCount: list.data.total_count,
      }"
      @loadMore="loadMore++"
      @updatePageCount="(value) => (pageCount = value)"
      @columnWidthUpdated="resizeColumn++"
      @applyFilter="controls.applyFilter"
      @applyLikeFilter="controls.applyLikeFilter"
      @likeDoc="controls.likeDoc"
    />
    <p
      v-else-if="type === 'list' && list.data && !list.loading"
      class="px-5 py-4 text-ink-gray-6"
    >
      {{ __('No records found') }}
    </p>
    <p v-else-if="!editor || !list.data" class="px-5 py-4" role="status">
      {{ __('Loading...') }}
    </p>
    <div ref="host" class="mx-3 sm:mx-5" />
    <Teleport v-if="tree && type === 'tree'" :to="tree.target">
      <RecordCollectionTree :model="tree" />
    </Teleport>
  </div>
</template>

<script setup>
import {
  computed,
  getCurrentInstance,
  h,
  onMounted,
  ref,
  render,
  shallowRef,
  watch,
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Link from '@/components/Controls/Link.vue'
import TextEditorControl from '@/components/Controls/TextEditorControl.vue'
import { markdownToolbar } from '@/components/editor/config'
import ErrorPage from '@/components/ErrorPage.vue'
import Icon from '@/components/Icon.vue'
import KanbanView from '@/components/Kanban/KanbanView.vue'
import ViewControls from '@/components/ViewControls.vue'
import { useUnsavedChangesWarning } from '@/composables/useUnsavedChangesWarning'
import { viewsStore } from '@/stores/views'
import RecordListView from './RecordListView.vue'
import RecordCollectionTree from './RecordCollectionTree.vue'

const props = defineProps({
  page: Object,
  docname: String,
  factory: Function,
  // false while the collection is kept mounted on a tab that is not selected
  active: { type: Boolean, default: true },
})
const route = useRoute()
const router = useRouter()
const config = props.page.record_views
const { getDefaultView } = viewsStore()
const defaultView = computed(() => getDefaultView(props.page.doctype))
const type = computed(() => {
  const chosen = route.query[config.query_param] || defaultView.value?.type
  return config.options.some((option) => option.name === chosen)
    ? chosen
    : config.default || 'list'
})
const viewName = computed(
  () =>
    route.query.view ||
    (!route.query[config.query_param] && !defaultView.value?.is_standard
      ? defaultView.value?.name
      : null),
)
const selectionKey = computed(() =>
  JSON.stringify([type.value, viewName.value]),
)
const host = ref(null)
const controls = ref(null)
const editor = shallowRef(null)
const tree = shallowRef(null)
const list = ref({})
const loadMore = ref(0)
const resizeColumn = ref(0)
const pageCount = ref(20)
const carried = shallowRef(null)
const quickFilters = shallowRef({})
const error = ref(null)
const message = computed(() => {
  const cause = error.value || list.value.error
  return cause?.messages?.[0] || cause?.message
})
const options = computed(() => ({
  allowedViews: config.options.map((option) => option.name),
  type: type.value,
  viewName: viewName.value,
  columnField: config.column_field,
  initialFilters:
    carried.value?.key === selectionKey.value ? carried.value.filters : null,
  quickFilters: quickFilters.value,
  inactive: !props.active,
}))

// The CRM's controls for an editor that draws its own form: `mountControl(kind, element,
// props)` draws the control into the element, and again with new props when called again.
// `link` is the link field; `markdown` the text editor with the toolbar of a Markdown text.
const formControls = {
  link: [Link, {}],
  markdown: [TextEditorControl, { toolbar: markdownToolbar }],
}
const { appContext } = getCurrentInstance()
function mountControl(kind, element, controlProps) {
  const [component, defaults] = formControls[kind]
  const node = h(component, { ...defaults, ...controlProps })
  node.appContext = appContext
  render(node, element)
}

// `showChart(config)` gives the record page a chart for its details panel (RecordDetailsChart),
// `null` none. It is emptied when the editor is started and when that fails; a failed refresh
// keeps it, as the editor then keeps its own numbers too.
const chart = shallowRef(null)

async function initialize() {
  if (!props.factory || !host.value) return
  try {
    error.value = null
    chart.value = null
    editor.value = await props.factory(
      host.value,
      changed,
      (model) => {
        tree.value = model
      },
      (config) => {
        chart.value = config || null
      },
      mountControl,
    )
    quickFilters.value = editor.value.quickFilters
    show()
  } catch (e) {
    chart.value = null
    error.value = e
  }
}

function show() {
  if (!editor.value) return
  const rows =
    type.value === 'tree' && list.value.data?.view_type === 'tree'
      ? list.value.data.data
      : null
  editor.value.show(
    type.value,
    rows,
    route.query.question,
    rows && list.value.data.tree_filters,
  )
}

async function changed() {
  quickFilters.value = editor.value.quickFilters
  await list.value.reload?.()
}

async function refresh() {
  if (!editor.value) return initialize()
  try {
    error.value = null
    await editor.value.load()
    await changed()
    show()
  } catch (e) {
    error.value = e
  }
}

function selectView(next, name, filters) {
  carried.value = name
    ? null
    : { key: JSON.stringify([next, null]), filters: { ...filters } }
  router.push({
    path: route.path,
    query: {
      ...route.query,
      [config.query_param]: next,
      view: name || undefined,
    },
    hash: route.hash,
  })
}

async function move(change) {
  if (change.item) {
    // Successful domain saves reload the collection. Undo an optimistic move on failure.
    if (!(await editor.value.move(change.item, change.to)))
      await list.value.reload()
  } else if (!config.column_field) {
    controls.value.updateKanbanSettings(change)
  }
}

function translatedField(row, key) {
  const field = list.value.data?.fields.find((field) => field.fieldname === key)
  return field?.fieldtype === 'Select' ? __(row[key]) : row[key]
}

// An editor that reports unsaved input (`hasUnsavedChanges`) makes the browser ask before a
// reload or a close, as on the Lead and Deal pages; also while its tab is not selected.
useUnsavedChangesWarning(() => Boolean(editor.value?.hasUnsavedChanges))

onMounted(initialize)
watch(() => props.factory, initialize)
watch([selectionKey, () => route.query.question], show)
watch(
  () => list.value.data,
  () => {
    if (type.value === 'tree') show()
  },
)
defineExpose({ controls, chart })
</script>

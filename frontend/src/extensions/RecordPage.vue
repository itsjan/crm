<template>
  <ErrorPage
    v-if="loadError"
    :errorTitle="errorTitle"
    :errorMessage="errorMessage"
  />
  <template v-else-if="document.doc">
    <LayoutHeader>
      <header class="flex h-10.5 min-w-0 items-center justify-between gap-2 py-[7px] pl-2 sm:pl-5">
        <div class="min-w-0 overflow-x-auto">
          <ViewBreadcrumbs v-if="page.record_views?.doctype" :routeName="page.label" :modelValue="collectionShown ? collection?.controls : undefined">
            <Breadcrumbs :items="breadcrumbs" />
          </ViewBreadcrumbs>
          <RecordViewBreadcrumbs v-else-if="page.record_views" :page="page" :items="breadcrumbs" />
          <Breadcrumbs v-else :items="breadcrumbs" />
        </div>
        <Button
          v-if="headerSave"
          class="ml-auto shrink-0"
          variant="solid"
          :label="__('Save')"
          :loading="formSave.loading"
          @click="document.isDirty && formSave.submit()"
        />
        <Button
          v-if="page.show_delete && permissions.data?.permissions?.delete"
          theme="red"
          icon-left="lucide-trash-2"
          :label="__('Delete')"
          @click="showDelete = true"
        />
        <Button
          v-if="activeLinkedTab?.linked && (!activeLinkedTab.linked.attachments || permissions.data?.permissions?.write)"
          variant="solid"
          class="shrink-0"
          :label="__(activeLinkedTab.linked.add_label || 'Add')"
          iconLeft="lucide-plus"
          @click="activeLinkedTab.linked.add()"
        />
      </header>
    </LayoutHeader>
    <div class="crm-record crm-linked-record flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
      <!-- The panel with its rail; the round button on its inner edge collapses and expands it. -->
      <div
        class="crm-record-side group/panel relative flex shrink-0 flex-col md:h-full md:flex-row"
        :class="{ 'md:order-last': activityLayout }"
      >
      <!-- A collapsed panel keeps a rail on its side, like the CRM's sidebar; a click on it expands
           the panel, as the edge button does for the keyboard. -->
      <div
        v-if="detailsCollapsed"
        class="crm-record-aside flex shrink-0 flex-col border-b p-2 md:h-full md:w-12 md:cursor-pointer md:border-b-0"
        :class="activityLayout ? 'md:border-l' : 'md:border-r'"
        @click="narrow || toggleDetails()"
      >
        <RecordDetailsChart v-if="collection?.chart" :config="collection.chart" compact />
        <div v-if="railItems.length" class="flex items-center gap-2 py-1 md:flex-col">
          <Tooltip v-for="item in railItems" :key="item.fieldname" :text="item.text">
            <div class="flex size-7 items-center justify-center" :aria-label="item.text" role="img">
              <UserAvatar v-if="item.user" :user="item.user" size="sm" hideStatus />
              <IndicatorIcon v-else :class="item.color" />
            </div>
          </Tooltip>
        </div>
        <!-- On a phone the rail is a row, expanded from this item. -->
        <SidebarItem
          v-if="narrow"
          id="record-details-expand"
          class="md:mt-auto"
          :label="__('Expand')"
          :aria-expanded="false"
          aria-controls="record-details-panel"
          @click="toggleDetails"
        >
          <template #prefix>
            <CollapseSidebar class="size-4 text-ink-gray-7" :class="detailsIconClass(false)" />
          </template>
        </SidebarItem>
      </div>
      <component
        :is="narrow ? 'div' : Resizer"
        id="record-details-panel"
        v-show="!detailsCollapsed"
        :side="activityLayout ? 'right' : 'left'"
        class="crm-record-aside flex shrink-0 flex-col border-b md:h-full md:overflow-hidden md:border-b-0"
        :class="activityLayout ? 'md:border-l' : 'md:border-r'"
      >
        <h1 class="truncate border-b px-5 py-4 text-xl-semibold" :title="title">
          {{ title }}
        </h1>
        <!-- A chart the collection's editor supplies scrolls with the fields. -->
        <div class="min-h-0 flex-1 overflow-y-auto">
          <RecordDetailsChart v-if="collection?.chart" :config="collection.chart" />
          <SidePanelLayout
            v-if="sections.data"
            :sections="sideSections"
            :recordLinks="recordLinks"
            :doctype="page.doctype"
            :docname="docname"
            @reload="sections.reload"
            @beforeFieldChange="onSideFieldChange"
          />
          <ErrorPage
            v-else-if="sections.error"
            :errorTitle="__('Error Occurred')"
            :errorMessage="sections.error.messages?.[0] || __('An Error Occurred')"
          />
          <div v-else class="flex items-center gap-2 px-5 py-4" role="status">
            <LoadingIndicator class="h-5 w-5" />
            {{ __('Loading...') }}
          </div>
        </div>
        <!-- On a phone the panel is a row above the page, collapsed from its foot. -->
        <div v-if="page.collapsible_details && narrow" class="mt-auto p-2">
          <SidebarItem
            id="record-details-collapse"
            :label="__('Collapse')"
            :aria-expanded="true"
            aria-controls="record-details-panel"
            @click="toggleDetails"
          >
            <template #prefix>
              <CollapseSidebar class="size-4 text-ink-gray-7" :class="detailsIconClass(true)" />
            </template>
          </SidebarItem>
        </div>
      </component>
      <PanelEdge
        v-if="page.collapsible_details && !narrow"
        :collapsed="detailsCollapsed"
        :side="activityLayout ? 'left' : 'right'"
        @toggle="toggleDetails"
      />
      </div>
      <div v-if="tabs.length || page.form_fields?.length || page.record_views?.doctype" class="flex min-w-0 flex-1 flex-col overflow-auto">
        <RecordCollection
          v-if="page.record_views?.doctype && !collectionTab"
          ref="collection"
          :page="page"
          :docname="docname"
          :factory="document.collectionFactory"
        />
        <section
          v-if="page.form_fields?.length && !activityLayout && !pageTabs.length"
          class="min-w-0 shrink-0 px-4 py-5 sm:px-8"
        >
          <div class="mb-4 flex items-center justify-between gap-3">
            <h2 class="text-xl-semibold">{{ __(page.label_singular || page.label) }}</h2>
            <Button
              variant="solid"
              :label="__('Save')"
              :loading="formSave.loading"
              :disabled="!document.isDirty"
              @click="formSave.submit()"
            />
          </div>
          <p v-if="formSave.error" role="alert" class="mb-3 text-ink-red-3">{{ formSave.error.messages?.[0] || formSave.error.message }}</p>
          <FieldLayout
            v-if="formTabs.length"
            :tabs="formTabs"
            :data="document.doc"
            :doctype="page.doctype"
            :docname="docname"
          />
        </section>
        <p v-if="headerSave && formSave.error" role="alert" class="px-4 py-2 text-ink-red-3">{{ formSave.error.messages?.[0] || formSave.error.message }}</p>
        <component
          :is="responsiveTabs ? ResponsiveRecordTabs : Tabs"
          v-if="tabs.length"
          v-model="activeTab"
          as="div"
          :tabs="tabs"
          :class="{ 'activity-tabs': activityLayout && !responsiveTabs }"
          class="crm-material-tabs flex min-h-52 min-w-0 flex-1 flex-col overflow-hidden [&_[role='tablist']]:min-h-[45px] [&_[role='tablist']]:px-5 [&>[data-slot=tab-panel]]:min-h-0 [&>[data-slot=tab-panel]]:grow [&>[data-slot=tab-panel]]:overflow-auto"
        >
          <template #tab-suffix="{ tab, active }">
            <Badge
              v-if="tab.linked"
              :class="active ? 'bg-surface-gray-10' : 'bg-gray-600'"
              variant="solid"
              theme="gray"
              size="sm"
            >
              {{ unref(tab.count) }}
            </Badge>
          </template>
          <template #tab-panel="{ tab }">
            <RecordCollection
              v-if="tab.content === 'record_views'"
              ref="collection"
              :page="page"
              :docname="docname"
              :factory="document.collectionFactory"
              :active="collectionShown"
            />
            <AttachmentRecords
              v-else-if="tab.linked?.attachments"
              :key="docname"
              :linked="tab.linked"
              :docname="docname"
              :writable="Boolean(permissions.data?.permissions?.write)"
            />
            <LinkedTab v-else-if="tab.linked" :key="tab.value" :tab="tab" :header="false" />
            <section v-else-if="tab.content || tab.value === 'data'" class="record-data min-w-0 px-4 py-5 sm:px-6">
              <FieldLayout
                v-if="formTabs.length"
                :tabs="tabFields(tab)"
                :data="document.doc"
                :doctype="page.doctype"
                :docname="docname"
              />
            </section>
            <Activities
              v-else
              v-model:activeTab="activeTab"
              :doctype="page.doctype"
              :docname="docname"
              :tabs="tabs"
              :action-tabs="actionTabs"
            />
          </template>
        </component>
      </div>
      <EmptyState
        v-else-if="!narrow"
        :name="page.label"
        :title="__('No tabs yet')"
        :description="__('The record details are in the side panel.')"
      />
    </div>
    <Dialog v-model:open="showDelete" :title="__('Delete')">
      <p>{{ __('Are you sure you want to delete {0}?', [title]) }}</p>
      <p v-if="deleteError" role="alert" class="mt-2 text-ink-red-3">{{ deleteError }}</p>
      <template #actions>
        <Button :label="__('Cancel')" :disabled="deleting" @click="showDelete = false" />
        <Button theme="red" variant="solid" :label="__('Delete')" :loading="deleting" @click="deleteRecord" />
      </template>
    </Dialog>
  </template>
  <div v-else class="flex flex-1 items-center justify-center gap-3" role="status">
    <LoadingIndicator class="h-6 w-6" />
    {{ __('Loading...') }}
  </div>
</template>

<script setup>
import { useMediaQuery, useStorage } from '@vueuse/core'
import ErrorPage from '@/components/ErrorPage.vue'
import LoadingIndicator from '@/components/Icons/LoadingIndicator.vue'
import LayoutHeader from '@/components/LayoutHeader.vue'
import EmptyState from '@/components/ListViews/EmptyState.vue'
import Resizer from '@/components/Resizer.vue'
import FieldLayout from '@/components/FieldLayout/FieldLayout.vue'
import SidePanelLayout from '@/components/SidePanelLayout.vue'
import { useRoute, useRouter } from 'vue-router'
import { useDocument, markDocumentAsDeleted, unmarkDocumentAsDeleted, expireDeletionMarker } from '@/data/document'
import { getMeta } from '@/stores/meta'
import { getSettings } from '@/stores/settings'
import { htmlToText, parseColor, sanitizeHTML } from '@/utils'
import IndicatorIcon from '@/components/Icons/IndicatorIcon.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { usersStore } from '@/stores/users'
import { spriteIcon } from '@/utils/spriteIcon'
import CollapseSidebar from './CollapseSidebar.vue'
import PanelEdge from './PanelEdge.vue'
import { call, createResource, Dialog, Breadcrumbs, SidebarItem, sidebarCollapsedKey, Tabs, Tooltip, usePageMeta } from 'frappe-ui'
import { computed, defineAsyncComponent, nextTick, provide, ref, shallowRef, unref, watch } from 'vue'
import { saveRecord } from './saveRecord'
import RecordCollection from './RecordCollection.vue'
import ViewBreadcrumbs from '@/components/ViewBreadcrumbs.vue'
import LinkedTab from './LinkedTab.vue'
import AttachmentRecords from './AttachmentRecords.vue'
import ResponsiveRecordTabs from './ResponsiveRecordTabs.vue'
import RecordViewBreadcrumbs from './RecordViewBreadcrumbs.vue'
import Activities from '@/components/Activities/Activities.vue'
import { activityLayout as hasActivityLayout, newMenuTabs, pageActivityTabs } from './pageActivityTabs'
import { useRecordTab } from '@/extensions/useRecordTab'
import { chooseRecordTab, hashNamesTab } from './chooseRecordTab'
import { parseActivityHash } from '@/utils/activityHash'
import { linkedTabs } from './linkedTabs'
import { getParentPage, getRecordRoute } from './pages'
// Fetched only when a page's editor supplies a chart.
const RecordDetailsChart = defineAsyncComponent(
  () => import('./RecordDetailsChart.vue'),
)

const props = defineProps({
  page: { type: Object, required: true },
  docname: { type: String, required: true },
})

const collection = ref(null)
// Tabs a page declares before its activity and linked tabs:
//
//   "tabs": [
//       {"value": "items", "label": "Items", "icon": "list-checks", "content": "record_views"},
//       {"value": "summary", "label": "Summary", "icon": "table", "content": "form_fields"},
//   ]
//
// `content` names what the tab shows: the page's record collection or its form fields.
// A form fields tab may name the `fields` it shows, a part of the page's `form_fields`;
// without `fields` it shows them all.
const pageTabs = props.page.tabs || []
const collectionTab = pageTabs.find((tab) => tab.content === 'record_views')?.value
// `activity_tabs` without declared tabs also sets the layout; with them it adds tabs only.
const activityLayout = hasActivityLayout(props.page)
// Only the composed tab bar can keep one panel mounted.
const responsiveTabs = computed(() => pageTabs.length || (activityLayout && window.responsive_record_tabs))
const narrow = useMediaQuery('(max-width: 767px)')
// `collapsible_details: "open"` opens the panel expanded until the user collapses it; `true` collapsed.
const detailsCollapsed = props.page.collapsible_details
  ? useStorage(`crm:record-details:${props.page.doctype}:collapsed`, props.page.collapsible_details !== 'open')
  : ref(false)
// The panel's Collapse and Expand are the CRM sidebar's: SidebarItem shows the rail's
// control as an icon with its label as a tooltip. On a phone the rail is a row.
provide(sidebarCollapsedKey, computed(() => detailsCollapsed.value && !narrow.value))
// The sidebar's icon points left. Collapse points to the panel's edge, Expand away from it.
function detailsIconClass(collapse) {
  if (narrow.value) return collapse ? 'rotate-90' : '-rotate-90'
  return activityLayout === collapse ? '[transform:rotateY(180deg)]' : ''
}
// The other control takes the focus, as the sidebar's single control keeps it.
async function toggleDetails() {
  detailsCollapsed.value = !detailsCollapsed.value
  await nextTick()
  window.document.getElementById(detailsCollapsed.value ? 'record-details-expand' : 'record-details-collapse')?.focus()
}
const { brand } = getSettings()
const { document, permissions } = useDocument(props.page.doctype, props.docname)
const { doctypeMeta } = getMeta(props.page.doctype)
const title = computed(() => document.doc?.[props.page.title_field] || props.docname)
// The collapsed rail shows the page's `rail_fields`: a user as an avatar, another value as a
// status dot coloured by the page's `status_colors` (the CRM's colour names, as for lead statuses).
const { getUser } = usersStore()
const railItems = computed(() =>
  (props.page.rail_fields || []).flatMap((fieldname) => {
    const value = document.doc?.[fieldname]
    const field = doctypeMeta.value?.fields.find((field) => field.fieldname === fieldname)
    if (!value || !field) return []
    const user = field.fieldtype === 'Link' && field.options === 'User' ? value : null
    const shown = user ? getUser(user)?.full_name || user : __(value)
    return [{ fieldname, user, color: parseColor(props.page.status_colors?.[value] || 'gray'), text: `${__(field.label)}: ${shown}` }]
  }),
)

const route = useRoute()
const router = useRouter()
const showDelete = ref(false)
const deleting = ref(false)
const deleteError = ref('')
watch(showDelete, () => { deleteError.value = '' })

async function deleteRecord() {
  if (deleting.value) return
  const { doctype, label } = props.page
  const name = props.docname
  const destination = parentBreadcrumbs.value.at(-1)?.route || { name: label }
  deleting.value = true
  markDocumentAsDeleted(doctype, name)
  try {
    await call('frappe.client.delete', { doctype, name })
  } catch (err) {
    unmarkDocumentAsDeleted(doctype, name)
    deleteError.value = err.messages?.[0] || err.message
    return
  } finally {
    deleting.value = false
  }
  expireDeletionMarker(doctype, name)
  showDelete.value = false
  await router.replace(destination)
}

const loadError = computed(() => document.get.error)
const errorTitle = computed(() => {
  if (loadError.value?.exc_type === 'PermissionError') return __('Not Permitted')
  if (loadError.value?.exc_type === 'DoesNotExistError') return __('Document Not Found')
  return __('Error Occurred')
})
const errorMessage = computed(() => {
  if (loadError.value?.exc_type === 'PermissionError') {
    return __('You do not have permission to access this document')
  }
  return loadError.value?.messages?.[0] || __('An Error Occurred')
})

usePageMeta(() => ({
  title: document.doc ? title.value : __(props.page.label),
  icon: brand.favicon,
}))

const sections = createResource({
  url: 'crm.fcrm.doctype.crm_fields_layout.crm_fields_layout.get_sidepanel_sections',
  cache: ['sidePanelSections', props.page.doctype],
  params: { doctype: props.page.doctype },
})

const formSave = createResource({
  url: 'frappe.client.save',
  resourceFetcher: ({ url }) => saveRecord(props.page, document.doc, url),
  onSuccess: (saved) => saved && document.reload(),
})

const formTabs = computed(() => {
  if (!doctypeMeta.value || !props.page.form_fields?.length) return []
  const fields = props.page.form_fields
    .map((name) => doctypeMeta.value.fields.find((field) => field.fieldname === name))
    .filter(Boolean)
    .map((field) => field.fieldtype === 'Text Editor' ? { ...field, updateOnInput: true } : field)
  return [{ name: 'record', sections: [{ name: 'details', columns: [{ fields }] }] }]
})

function tabFields(tab) {
  if (!tab.fields) return formTabs.value
  const fields = formTabs.value[0].sections[0].columns[0].fields.filter(
    (field) => tab.fields.includes(field.fieldname),
  )
  return [{ name: 'record', sections: [{ name: 'details', columns: [{ fields }] }] }]
}

const sideSections = computed(() => {
  if (!props.page.form_fields?.length) return sections.data
  return sections.data?.map((section) => ({
    ...section,
    columns: section.columns.map((column) => ({
      ...column,
      fields: column.fields.filter((field) =>
        field.fieldname !== props.page.form_button && !props.page.form_fields.includes(field.fieldname)
      ),
    })),
  }))
})

// With declared tabs the stacked form and its Save button are gone. A fields tab the
// user can edit keeps the header Save button; otherwise a side panel edit saves on blur.
const formEditable = computed(() => formTabs.value[0]?.sections[0].columns[0].fields.some(
  (field) => !field.read_only && !['HTML', 'Button', 'Heading', 'Image'].includes(field.fieldtype),
))
const headerSave = computed(() => activityLayout || (pageTabs.length && formEditable.value))

function onSideFieldChange() {
  if (!props.page.form_fields?.length || (pageTabs.length && !formEditable.value)) return saveFieldChange()
}

const tabs = shallowRef([])
const rememberedTab = useRecordTab(props.page.doctype, props.docname, tabs, activityLayout ? 'data' : '')
// A page with declared tabs names its tab in the address hash, as `<tab>` or `<tab>/<anchor>`.
// A tab switch replaces the hash and keeps the query, so Back leaves the page and a reload
// returns to the tab.
const activeTab = pageTabs.length
  ? computed({
      get: () => chooseRecordTab(tabs.value.map((tab) => tab.value), {
        hash: route.hash,
        collectionTab,
        itemSelected: Boolean(route.query.question),
        remembered: rememberedTab.value,
      }),
      set: (value) => router.replace({ query: route.query, hash: '#' + value }),
    })
  : rememberedTab
const actionTabs = computed(() => newMenuTabs(props.page, tabs.value.map((tab) => tab.value)))
const activeLinkedTab = computed(() => tabs.value.find((tab) => tab.value === activeTab.value))
const collectionShown = computed(() => !collectionTab || activeTab.value === collectionTab)

// A page without declared tabs opens the tab its address hash names when the hash changes,
// as a note's link back to its record does (`#notes`), and otherwise keeps the remembered tab.
if (!pageTabs.length) {
  watch(
    [() => route.hash, tabs],
    () => {
      const named = parseActivityHash(route.hash).tab
      if (tabs.value.some((tab) => tab.value === named)) rememberedTab.value = named
    },
    { immediate: true },
  )
}

if (pageTabs.length) {
  watch(
    [activeTab, () => route.hash],
    ([value]) => {
      // While the page is being left the route is already the next page's.
      if (!value || route.name !== props.page.doctype || route.params.docname !== props.docname) return
      rememberedTab.value = value
      if (!hashNamesTab(route.hash, value)) router.replace({ query: route.query, hash: '#' + value })
    },
    { immediate: true },
  )
}

watch(
  () => document.doc?.name,
  (name) => {
    if (!name) return
    sections.fetch()
    const linked = linkedTabs(props.page.doctype, name)
    const activity = pageActivityTabs(props.page)
    const declared = pageTabs.map((tab) => ({
      value: tab.value,
      label: __(tab.label),
      iconLeft: spriteIcon(tab.icon),
      content: tab.content,
      fields: tab.fields,
      keepMounted: tab.value === collectionTab,
    }))
    tabs.value = [...declared, ...activity.filter(tab => !linked.some(item => item.value === tab.value)), ...linked]
    if (router.currentRoute.value.hash === '#attachments' && linked.some(tab => tab.value === 'attachments')) {
      activeTab.value = 'attachments'
    }
  },
  { immediate: true },
)

async function saveFieldChange() {
  try {
    await document.save.submit()
  } catch {
    // SidePanelLayout updates the shared document before saving. Restore the
    // server value after a rejected edit so the field matches the saved record.
    await document.reload().catch(() => {})
  }
}

const parentBreadcrumbs = shallowRef([])
const recordLinks = computed(() => {
  const links = {}
  for (const fieldname of props.page.read_only_links || []) {
    const field = doctypeMeta.value?.fields.find((field) => field.fieldname === fieldname)
    const name = document.doc?.[fieldname]
    if (field?.fieldtype !== 'Link' || !name) continue
    const route = getRecordRoute(field.options, name)
    const parent = parentBreadcrumbs.value.find(
      (item) => route && item.route.name === route.name &&
        Object.values(item.route.params).includes(name),
    )
    links[fieldname] = route
      ? { target: { to: route }, label: parent?.label || name, description: parent?.description }
      : { target: { href: '/desk/' + field.options.toLowerCase().replace(/ /g, '-') + '/' + encodeURIComponent(name) }, label: name }
  }
  return links
})
const breadcrumbs = computed(() => [
  ...(props.page.sidebar ? [{ label: __(props.page.label), route: { name: props.page.label } }] : []),
  ...parentBreadcrumbs.value,
  { label: title.value },
])

watch(
  [() => document.doc, doctypeMeta],
  async ([doc, meta], _previous, onCleanup) => {
    let current = true
    onCleanup(() => (current = false))
    if (!doc || !meta) {
      parentBreadcrumbs.value = []
      return
    }

    const parents = await getParentBreadcrumbs(doc, props.page, new Set(), meta)
    if (current) parentBreadcrumbs.value = parents
  },
  { immediate: true },
)

async function getParentBreadcrumbs(doc, page, seen, meta) {
  const items = []
  for (const parent of page.parents || []) {
    const fieldname = typeof parent === 'string' ? parent : parent.field
    const doctype = parent.doctype || meta?.fields.find((field) => field.fieldname === fieldname)?.options
    const name = doc[fieldname]
    const parentPage = getParentPage(doctype)
    const key = JSON.stringify([doctype, name])
    if (!name || !parentPage || seen.has(key)) continue
    seen.add(key)

    // The same permission-checked read used to open the parent page.
    const record = await call('frappe.client.get', { doctype, name }).catch(() => null)
    if (!record) continue

    let parentMeta
    if (parentPage.parents?.some((link) => typeof link === 'string')) {
      const { meta: resource, doctypeMeta } = getMeta(doctype)
      await resource.promise?.catch(() => {})
      parentMeta = doctypeMeta.value
    }
    items.push(...(await getParentBreadcrumbs(record, parentPage, seen, parentMeta)))
    items.push({
      label: record[parentPage.title_field] || name,
      description: parentPage.description_field && htmlToText(sanitizeHTML(record[parentPage.description_field] || '')).trim(),
      route: getRecordRoute(doctype, name),
    })
  }
  return items
}
</script>

<style scoped>
.activity-tabs :deep([data-slot="tab-list"]) {
  overflow-x: auto;
}
.activity-tabs :deep([role="tab"]) {
  flex-shrink: 0;
}
.activity-tabs > :deep([role="tabpanel"]:not([hidden])) {
  display: flex;
  flex-direction: column;
}
.record-data :deep(.field:has(.grid-header)) {
  overflow-x: auto;
  /* Scrolling sideways also clips below: room for the shadow of the table's add button. */
  padding-bottom: 0.5rem;
}
.record-data :deep(.field:has(.grid-header) > .flex-col) {
  min-width: 42rem;
}
</style>

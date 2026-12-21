<template>
  <LayoutHeader>
    <template #left-header>
      <Breadcrumbs :items="crumbs" />
    </template>
  </LayoutHeader>
  <div v-if="!record" class="flex flex-wrap gap-2 px-4 py-3">
    <QuickFilterField
      v-for="filter in filters"
      :key="filter.fieldname"
      :filter="filter"
      @applyQuickFilter="filterList"
    />
  </div>
  <p v-if="error" role="alert" class="p-5">{{ error }}</p>
  <p v-else-if="!data" role="status" class="p-5">{{ __('Loading...') }}</p>
  <article v-else-if="record" class="overflow-y-auto text-ink-gray-9">
    <div class="mx-auto max-w-4xl px-5 py-6">
      <RouterLink class="text-sm" :to="back">← {{ page.label }}</RouterLink>
      <p class="mt-5 text-sm text-ink-gray-6">{{ data.subtitle }}</p>
      <h1 class="my-3 text-2xl font-semibold leading-tight">
        {{ data.title }}
      </h1>
      <div class="flex flex-wrap gap-3 text-base">
        <RouterLink
          v-for="version in data.versions"
          :key="version.key"
          :to="locationFor(version.key)"
          :aria-current="data.revision === version.key ? 'page' : undefined"
          >{{ version.label }}</RouterLink
        >
        <a
          v-if="data.url && /^https?:\/\//i.test(data.url)"
          :href="data.url"
          target="_blank"
          rel="noopener noreferrer"
          >{{ __('Source') }} ↗</a
        >
      </div>
      <p
        v-for="text in data.warnings"
        :key="text"
        class="mt-3 rounded bg-surface-gray-2 p-3 text-base"
      >
        {{ text }}
      </p>
      <section
        v-for="(section, index) in data.sections"
        :key="index"
        class="mt-6 border-t pt-4"
      >
        <h2 class="mb-3 text-xl font-semibold">{{ section.label }}</h2>
        <p v-if="section.warning">{{ section.warning }}</p>
        <dl v-if="section.fields?.length">
          <div
            v-for="(field, i) in section.fields"
            :key="i"
            class="grid gap-1 py-1.5 text-base sm:grid-cols-[14rem_1fr]"
          >
            <dt class="text-ink-gray-6">{{ field.label }}</dt>
            <dd>{{ field.value }}</dd>
          </div>
        </dl>
        <div v-else-if="section.nodes?.length" class="body">
          <ReadContent :nodes="section.nodes" :link="anchorLink" />
        </div>
        <p v-else>{{ __('No data') }}</p>
      </section>
    </div>
  </article>
  <template v-else>
    <div ref="list" class="flex min-h-0 flex-1 flex-col">
      <ListView
        v-if="data.rows.length"
        row-key="name"
        :rows="data.rows"
        :columns="page.columns"
        :options="{
          selectable: false,
          resizeColumn: false,
          getRowRoute: rowRoute,
        }"
      />
      <p v-else class="p-5">{{ __('No results found') }}</p>
    </div>
    <div class="flex items-center justify-between border-t p-3">
      <Button :disabled="number === 1" @click="move(-1)"
        >← {{ __('Previous') }}</Button
      >
      <span
        >{{ number }} / {{ Math.max(1, Math.ceil(data.total / size)) }} ·
        {{ data.total }}</span
      >
      <Button :disabled="number * size >= data.total" @click="move(1)"
        >{{ __('Next') }} →</Button
      >
    </div>
  </template>
</template>
<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import { call, Breadcrumbs, Button } from 'frappe-ui'
import { ListView } from 'frappe-ui/experimental'
import LayoutHeader from '@/components/LayoutHeader.vue'
import QuickFilterField from '@/components/QuickFilterField.vue'
import ReadContent from './ReadContent.vue'

const props = defineProps({ page: { type: Object, required: true } })
const route = useRoute(),
  router = useRouter()
const record = computed(() => route.params.record)
const number = computed(() => Number(route.query.page || 1))
const size = 25
const list = ref(null),
  data = ref(),
  error = ref('')
const filters = computed(() =>
  props.page.filters.map((f) => ({
    ...f,
    value: route.query[f.fieldname] || '',
  }))
)
const listQuery = computed(() =>
  Object.fromEntries(
    ['page', ...props.page.filters.map((f) => f.fieldname)]
      .filter((k) => route.query[k])
      .map((k) => [k, route.query[k]])
  )
)
const back = computed(() => ({
  name: props.page.label,
  query: listQuery.value,
}))
const crumbs = computed(() => [
  { label: props.page.label, route: back.value },
  ...(record.value ? [{ label: data.value?.subtitle || record.value }] : []),
])
const rowRoute = (row) => ({
  name: props.page.route + '-detail',
  params: { record: row.name },
  query: listQuery.value,
})
const locationFor = (revision) => ({
  path: route.path,
  query: { ...listQuery.value, revision },
})
const anchorLink = (id) =>
  router.resolve({ ...locationFor(data.value.revision), hash: '#' + id }).href
function move(delta) {
  router.push({
    ...back.value,
    query: { ...listQuery.value, page: number.value + delta },
  })
}
function filterList(filter, value) {
  if (record.value || route.name !== props.page.label) return
  router.replace({
    ...back.value,
    query: {
      ...listQuery.value,
      [filter.fieldname]: value || undefined,
      page: undefined,
    },
  })
}

// Keep only scroll coordinates, never a record or response, across route remounts.
const positionKey = 'read-position:' + props.page.route
onBeforeRouteLeave((to) => {
  if (!list.value || to.name !== props.page.route + '-detail') return
  const rows = list.value.querySelector('.overflow-y-auto')
  const columns = list.value.querySelector('.overflow-x-auto')
  if (rows && columns)
    sessionStorage.setItem(
      positionKey,
      JSON.stringify([rows.scrollTop, columns.scrollLeft])
    )
})

watch(
  () => route.fullPath,
  async (_, previous, cleanup) => {
    if (![props.page.label, props.page.route + '-detail'].includes(route.name))
      return
    let stale = false
    cleanup(() => (stale = true))
    data.value = null
    error.value = ''
    const page = props.page
    const selected = record.value
    const anchor = route.hash.slice(1)
    try {
      const result = selected
        ? await call(page.detail_method, {
            name: selected,
            revision: route.query.revision,
            anchor: anchor || undefined,
          })
        : await call(page.list_method, { ...listQuery.value, size })
      if (stale) return
      data.value = result
      await nextTick()
      if (anchor) {
        const target = document.getElementById(anchor)
        target?.focus({ preventScroll: true })
        target?.scrollIntoView()
      } else if (!selected) {
        const prior = router.previousRoute
        if (prior?.name === page.route + '-detail') {
          const row = Array.from(list.value?.querySelectorAll('a') || []).find(
            (a) =>
              a.pathname ===
              router.resolve({ name: prior.name, params: prior.params }).href
          )
          const position = sessionStorage.getItem(positionKey)
          if (position) {
            const [top, left] = JSON.parse(position)
            list.value.querySelector('.overflow-y-auto')?.scrollTo(0, top)
            list.value.querySelector('.overflow-x-auto')?.scrollTo(left, 0)
          }
          row?.focus({ preventScroll: true })
          if (!position) row?.scrollIntoView({ block: 'nearest' })
        }
      }
    } catch (e) {
      if (stale) return
      if (e?.exc_type === 'PermissionError') {
        window.location.reload()
        return
      }
      error.value = __('Unable to load data')
    }
  },
  { immediate: true }
)
</script>
<style scoped>
article {
  overflow-wrap: anywhere;
}
article :deep(a) {
  text-decoration: underline;
  text-underline-offset: 3px;
}
article :deep([aria-current]) {
  font-weight: 700;
}
.body {
  font-size: 1rem;
  line-height: 1.65;
}
.body :deep(p),
.body :deep(ul),
.body :deep(ol) {
  margin-bottom: 1em;
}
.body :deep(ul) {
  list-style: disc;
  padding-left: 1.6em;
}
.body :deep(ol) {
  list-style: decimal;
  padding-left: 1.6em;
}
.body :deep(.anchor) {
  color: var(--ink-gray-5);
  margin-right: 0.45em;
  scroll-margin-top: 2rem;
  text-decoration: none;
}
.body :deep(.anchor:target) {
  background: var(--surface-gray-3);
  color: var(--ink-gray-9);
}
</style>

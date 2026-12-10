<template>
  <ViewBreadcrumbs :routeName="page.label" :modelValue="controls">
    <Breadcrumbs :items="items" />
  </ViewBreadcrumbs>
</template>

<script setup>
import { computed, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Breadcrumbs } from 'frappe-ui'
import Icon from '@/components/Icon.vue'
import ListIcon from '@/components/Icons/ListIcon.vue'
import KanbanIcon from '@/components/Icons/KanbanIcon.vue'
import ViewBreadcrumbs from '@/components/ViewBreadcrumbs.vue'

const props = defineProps({
  page: { type: Object, required: true },
  items: { type: Array, required: true },
})
const route = useRoute()
const router = useRouter()
const controls = computed(() => {
  const { query_param, options } = props.page.record_views
  const fallback = props.page.record_views.default
  const selected =
    options.find((view) => view.name === route.query[query_param]) ||
    options.find((view) => view.name === fallback) ||
    options[0]
  const views = options.map((view, index) => ({
    name: view.name,
    label: __(view.label),
    icon: { list: ListIcon, kanban: KanbanIcon }[view.icon] ||
      (() => h(Icon, { icon: view.icon, class: 'size-4' })),
    selected: view === selected,
    isDefault: index === 0,
    onClick: () => router.push({
      path: route.path,
      query: { ...route.query, [query_param]: view.name },
      hash: route.hash,
    }),
  }))
  return {
    currentView: views.find((view) => view.selected),
    viewsDropdownOptions: [{ group: __('Standard Views'), hideLabel: true, options: views }],
  }
})
</script>

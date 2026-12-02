<template>
  <div class="sticky top-0 z-[1] mb-1 flex justify-end bg-surface-white py-1">
    <Dropdown :options="options" align="end">
      <template #trigger>
        <Button :label="__('Expand/Collapse')" icon-right="lucide-chevron-down" />
      </template>
    </Dropdown>
  </div>
  <Tree
    ref="tree"
    class="record-tree"
    :aria-label="model.label"
    :nodes="model.nodes"
    :expanded="expanded"
    @update:expanded="updateExpanded"
    @focusin="focusNode"
  >
    <template #item-label="{ node, hasChildren }">
      <button
        type="button"
        tabindex="-1"
        class="record-tree-node"
        :data-node="node.key"
        :aria-current="selected === node.key || undefined"
        @click.stop="activate($event, node, hasChildren)"
      >
        <span v-for="(symbol, index) in node.icons" :key="index" class="size-4 shrink-0 text-ink-gray-6"
          :title="symbol?.label" :aria-label="symbol?.label" :role="symbol ? 'img' : undefined">
          <Icon v-if="symbol" :icon="symbol.icon" class="size-4" aria-hidden="true" />
        </span>
        <span class="min-w-0">{{ node.label }}</span>
        <span v-if="node.preview" class="record-tree-preview" :class="{ compact: node.compactPreview }">{{ node.preview }}</span>
        <span v-if="node.badge" class="record-tree-badge" :data-status="node.badge.status"
          :title="node.badge.description" :aria-label="node.badge.description">{{ node.badge.label }}</span>
        <span v-if="node.indicator" class="record-tree-indicator" role="img"
          :title="node.indicator.label" :aria-label="node.indicator.label" :data-status="node.indicator.status" />
      </button>
    </template>
  </Tree>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { Button, Dropdown, Tree } from 'frappe-ui'
import Icon from '@/components/Icon.vue'
import CopyPlus from '~icons/lucide/copy-plus'
import CopyMinus from '~icons/lucide/copy-minus'

const props = defineProps({ model: { type: Object, required: true } })
const tree = ref(null)
const expanded = ref([])
const selected = ref(null)

watch(() => props.model, (model) => {
  expanded.value = model.expanded
  selected.value = model.selected
}, { immediate: true, flush: 'sync' })

const parents = computed(() => {
  const result = new Map()
  function visit(nodes, parent) {
    for (const node of nodes) {
      result.set(node.key, parent)
      if (node.children?.length) visit(node.children, node.key)
    }
  }
  visit(props.model.nodes, null)
  return result
})
const options = computed(() => {
  const open = new Set(expanded.value)
  const canExpand = [...parents.value.values()].some(parent => parent != null && !open.has(parent))
  return [
    {
      label: __('Expand All'),
      icon: CopyPlus,
      disabled: !canExpand,
      onClick: () => tree.value.expandAll(),
    },
    {
      label: __('Collapse All'),
      icon: CopyMinus,
      disabled: !open.size,
      onClick: () => tree.value.collapseAll(),
    },
  ]
})

function select(key) {
  if (key == null || key === selected.value) return
  selected.value = key
  props.model.onSelect(key)
}

function updateExpanded(keys) {
  expanded.value = keys
  props.model.onExpanded(keys)
  // Keep the detail pane on a visible row when a selected descendant is folded.
  const open = new Set(keys)
  let visible = selected.value
  for (let parent = parents.value.get(visible); parent != null; parent = parents.value.get(parent)) {
    if (!open.has(parent)) visible = parent
  }
  select(visible)
}

function activate(event, node, hasChildren) {
  event.currentTarget.closest('[role="treeitem"]').focus({ preventScroll: true })
  select(node.key)
  if (hasChildren) tree.value.expand(node.key)
}

function focusNode(event) {
  if (event.target.matches('[role="treeitem"]')) {
    select(event.target.querySelector(':scope > [data-slot="row"] [data-node]')?.dataset.node)
  }
}
</script>

<style scoped>
.record-tree { --tree-indent: 1rem; }
.record-tree :deep([data-slot="row"]) { height: auto; min-height: var(--_tree-row-height); }
.record-tree :deep([data-slot="row"]:has([aria-current="true"])) {
  background: var(--surface-blue-2);
  font-weight: 600;
}
.record-tree-node {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  gap: .3rem;
  padding-block: .3rem;
  line-height: 1.35;
  text-align: start;
  overflow-wrap: anywhere;
}
.record-tree-preview {
  flex: 1 1 6ch;
  min-width: min(5ch, 30%);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ink-gray-6);
  font-weight: 400;
}
.record-tree-preview.compact { flex: none; font-variant-numeric: tabular-nums; }
.record-tree-badge, .record-tree-indicator { flex: none; margin-inline-start: auto; }
.record-tree-badge { white-space: nowrap; font-size: .8rem; color: var(--ink-gray-6); }
.record-tree-indicator { width: .5rem; height: .5rem; border-radius: 50%; background: var(--ink-gray-5); }
.record-tree-badge + .record-tree-indicator { margin-inline-start: 0; }
</style>

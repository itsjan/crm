<template>
  <template v-for="(node, i) in nodes" :key="i">
    <template v-if="node.text != null">
      <a
        v-if="node.anchor"
        :id="node.anchor"
        :href="link(node.anchor)"
        class="anchor"
        :aria-label="node.anchor"
        :title="node.anchor"
        >¶</a
      >{{ node.text }}
    </template>
    <a
      v-else-if="node.tag === 'a' && /^https?:\/\//i.test(node.href)"
      :href="node.href"
      target="_blank"
      rel="noopener noreferrer"
    >
      <ReadContent :nodes="node.children" :link="link" />
    </a>
    <component v-else :is="tags.has(node.tag) ? node.tag : 'span'">
      <ReadContent :nodes="node.children" :link="link" />
    </component>
  </template>
</template>

<script setup>
defineProps({ nodes: Array, link: Function })
const tags = new Set([
  'p',
  'ul',
  'ol',
  'li',
  'br',
  'strong',
  'em',
  'b',
  'i',
  'div',
  'h1',
  'h2',
  'h3',
  'h4',
])
</script>

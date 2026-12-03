import { computed, shallowRef } from 'vue'
import { useDraggable, useEventListener, useMediaQuery } from '@vueuse/core'
import './draggableDialogs.css'

const dialog = '.dialog-content[role="dialog"]'
const title = ':is(header, h1, h2, h3):not(.sr-only, .sr-only *)'
const controls = 'button, a, input, select, textarea, label, [role="button"], [role="combobox"], [contenteditable="true"]'

export function useDraggableDialogs() {
  const panel = shallowRef(null)
  const desktop = useMediaQuery('(min-width: 640px)')
  let moved = false

  // Dialogs are teleported, and a second dialog can open over the first.
  // Choose the actual panel before VueUse starts its drag on document.
  useEventListener(window, 'pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    moved = false
    panel.value = null
    if (!desktop.value) return
    const target = event.target
    const el = target.closest?.(dialog)
    if (!el || target.closest(controls)) return
    const heading = el.querySelector(title)
    if (heading) {
      if (!target.closest(title)) return
    } else {
      // Titleless dialogs have a small grip at their top edge.
      if (target !== el || event.clientY - el.getBoundingClientRect().top > 14) return
    }
    panel.value = el
  }, { capture: true })

  useDraggable(panel, {
    handle: document,
    disabled: () => !panel.value,
    containerElement: computed(() => panel.value?.closest('.dialog-scroll-container')),
    restrictInView: true,
    preventDefault: true,
    onEnd() { panel.value = null },
    onMove({ x, y }) {
      moved = true
      const el = panel.value
      if (!el.hasAttribute('data-crm-dialog-moved')) {
        el.style.setProperty('--crm-dialog-width', el.offsetWidth + 'px')
        el.setAttribute('data-crm-dialog-moved', '')
      }
      el.style.setProperty('--crm-dialog-x', Math.max(0, x) + 'px')
      el.style.setProperty('--crm-dialog-y', Math.max(0, y) + 'px')
    },
  })

  // A completed grip drag also emits a click. A combobox inside the dialog
  // would treat that click as an outside click and discard the typed query.
  useEventListener(window, 'click', event => {
    if (moved && event.detail) {
      moved = false
      event.preventDefault()
      event.stopPropagation()
    }
  }, { capture: true })

  useEventListener(window, 'resize', () => {
    for (const el of document.querySelectorAll('[data-crm-dialog-moved]')) {
      el.removeAttribute('data-crm-dialog-moved')
    }
  })
}

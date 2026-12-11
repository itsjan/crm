<template>
  <div
    v-if="title !== 'Data'"
    class="mx-3 my-3 flex items-center justify-between text-lg-medium sm:mx-10 sm:mb-4 sm:mt-8"
  >
    <div class="flex h-8 items-center text-2xl-semibold text-ink-gray-8">
      {{ __(title) }}
    </div>
    <Button
      v-if="title == 'Emails'"
      variant="solid"
      :label="__('New Email')"
      iconLeft="lucide-plus"
      @click="emailBox.openEmailBox()"
    />
    <Button
      v-else-if="title == 'Comments'"
      variant="solid"
      :label="__('New Comment')"
      iconLeft="lucide-plus"
      @click="emailBox.openCommentBox()"
    />
    <MultiActionButton
      v-else-if="title == 'Calls'"
      variant="solid"
      :options="callActions"
    />
    <!-- fund: data-walkthrough on New Note and New Task (frontend/src/extensions/walkthroughs.js) -->
    <Button
      v-else-if="title == 'Notes'"
      data-walkthrough="new-note"
      variant="solid"
      :label="__('New Note')"
      iconLeft="lucide-plus"
      @click="modalRef.showNote()"
    />
    <Button
      v-else-if="title == 'Tasks'"
      data-walkthrough="new-task"
      variant="solid"
      :label="__('New Task')"
      iconLeft="lucide-plus"
      @click="modalRef.showTask()"
    />
    <Button
      v-else-if="title == 'Attachments'"
      variant="solid"
      :label="__('Upload Attachment')"
      iconLeft="lucide-plus"
      @click="showFilesUploader = true"
    />
    <div v-else-if="title == 'WhatsApp'" class="flex gap-2 shrink-0">
      <Button
        :label="__('Send Template')"
        @click="showWhatsappTemplates = true"
      />
      <Button
        variant="solid"
        :label="__('New Message')"
        iconLeft="lucide-plus"
        @click="whatsappBox.show()"
      />
    </div>
    <Dropdown
      v-else-if="title != 'Quotations'"
      :options="defaultActions"
      @click.stop
    >
      <template #default="{ open }">
        <Button
          variant="subtle"
          class="flex items-center gap-1"
          :label="__('New')"
          iconLeft="lucide-plus"
          :iconRight="open ? 'lucide-chevron-up' : 'lucide-chevron-down'"
        />
      </template>
    </Dropdown>
  </div>
</template>
<script setup>
import MultiActionButton from '@/components/MultiActionButton.vue'
import Email2Icon from '@/components/Icons/Email2Icon.vue'
import CommentIcon from '@/components/Icons/CommentIcon.vue'
import PhoneIcon from '@/components/Icons/PhoneIcon.vue'
import NoteIcon from '@/components/Icons/NoteIcon.vue'
import TaskIcon from '@/components/Icons/TaskIcon.vue'
import AttachmentIcon from '@/components/Icons/AttachmentIcon.vue'
import WhatsAppIcon from '@/components/Icons/WhatsAppIcon.vue'
import { globalStore } from '@/stores/global'
import { callEnabled } from '@/composables/telephony'
import { Dropdown } from 'frappe-ui'
import { offersAction } from '@/extensions/activityActions' // fund: the New menu follows the tabs
import { computed, h } from 'vue'

const props = defineProps({
  hasWhatsAppTab: Boolean,
  tabs: { type: Array, default: null }, // fund: values of the tabs the page shows
  title: { type: String, default: '' },
  doc: { type: Object, default: () => ({}) },
  modalRef: { type: Object, default: () => ({}) },
  whatsappBox: { type: Object, default: () => ({}) },
})

const { makeCall } = globalStore()

const activeTab = defineModel({ type: String })
const showWhatsappTemplates = defineModel('showWhatsappTemplates', {
  type: Boolean,
})
const showFilesUploader = defineModel('showFilesUploader', { type: Boolean })
const emailBox = defineModel('emailBox', { type: Object, default: () => ({}) })

const defaultActions = computed(() => {
  let actions = [
    {
      icon: h(Email2Icon, { class: 'h-4 w-4' }),
      label: __('Email'),
      tab: 'emails', // fund
      onClick: () => emailBox.value.openEmailBox(),
    },
    {
      icon: h(CommentIcon, { class: 'h-4 w-4' }),
      label: __('Comment'),
      tab: 'comments', // fund
      onClick: () => emailBox.value.openCommentBox(),
    },
    {
      icon: h(PhoneIcon, { class: 'h-4 w-4' }),
      label: __('Log a Call', null, 'New menu'), // fund: the menu names the kind, the Calls button the action
      tab: 'calls', // fund
      onClick: () => props.modalRef.createCallLog(),
    },
    {
      icon: h(PhoneIcon, { class: 'h-4 w-4' }),
      label: __('Make a Call'),
      tab: 'calls', // fund
      onClick: () => makeCall(props.doc.mobile_no),
      condition: () => callEnabled.value && props.doc?.mobile_no,
    },
    {
      icon: h(NoteIcon, { class: 'h-4 w-4' }),
      label: __('Note'),
      tab: 'notes', // fund
      onClick: () => props.modalRef.showNote(),
    },
    {
      icon: h(TaskIcon, { class: 'h-4 w-4' }),
      label: __('Task'),
      tab: 'tasks', // fund
      onClick: () => props.modalRef.showTask(),
    },
    {
      icon: h(AttachmentIcon, { class: 'h-4 w-4' }),
      label: __('Upload Attachment', null, 'New menu'), // fund: as Log a Call
      tab: 'attachments', // fund
      onClick: () => (showFilesUploader.value = true),
    },
    {
      icon: h(WhatsAppIcon, { class: 'h-4 w-4' }),
      label: __('WhatsApp Message'),
      onClick: () => (activeTab.value = 'whatsapp'),
      condition: () => props.hasWhatsAppTab,
    },
  ]
  // fund: an action is offered only when the page shows its tab (extensions/activityActions.js)
  return actions.filter((action) => offersAction(action, props.tabs))
})

const callActions = computed(() => {
  let actions = [
    {
      label: __('Log a Call'),
      icon: 'lucide-plus',
      onClick: () => props.modalRef.createCallLog(),
    },
    {
      label: __('Make a Call'),
      icon: h(PhoneIcon, { class: 'h-4 w-4' }),
      onClick: () => makeCall(props.doc.mobile_no),
      condition: () => callEnabled.value && props.doc?.mobile_no,
    },
  ]

  return actions.filter((action) =>
    action.condition ? action.condition() : true,
  )
})
</script>

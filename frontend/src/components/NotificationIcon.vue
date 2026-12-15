<template>
  <UserAvatar v-if="sender" :user="sender" size="lg" />
  <div
    v-else
    class="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-gray-2 text-ink-gray-7"
  >
    <WhatsAppIcon v-if="category === 'whatsapp'" class="size-4" />
    <EmailIcon v-else-if="category === 'emails'" class="size-4" />
    <span v-else :class="icon" class="size-4" aria-hidden="true" />
  </div>
</template>

<script setup>
import EmailIcon from '@/components/Icons/EmailIcon.vue'
import WhatsAppIcon from '@/components/Icons/WhatsAppIcon.vue'
import UserAvatar from '@/components/UserAvatar.vue' // fund: an automation's sender
import { notificationCategory } from '@/utils/notifications'
import { computed } from 'vue'

const props = defineProps({
  notification: { type: Object, required: true },
})

// Same icons as the category filter, so a row's icon says what kind it is.
const ICONS = {
  mentions: 'lucide-at-sign',
  assignments: 'lucide-user-plus',
  reminders: 'lucide-alarm-clock',
}

const category = computed(() => notificationCategory(props.notification))
const icon = computed(() => ICONS[category.value] || 'lucide-bell')
// fund: an automation (an agent's notification) shows its sender, as upstream drew it at 60f4a673d
const sender = computed(
  () =>
    props.notification.type === 'Automation' &&
    props.notification.from_user?.name,
)
</script>

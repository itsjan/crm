<script setup>
import { ref } from 'vue'
import { Button, FileUploader, LoadingIndicator, SettingsBody, SettingsContent, SettingsDialog, SettingsHeader, SettingsNavItem, SettingsPanel, SettingsSidebar, Switch } from 'frappe-ui'
import { FloatingWindow, IconPicker, PickerShell, ThemeSwitcher } from 'frappe-ui/experimental'

defineProps({ specimen: String })
const fileName = ref('')
const icon = ref(null)
const show = ref(false)
const reminders = ref(true)
const selected = ref('')

function previewFile(file) {
  fileName.value = file.name
  // Cancel at the component's validation boundary, before its upload request.
  return 'Tiedosto valittu paikalliseen esikatseluun.'
}
</script>

<template>
  <FileUploader v-if="specimen === 'FileUploader'" :validate-file="previewFile">
    <template #default="{ openFileSelector }">
      <Button label="Valitse tiedosto" icon-left="lucide-paperclip" @click="openFileSelector" />
      <p class="mt-3 text-ink-gray-6" role="status">{{ fileName || 'Valittu tiedosto näkyy vain tässä esimerkissä.' }}</p>
    </template>
  </FileUploader>
  <IconPicker v-else-if="specimen === 'IconPicker'" v-model="icon" />
  <ThemeSwitcher v-else-if="specimen === 'ThemeSwitcher'" />
  <FloatingWindow v-else-if="specimen === 'FloatingWindow'" title="Muistilappu">
    <p class="p-4">Voit irrottaa tämän ikkunan ja siirtää sitä.</p>
  </FloatingWindow>
  <div v-else-if="specimen === 'SettingsDialog + SettingsSidebar'">
    <Button label="Avaa esimerkkiasetukset" @click="show = true" />
    <SettingsDialog v-model:open="show" tab="general">
      <SettingsSidebar><SettingsNavItem value="general">Yleiset</SettingsNavItem></SettingsSidebar>
      <SettingsContent><SettingsPanel value="general">
        <SettingsHeader title="Yleiset" /><SettingsBody><Switch v-model="reminders" label="Muistutukset" /></SettingsBody>
      </SettingsPanel></SettingsContent>
    </SettingsDialog>
  </div>
  <PickerShell v-else-if="specimen === 'PickerShell'" v-model:open="show" v-model:input-value="selected"
    label="Tiimi" side="bottom" align="start" :offset="4" open-on-click>
    <div class="rounded-4 bg-surface-base p-2"><Button v-for="team in ['Myynti', 'Asiakaspalvelu']" :key="team" :label="team" @click="selected = team; show = false" /></div>
  </PickerShell>
  <LoadingIndicator v-else aria-label="Ladataan" />
</template>

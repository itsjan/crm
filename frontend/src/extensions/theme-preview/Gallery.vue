<script setup>
import { computed, defineAsyncComponent, ref } from 'vue'
import { Badge, Button, TabButtons, TextInput, usePageMeta } from 'frappe-ui'
import LayoutHeader from '@/components/LayoutHeader.vue'
import PalettePicker from '@/extensions/appearance/PalettePicker.vue'
import SpecimenBoard from './SpecimenBoard.vue'
import SubDocType from './SubDocType.vue'
import './gallery.css'

usePageMeta(() => ({ title: 'Komponenttikirjasto' }))
const view = ref('board')
const group = ref('')
const query = ref('')
const current = ref('Button')
const groupLabels = { Controls: 'Lomakkeet', Navigation: 'Navigaatio', Data: 'Tietonäkymät', Feedback: 'Palaute', Charts: 'Kaaviot' }
const files = import.meta.glob('/.theme-examples/*/*.vue')
const examples = Object.entries(files).map(([path, load]) => {
  const [, category, name] = path.match(/\/([^/]+)\/([^/]+)\.vue$/)
  return { category, name, demo: defineAsyncComponent(load) }
})
examples.push({
  category: 'Data',
  name: 'Sub DocType',
  keywords: 'subdoctype child doctype child table grid alitaulukko alidokumentti työajat CRM Service Day',
  demo: SubDocType,
})
for (const [name, category] of [
  ['FileUploader', 'Controls'], ['IconPicker', 'Controls'], ['ThemeSwitcher', 'Controls'],
  ['FloatingWindow', 'Navigation'], ['SettingsDialog + SettingsSidebar', 'Navigation'],
  ['LoadingIndicator', 'Feedback'], ['PickerShell', 'Controls'],
]) {
  examples.push({ category, name, demo: defineAsyncComponent(() => import('./OtherSpecimens.vue')) })
}
examples.sort((a, b) => a.name.localeCompare(b.name))
const visible = computed(() => {
  const search = query.value.trim().toLowerCase()
  return examples.filter(e =>
    (!group.value || e.category === group.value) &&
    [e.name, e.keywords].some(text => text?.toLowerCase().includes(search)))
})
const selected = computed(() => visible.value.find(e => e.name === current.value) || visible.value[0])
const options = [{ value: 'board', label: 'Tyylitaulu', iconLeft: 'lucide-panels-top-left' },
  { value: 'catalog', label: 'Kaikki esimerkit', iconLeft: 'lucide-layout-grid' }]
</script>

<template>
  <LayoutHeader>
    <template #left-header><span class="text-base-medium text-ink-gray-7">CRM &nbsp;/&nbsp; Komponenttikirjasto</span></template>
  </LayoutHeader>
  <main class="crm-gallery">
    <header class="gallery-heading">
      <div>
        <h1>Komponenttikirjasto</h1>
        <p>Frappe CRM:n pinnat, säätimet ja niiden käyttötilat.</p>
      </div>
    </header>
    <PalettePicker class="mt-5" :labels="{
      surface: 'Pintatyyli', standard: 'Tavallinen',
      tint: 'Lasin peittävyys', clear: 'Kirkas', frosted: 'Huurrettu', search: 'Haku',
      opaque: 'Näyttöasetuksesi käyttävät peittävää pintaa.',
      originals: 'Alkuperäiset teemat', materials: 'Materiaalit', parks: 'Kansallispuistot', space: 'Avaruus',
      underwater: 'Pinnan alla',
      palette: 'Väripaletit', studio: 'Studio', backdrop: 'Tausta',
      studioLabels: {
        paper: 'Paperi', cities: 'Kaupungit', textures: 'Pinnat', patterns: 'Kuviot',
        curve: 'Kaari', facet: 'Särmä', crane: 'Kurki', deer: 'Peura', london: 'Lontoo',
        sakura: 'Washi · Kirsikankukka', cornflower: 'Washi · Ruiskukka', dunes: 'Dyynit',
        'bubbles-small': 'Kuplamuovi · Pienet', 'bubbles-large': 'Kuplamuovi · Isot',
        'fluted-glass': 'Uritettu lasi', contours: 'Korkeuskäyrät', water: 'Vedenpinta',
        'brushed-steel': 'Harjattu teräs',
      },
      colors: {
        blue: 'Sininen', purple: 'Violetti', pink: 'Pinkki', red: 'Punainen',
        orange: 'Oranssi', yellow: 'Keltainen', green: 'Vihreä', gray: 'Harmaa',
      },
      coast: 'Meri päivällä ja illalla', mijas: 'Mijas', orangeGrove: 'Appelsiinilehto (kuvitus)',
      artwork: 'Taustakuva', light: 'Vaalea', original: 'Alkuperäinen',
      folds: 'Taiteltu paperi', seams: 'Kultasaumat', tides: 'Indigoaallot', fuji: 'Fuji',
    }" />
    <div class="gallery-nav"><TabButtons v-model="view" :options="options" aria-label="Kirjaston näkymä" /></div>
    <SpecimenBoard v-if="view === 'board'" />
    <section v-else class="gallery-catalog" aria-label="Komponenttihakemisto">
      <div class="gallery-index">
        <TextInput v-model="query" type="search" label="Hae komponenttia" placeholder="Esim. DatePicker" />
        <label for="gallery-group">Komponenttiryhmä</label>
        <select id="gallery-group" v-model="group"><option value="">Kaikki ryhmät</option><option v-for="(label, key) in groupLabels" :key="key" :value="key">{{ label }}</option></select>
        <p class="gallery-count" aria-live="polite">{{ visible.length }} esimerkkiä</p>
        <div class="gallery-index-items">
          <button v-for="e in visible" :key="e.name" type="button" :aria-current="selected === e ? 'true' : undefined" @click="current = e.name">
            {{ e.name }} <span aria-hidden="true">›</span>
          </button>
        </div>
      </div>
      <div v-if="selected" class="gallery-example">
        <header><h2>{{ selected.name }}</h2><Badge :label="groupLabels[selected.category]" /></header>
        <div class="gallery-demo" :key="selected.name"><component :is="selected.demo" :specimen="selected.name" /></div>
      </div>
      <p v-else class="gallery-example">Haulla ei löytynyt esimerkkejä.</p>
    </section>
  </main>
</template>

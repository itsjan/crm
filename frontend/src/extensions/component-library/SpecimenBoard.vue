<script setup>
import { onMounted, ref } from 'vue'
import SubDocType from './SubDocType.vue'
import BodyFontSelect from '@/extensions/appearance/BodyFontSelect.vue'
import { useBodyFontStore } from '@/extensions/appearance/body-font'
const font = useBodyFontStore()
import { Alert, Avatar, Badge, Button, Checkbox, Dialog, Progress, Radio, RadioGroup, Slider, Switch, Tabs, TextInput, toast } from 'frappe-ui'

const layers = [
  { id: 'base', name: 'Peruspinta' }, { id: 'raised', name: 'Kohotettu' },
  { id: 'inset', name: 'Upotettu' }, { id: 'pressed', name: 'Painettu' },
]
const tabs = [{ value: 'contacts', label: 'Henkilöt', iconLeft: 'lucide-users' },
  { value: 'tasks', label: 'Tehtävät', iconLeft: 'lucide-list-checks' },
  { value: 'notes', label: 'Muistiinpanot', iconLeft: 'lucide-notebook' }]
const items = {
  contacts: [['Aino Laine', 'Yhteyshenkilö', 'Aktiivinen'], ['Elias Koski', 'Myyntipäällikkö', 'Uusi']],
  tasks: [['Soita Ainolle', 'Tänään', 'Avoin'], ['Lähetä tarjous', 'Huomenna', 'Avoin']],
  notes: [['Asiakastapaaminen', 'Tänään', 'Luonnos']],
}
const tab = ref('contacts')
const email = ref('aino@example.com')
const choice = ref('weekly')
const subscribed = ref(true)
const enabled = ref(false)
const reminder = ref(true)
const chance = ref([65])
const dialogOpen = ref(false)
const subDocType = ref(null)
onMounted(() => {
  if (location.hash === '#sub-doctype') subDocType.value.scrollIntoView()
})
function confirmSample() {
  dialogOpen.value = false
  toast.success('Valinta vahvistettu')
}
</script>

<template>
  <div class="gallery-board">
    <section class="gallery-card materials">
      <h2>Pinnat ja syvyys</h2>
      <div class="layer-scale">
        <figure v-for="layer in layers" :key="layer.id">
          <div class="layer-sample" :data-material="layer.id"></div><figcaption>{{ layer.name }}</figcaption>
        </figure>
      </div>
    </section>
    <section class="gallery-card typography">
      <h2>Typografia</h2>
      <div class="type-pair"><b>Aa</b><div><strong>Bricolage Grotesque</strong><span>Otsikot · 640</span></div></div>
      <div class="type-pair"><b>Aa</b><div><strong>{{ font.selected.label }}</strong><span>Käyttöliittymä · 400</span></div></div>
      <BodyFontSelect label="Leipätekstin fontti" class="mt-3" />
    </section>
    <section id="sub-doctype" ref="subDocType" class="gallery-card col-span-full scroll-mt-5" aria-labelledby="sub-doctype-title">
      <h2 id="sub-doctype-title">Sub DocType</h2>
      <SubDocType />
    </section>
    <section class="gallery-card sample-navigation">
      <h2>Välilehdet ja rivit</h2>
      <Tabs v-model="tab" :tabs="tabs" class="crm-material-tabs">
        <template #tab-panel="{ tab: active }">
          <div class="gallery-rows">
            <div v-for="[title, detail, status] in items[active.value]" :key="title">
              <Avatar v-if="active.value === 'contacts'" :label="title" size="md" />
              <span v-else :class="[active.iconLeft, 'size-5']" aria-hidden="true"></span>
              <span class="sample-name">{{ title }}<small>{{ detail }}</small></span>
              <Badge :label="status" :theme="status === 'Aktiivinen' ? 'green' : 'gray'" />
            </div>
          </div>
        </template>
      </Tabs>
    </section>
    <section class="gallery-card">
      <h2>Painikkeet</h2>
      <div class="button-examples">
        <Button variant="solid" label="Tallenna" icon-left="lucide-check" @click="toast.success('Esimerkki tallennettu')" />
        <Button label="Avaa" @click="dialogOpen = true" />
        <Button label="Ei käytössä" disabled />
      </div>
      <TextInput v-model="email" type="email" label="Sähköposti" :error="email && !/.+@.+\..+/.test(email) ? 'Tarkista sähköpostiosoite.' : ''" />
    </section>
    <section class="gallery-card">
      <h2>Valinnat</h2>
      <div class="settings-examples">
        <Checkbox v-model="subscribed" label="Sähköposti-ilmoitukset" />
        <Switch v-model="enabled" label="Muistutukset" />
        <Switch v-model="reminder" label="Viikkokooste" />
        <RadioGroup v-model="choice" label="Koosteen toimitus" orientation="horizontal">
          <Radio value="daily" label="Päivittäin" /><Radio value="weekly" label="Viikoittain" />
        </RadioGroup>
      </div>
    </section>
    <section class="gallery-card">
      <h2>Palaute ja edistyminen</h2>
      <Alert title="Luonnos on tallennettu" theme="green" />
      <div class="gallery-range"><span>Todennäköisyys</span><strong>{{ chance[0] }} %</strong></div>
      <Slider v-model="chance" aria-label="Todennäköisyys" />
      <Progress :value="chance[0]" aria-label="Edistyminen" />
    </section>
  </div>
  <Dialog v-model:open="dialogOpen" title="Esimerkkitietue" message="Vahvista valinta tai sulje ikkuna."
    :actions="[{ label: 'Vahvista', variant: 'solid', onClick: confirmSample }]" />
</template>

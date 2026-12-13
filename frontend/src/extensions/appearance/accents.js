import { useStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, watchEffect } from 'vue'
import { sessionStore } from '@/stores/session'
import { studioBackgrounds } from './studio'

export const accentColors = [
  { id: 'blue', label: 'Blue', swatch: '#4885d6' },
  { id: 'purple', label: 'Purple', swatch: '#805bb5' },
  { id: 'pink', label: 'Pink', swatch: '#d05e9c' },
  { id: 'red', label: 'Red', swatch: '#c4565c' },
  { id: 'orange', label: 'Orange', swatch: '#d6803f' },
  { id: 'yellow', label: 'Yellow', swatch: '#d5aa42' },
  { id: 'green', label: 'Green', swatch: '#609765' },
  { id: 'gray', label: 'Gray', swatch: '#78828e' },
]

const studio = { id: 'studio', label: 'Studio', backdrops: studioBackgrounds.map(option => option.id) }
const illustratedBackdrops = ['artwork', 'light', 'original']

export const paletteCollections = [
  {
    id: 'originals',
    palettes: [
      { id: 'kintsugi', label: 'Kintsugi', backdrops: ['light', 'original', 'seams'] },
      { id: 'shu', label: 'Shu', backdrops: ['light', 'original', 'fuji'] },
      { id: 'aizome', label: 'Aizome', backdrops: ['light', 'original', 'tides'] },
      {
        id: 'fuengirola', label: 'Fuengirola', backdrops: ['coast', 'mijas', ...illustratedBackdrops],
        backdropLabels: { artwork: 'orangeGrove' },
        photos: {
          coast: {
            author: 'Michael Gaylard',
            source: 'https://commons.wikimedia.org/wiki/File:A_view_of_Fuengirola_(48829279762).jpg',
            license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
            dark: {
              author: 'Ignaciogavira',
              source: 'https://commons.wikimedia.org/wiki/File:Fuengirolapanorama.jpg',
              license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
            },
          },
          mijas: {
            author: 'Olaf Tausch',
            source: 'https://commons.wikimedia.org/wiki/File:Fuengirola_Panorama_05.jpg',
            license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
          },
        },
      },
      { id: 'suopursu', label: 'Suopursu', backdrops: illustratedBackdrops },
      { id: 'yopaino', label: 'Iltamuste', backdrops: illustratedBackdrops },
      {
        id: 'fuji', label: 'Fuji', backdrops: illustratedBackdrops,
        photos: {
          artwork: {
            author: 'Alpsdake',
            source: 'https://commons.wikimedia.org/wiki/File:Autumn_leaf_color_and_Mount_Fuji_from_Lake_Kawaguchi.jpg',
            license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
            dark: {
              author: 'Alpsdake',
              source: 'https://commons.wikimedia.org/wiki/File:Mount_Fuji_and_Fog_over_Lake_Yamanaka.jpg',
              license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
            },
          },
        },
      },
    ],
  },
  {
    id: 'materials',
    palettes: [
      { id: 'kupari', label: 'Patinakupari', backdrops: illustratedBackdrops },
      { id: 'pellava', label: 'Pellava', backdrops: illustratedBackdrops },
      { id: 'spektroliitti', label: 'Spektroliitti', backdrops: illustratedBackdrops },
    ],
  },
  {
    id: 'parks',
    palettes: [
      {
        id: 'koli', label: 'Koli', backdrops: illustratedBackdrops,
        photos: {
          artwork: {
            author: 'Simo Räsänen (Ximonic)',
            source: 'https://commons.wikimedia.org/wiki/File:View_to_Pielinen_from_Paha-Koli_in_Lieksa,_Finland,_2019_July.jpg',
            license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
          },
        },
      },
      { id: 'serengeti', label: 'Serengeti', backdrops: illustratedBackdrops },
      {
        id: 'denali', label: 'Denali', backdrops: illustratedBackdrops,
        photos: {
          artwork: {
            author: 'Emily Mesner / National Park Service',
            source: 'https://commons.wikimedia.org/wiki/File:Denali,_Denali_National_Park_and_Preserve.jpg',
          },
        },
      },
    ],
  },
  {
    id: 'space',
    palettes: [
      {
        id: 'earth', label: 'Maa', backdrops: illustratedBackdrops,
        photos: {
          artwork: {
            author: 'NASA / Apollo 17',
            source: 'https://commons.wikimedia.org/wiki/File:The_Blue_Marble_4463x4163.jpg',
          },
        },
      },
      {
        id: 'orion', label: 'Orion', backdrops: illustratedBackdrops,
        photos: {
          artwork: {
            author: 'Keesscherer',
            source: 'https://commons.wikimedia.org/wiki/File:The_Great_Orion_Nebula_Messier_42_(M42).jpg',
            license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
            dark: {
              author: 'Parker Bossier',
              source: 'https://commons.wikimedia.org/wiki/File:M42_-_Orion_Nebula.jpg',
              license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
            },
          },
        },
      },
      {
        id: 'saturn', label: 'Saturnus', backdrops: illustratedBackdrops,
        photos: {
          artwork: {
            author: 'NASA / Kevin Gill',
            source: 'https://commons.wikimedia.org/wiki/File:Natural_color_global_view_of_Saturn_and_its_rings.jpg',
            license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
            dark: {
              author: 'NASA / JPL-Caltech / Space Science Institute',
              source: 'https://commons.wikimedia.org/wiki/File:PIA12567-PlanetSaturn-NaturalColor-20180716.jpg',
            },
          },
        },
      },
    ],
  },
  {
    id: 'underwater',
    palettes: [
      {
        id: 'jaavalo', label: 'Jäävalo', backdrops: illustratedBackdrops,
        photos: {
          artwork: {
            author: 'Erwan Amice',
            source: 'https://commons.wikimedia.org/wiki/File:Ice_planet_and_antarctic_jellyfish.jpg',
            license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
          },
        },
      },
      {
        id: 'perhoskalat', label: 'Perhoskalat', backdrops: illustratedBackdrops,
        photos: {
          artwork: {
            author: 'Charles J. Sharp',
            source: 'https://commons.wikimedia.org/wiki/File:Pacific_double-saddle_butterflyfish_(Chaetodon_ulietensis)_and_other_Chaetodon_Moorea.jpg',
            license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
          },
        },
      },
      {
        id: 'vastavalo', label: 'Vastavalo', backdrops: illustratedBackdrops,
        photos: {
          artwork: {
            author: 'טל שמע',
            source: 'https://commons.wikimedia.org/wiki/File:Eilat_Dolphin_Reef_(3).jpg',
            license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
          },
        },
      },
    ],
  },
]
const palettes = paletteCollections.flatMap(collection => collection.palettes)

export const useAccentStore = defineStore('crm-accent', () => {
  const session = sessionStore()
  const surface = useStorage(
    computed(() => `crm:surface:${session.user || 'Guest'}`),
    'standard', undefined, { writeDefaults: false },
  )
  const savedTint = useStorage(
    computed(() => `crm:glass-tint:${session.user || 'Guest'}`),
    50, undefined, { writeDefaults: false },
  )
  const glassTint = computed({
    get() {
      return Number.isFinite(savedTint.value)
        ? Math.max(0, Math.min(100, Math.round(savedTint.value)))
        : 50
    },
    set(value) { savedTint.value = value },
  })
  watchEffect(() => {
    document.documentElement.dataset.crmSurface = surface.value === 'glass' ? 'glass' : 'standard'
    document.documentElement.style.setProperty('--crm-glass-tint', String(glassTint.value))
  })
  // Keep the original key so existing browser preferences carry over.
  const storageKey = computed(() => `crm:preview-accent:${session.user || 'Guest'}`)
  const accent = useStorage(storageKey, 'blue', undefined, { writeDefaults: false })
  const activeColor = computed(() => accentColors.find(({ id }) => id === accent.value) || accentColors[0])

  watchEffect(() => {
    document.documentElement.dataset.crmAccent = activeColor.value.id
  })

  const palette = useStorage(
    computed(() => `crm:palette:${session.user || 'Guest'}`),
    'studio', undefined, { writeDefaults: false },
  )
  const activePalette = computed(() => palettes.find(p => p.id === palette.value) || studio)
  watchEffect(onCleanup => {
    if (activePalette.value.id === 'studio') return
    // Frappe UI charts re-read their color tokens on root class changes.
    const classes = ['crm-themed-palette', `crm-palette-${activePalette.value.id}`]
    if (activePalette.value.backdrops.includes('artwork')) classes.push('crm-illustrated-palette')
    document.documentElement.classList.add(...classes)
    onCleanup(() => document.documentElement.classList.remove(...classes))
  })

  const savedBackdrop = useStorage(
    computed(() => `crm:backdrop:${session.user || 'Guest'}:${activePalette.value.id}`),
    '', undefined, { writeDefaults: false },
  )
  const backdrop = computed({
    get() {
      const options = activePalette.value.backdrops
      return options.includes(savedBackdrop.value) ? savedBackdrop.value : options[0]
    },
    set(value) {
      savedBackdrop.value = value
    },
  })
  watchEffect(() => {
    const value = backdrop.value
    document.documentElement.dataset.crmBackdropChoice = value
    document.documentElement.dataset.crmBackdrop =
      value === 'light' || value === 'original' ? value : 'artwork'
  })

  const studioBackground = computed(() => studioBackgrounds.find(option => option.id === backdrop.value))
  watchEffect(onCleanup => {
    if (activePalette.value.id !== 'studio') return
    const root = document.documentElement
    const { frame, image } = studioBackground.value
    root.dataset.crmStudioFrame = frame
    root.style.setProperty('--studio-image', image)
    onCleanup(() => {
      delete root.dataset.crmStudioFrame
      root.style.removeProperty('--studio-image')
    })
  })

  function selectStudioAccent(id) {
    accent.value = id
    palette.value = 'studio'
  }

  return { surface, glassTint, accent, activeColor, palette, activePalette, backdrop, studioBackground, selectStudioAccent }
})

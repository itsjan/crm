import foldedPaper from './folded-paper.webp'

// Vite supplies hashed URLs. Only the active wallpaper and visible cards need
// to download their images, irrespective of how many colors use each one.
const images = import.meta.glob('./studio/*.webp', { eager: true, import: 'default' })

function picture(id, label, frame) {
  const url = id === 'folds' ? foldedPaper : images[`./studio/${id}.webp`]
  return { id, label, frame, image: `url("${url}")` }
}

export const studioGroups = [
  {
    id: 'paper', label: 'Paper',
    options: [
      { id: 'original', label: 'Original', frame: 'plain', image: 'none' },
      picture('folds', 'Folded paper', 'paper'),
      picture('curve', 'Curve', 'paper'),
      picture('facet', 'Facet', 'paper'),
      picture('crane', 'Crane', 'origami'),
      picture('deer', 'Deer', 'origami'),
    ],
  },
  {
    id: 'cities', label: 'Cities',
    options: [
      picture('london', 'London', 'city'),
      picture('helsinki', 'Helsinki', 'city'),
      picture('barcelona', 'Barcelona', 'city'),
      picture('new-york', 'New York', 'city'),
      picture('tokyo', 'Tokyo', 'city'),
    ],
  },
  {
    id: 'textures', label: 'Textures',
    options: [
      picture('washi', 'Washi', 'texture'),
      picture('sakura', 'Washi · Cherry blossom', 'texture'),
      picture('cornflower', 'Washi · Cornflower', 'texture'),
      picture('dunes', 'Dunes', 'texture'),
      picture('bubbles-small', 'Bubble wrap · Small', 'texture'),
      picture('bubbles-large', 'Bubble wrap · Large', 'texture'),
    ],
  },
  {
    id: 'patterns', label: 'Patterns',
    options: [
      picture('fluted-glass', 'Fluted glass', 'texture'),
      picture('contours', 'Contours', 'texture'),
      picture('water', 'Water surface', 'texture'),
      picture('brushed-steel', 'Brushed steel', 'texture'),
      picture('terrazzo', 'Terrazzo', 'texture'),
    ],
  },
]

export const studioBackgrounds = studioGroups.flatMap(group => group.options)

const seedling = {
  id: 'sample-seedling',
  image: '/spinach-seedlings.jpg',
  stage: 'Seedling',
  health: 'New growth',
  sample: true,
}

const growing = {
  id: 'sample-growing',
  image: '/spinach-camera.jpg',
  stage: 'Vegetative growth',
  health: 'Leaf development',
  sample: true,
}

const mature = {
  id: 'sample-mature',
  image: '/spinach-harvest.jpg',
  stage: 'Harvest ready',
  health: 'Mature foliage',
  sample: true,
}

export const sampleCurrentPhotos = [growing, seedling]

export const samplePhotoFolders = {
  Stopped: { id: 'sample-stopped', name: 'Example stopped batch', sample: true, photos: [seedling, growing] },
  Harvested: { id: 'sample-harvested', name: 'Example harvested batch', sample: true, photos: [growing, mature] },
}

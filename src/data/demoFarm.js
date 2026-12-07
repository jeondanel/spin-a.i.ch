const samplePhotos = (dates) => dates.map(([date, stage], index) => ({
  id: index + 1, date, stage, health: 'Healthy', image: '/spinach-camera.jpg',
}))

export const initialBatch = {
  id: 1, start: '2026-11-26T09:00:00', sample: true,
  photos: samplePhotos([['2026-12-07T08:45:00', 'Vegetative growth'], ['2026-11-30T08:30:00', 'Seedling']]),
}

export const initialRecords = [
  { id: 0, start: '2026-10-15T08:00:00', end: '2026-11-18T10:30:00', status: 'Harvested', notes: 'Uniform leaf growth at harvest.', sample: true, photos: samplePhotos([['2026-11-18T09:00:00', 'Ready for harvest'], ['2026-11-02T09:00:00', 'Vegetative growth'], ['2026-10-19T09:00:00', 'Seedling']]) },
  { id: -1, start: '2026-09-22T08:00:00', end: '2026-10-03T10:00:00', status: 'Stopped', notes: 'Monitoring paused for reservoir maintenance.', sample: true, photos: [] },
]

export const initialEvents = [
  { id: 'one', date: '2026-12-07T09:12:00', type: 'Alert', title: 'Water temperature above target', description: 'Reservoir reached 21.4 °C. Cooling activated.' },
  { id: 'two', date: '2026-12-07T09:08:00', type: 'Cooling', title: 'Cooling cycle started', description: 'Reservoir temperature crossed the upper threshold.' },
  { id: 'three', date: '2026-12-07T08:50:00', type: 'Misting', title: 'Misting cycle completed', description: 'Chamber misting ran for 30 seconds.' },
  { id: 'four', date: '2026-12-07T08:45:00', type: 'System', title: 'Camera capture received', description: 'Batch 1 photo added to the gallery.' },
  { id: 'five', date: '2026-12-07T08:15:00', type: 'Alert', title: 'Chamber temperature above target', description: 'Chamber peaked at 26.1 °C.' },
]

export const initialFarm = { batch: initialBatch, records: initialRecords, events: initialEvents, nextId: 2, pending: false }

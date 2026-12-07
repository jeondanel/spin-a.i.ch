const hour = 60 * 60 * 1000

export function createMonitoringPreview(now = Date.now()) {
  const sensors = [
    ['chamber-temperature', [22.1, 21.9, 22.4, 23.0, 23.4, 22.8, 22.5]],
    ['chamber-humidity', [73, 75, 72, 69, 68, 70, 72]],
    ['water-temperature', [19.1, 18.7, 18.5, 18.8, 18.6, 18.4, 18.3]],
    ['reservoir-level', [91, 90, 89, 88, 87, 86, 85]],
  ]

  const readings = Array.from({ length: 7 }, (_, index) => ({
    date: new Date(now - (6 - index) * 3 * hour).toISOString(),
    values: Object.fromEntries(sensors.map(([sensor, values]) => [sensor, values[index]])),
  }))

  const events = [
    ['Cooling', 'Reservoir cooling finished', 'Water temperature reached the configured target.'],
    ['Misting', 'Misting cycle completed', 'The chamber misting cycle ran for 30 seconds.'],
    ['System', 'Sensor heartbeat received', 'The chamber controller checked in.'],
  ].map(([type, title, description], index) => ({
    id: 'preview-' + index,
    date: new Date(now - (index + 1) * hour).toISOString(),
    type, title, description, sample: true,
  }))

  return { readings, events }
}

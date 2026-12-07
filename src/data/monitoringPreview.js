const hour = 60 * 60 * 1000

export function createMonitoringPreview(now = Date.now()) {
  const sensors = [
    ['chamber-temperature', [22.1, 21.9, 22.4, 23.0, 23.4, 22.8, 22.5], .3],
    ['chamber-humidity', [73, 75, 72, 69, 68, 70, 72], -2],
    ['water-temperature', [19.1, 18.7, 18.5, 18.8, 18.6, 18.4, 18.3], .2],
    ['reservoir-level', [91, 90, 89, 88, 87, 86, 85], 3],
  ]

  const readings = [2, 1, 0].flatMap((daysAgo) => {
    const start = new Date(now)
    start.setHours(0, 0, 0, 0)
    start.setDate(start.getDate() - daysAgo)
    const next = new Date(start)
    next.setDate(next.getDate() + 1)
    const duration = Math.min(now, next.getTime() - 1) - start.getTime()
    return Array.from({ length: 7 }, (_, index) => ({
      date: new Date(start.getTime() + duration * index / 6).toISOString(),
      values: Object.fromEntries(sensors.map(([sensor, values, drift]) => [sensor, Number((values[index] + daysAgo * drift).toFixed(1))])),
    }))
  })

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

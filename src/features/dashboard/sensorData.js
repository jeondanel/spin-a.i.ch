export const trendSeries = {
  'chamber-temperature': { label: 'Chamber temperature', unit: '°C', color: 'forest' },
  'chamber-humidity': { label: 'Chamber humidity', unit: '%', color: 'lime', dash: '7 4' },
  'outdoor-temperature': { label: 'Outdoor temperature', unit: '°C', color: 'ochre', dash: '3 4' },
  'outdoor-humidity': { label: 'Outdoor humidity', unit: '%', color: 'olive', dash: '11 4' },
  'water-temperature': { label: 'Water temperature', unit: '°C', color: 'mint', dash: '5 3 2 3' },
  'reservoir-level': { label: 'Reservoir level', unit: '%', color: 'leaf' },
}

export const trendGroups = {
  All: Object.keys(trendSeries),
  Chamber: ['chamber-temperature', 'chamber-humidity'],
  Weather: ['outdoor-temperature', 'outdoor-humidity'],
  Water: ['water-temperature', 'reservoir-level'],
}

export const sensors = [
  ['temperature', 'chamber-temperature', 'green'],
  ['droplet', 'chamber-humidity', 'lime'],
  ['reservoir', 'reservoir-level', 'leaf'],
  ['water', 'water-temperature', 'teal'],
].map(([icon, id, tone]) => {
  const { label, unit } = trendSeries[id]
  return [icon, label, '—', unit, 'Awaiting sensor data', id, tone]
})

export const preCoolingSensors = sensors.filter((item) => item[5] !== 'reservoir-level')

export function latestReading(readings = [], sensor) {
  return readings.reduce((latest, reading) => {
    if (!Number.isFinite(reading.values?.[sensor]) || !Number.isFinite(Date.parse(reading.date))) return latest
    return !latest || Date.parse(reading.date) >= Date.parse(latest.date) ? reading : latest
  }, null)?.values[sensor]
}

export function dailySensorReadings(readings = [], sensor, now = new Date()) {
  return ['Today', 'Yesterday', 'Day before yesterday'].map((label, daysAgo) => {
    const start = new Date(now)
    start.setHours(0, 0, 0, 0)
    start.setDate(start.getDate() - daysAgo)
    const next = new Date(start)
    next.setDate(next.getDate() + 1)
    const value = latestReading(readings.filter((item) => {
      const date = Date.parse(item.date)
      return date >= start.getTime() && date < next.getTime()
    }), sensor)
    return { label, date: start.toISOString(), values: { [sensor]: value } }
  })
}

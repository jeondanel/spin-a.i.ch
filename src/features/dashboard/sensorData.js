export const trendSeries = {
  'chamber-temperature': {
    label: 'Chamber temperature', unit: '°C', color: 'forest',
    values: [21, 21.5, 21.2, 22.6, 22.1, 23.4, 22.8, 23.6, 22.4], min: 18, max: 26,
  },
  'chamber-humidity': {
    label: 'Chamber humidity', unit: '%', color: 'lime', dash: '7 4',
    values: [68, 70, 69, 72, 73, 70, 75, 73, 71], min: 60, max: 80,
  },
  'outdoor-temperature': {
    label: 'Outdoor temperature', unit: '°C', color: 'ochre', dash: '3 4',
    values: [25, 26.5, 27, 29.4, 30, 31.8, 31.6, 32, 31.5], min: 20, max: 36,
  },
  'outdoor-humidity': {
    label: 'Outdoor humidity', unit: '%', color: 'olive', dash: '11 4',
    values: [75, 74, 72, 70, 70, 67, 63, 64, 63], min: 50, max: 90,
  },
  'water-temperature': {
    label: 'Water temperature', unit: '°C', color: 'mint', dash: '5 3 2 3',
    values: [19.7, 19.5, 19, 18.8, 18.4, 18.9, 18.5, 18.3, 18.2], min: 16, max: 20,
  },
  'reservoir-level': {
    label: 'Reservoir level', unit: '%', color: 'leaf',
    values: [91, 90, 90, 88, 87, 86, 86, 85, 84], min: 80, max: 100,
  },
}

export const trendGroups = {
  All: Object.values(trendSeries),
  Chamber: [trendSeries['chamber-temperature'], trendSeries['chamber-humidity']],
  Weather: [trendSeries['outdoor-temperature'], trendSeries['outdoor-humidity']],
  Water: [trendSeries['water-temperature'], trendSeries['reservoir-level']],
}

export const sensors = [
  ['temperature', 'chamber-temperature', 'Within target', 'green'],
  ['droplet', 'chamber-humidity', 'Within target', 'lime'],
  ['reservoir', 'reservoir-level', 'Hydroponics & misting', 'leaf'],
  ['water', 'water-temperature', 'Ready for growing', 'teal'],
].map(([icon, id, hint, tone]) => {
  const { label, values, unit } = trendSeries[id]
  return [icon, label, String(values.at(-1)), unit, hint, id, tone]
})

export const preCoolingSensors = sensors.filter((item) => item[5] !== 'reservoir-level')

export const weather = [
  ['sun', 'Temperature', '31.5', '°C', 'Partly cloudy', '', 'orange'],
  ['droplet', 'Humidity', '63', '%', 'Outdoor relative humidity', '', 'lime'],
  ['rain', 'Precipitation', '0.0', 'mm/h', '10% rain chance · Wind 1.7 m/s', '', 'teal'],
]

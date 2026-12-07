export const sensors = [
  ['temperature', 'Chamber temperature', '22.4', '°C', 'Within target', 'Chamber', 'orange'],
  ['droplet', 'Chamber humidity', '71', '%', 'Within target', 'Chamber', 'blue'],
  ['reservoir', 'Reservoir level', '84', '%', 'Hydroponics & misting', 'Water', 'green'],
  ['water', 'Water temperature', '18.2', '°C', 'Ready for growing', 'Water', 'teal'],
]

export const weather = [
  ['sun', 'Temperature', '31.5', '°C', 'Partly cloudy', '', 'orange'],
  ['droplet', 'Humidity', '63', '%', 'Outdoor relative humidity', '', 'blue'],
  ['rain', 'Precipitation', '0.0', 'mm/h', '10% rain chance · Wind 1.7 m/s', '', 'teal'],
]

export const trendData = {
  Chamber: [
    { label: 'Chamber temperature', unit: '°C', values: [21, 21.5, 21.2, 22.6, 22.1, 23.4, 22.8, 23.6, 22.4], min: 18, max: 26 },
    { label: 'Chamber humidity', unit: '%', values: [68, 70, 69, 72, 73, 70, 75, 73, 71], min: 60, max: 80 },
  ],
  Weather: [
    { label: 'Outdoor temperature', unit: '°C', values: [25, 26.5, 27, 29.4, 30, 31.8, 31.6, 32, 31.5], min: 20, max: 36 },
    { label: 'Outdoor humidity', unit: '%', values: [75, 74, 72, 70, 70, 67, 63, 64, 63], min: 50, max: 90 },
  ],
  Water: [
    { label: 'Water temperature', unit: '°C', values: [19.7, 19.5, 19, 18.8, 18.4, 18.9, 18.5, 18.3, 18.2], min: 16, max: 20 },
    { label: 'Reservoir level', unit: '%', values: [91, 90, 90, 88, 87, 86, 86, 85, 84], min: 80, max: 100 },
  ],
}

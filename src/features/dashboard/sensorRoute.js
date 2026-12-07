import { useSyncExternalStore } from 'react'

const prefix = '#sensor/'
const currentSensor = () => window.location.hash.startsWith(prefix) ? window.location.hash.slice(prefix.length) : ''

function subscribe(callback) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

export const sensorHref = (id) => prefix + id

export function useSensorHistory() {
  return useSyncExternalStore(subscribe, currentSensor, () => '')
}

export function clearSensorHistory() {
  if (!currentSensor()) return
  window.location.hash = ''
}

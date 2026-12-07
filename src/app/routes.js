import { useSyncExternalStore } from 'react'
import { batchName } from '../features/batches/batch'
import { sensors } from '../features/dashboard/sensorData'

export const routes = [
  ['Dashboard', 'grid', '/dashboard'],
  ['Photos', 'photo', '/photos'],
  ['Batches', 'folder', '/batches'],
  ['Logs', 'logs', '/logs'],
]

const routeChange = 'spin-route-change'
const sensorPrefix = '/dashboard/sensors/'

export const sensorHref = (id) => sensorPrefix + id
export const recordHref = (batch) => '/batches/' + batchName(batch).toLowerCase().replaceAll(' ', '-')

export function matchRoute(pathname, hash = '') {
  const path = pathname.replace(/\/+$/, '') || '/'
  const sensor = hash.startsWith('#sensor/')
    ? hash.slice('#sensor/'.length)
    : path.startsWith(sensorPrefix) ? path.slice(sensorPrefix.length) : ''
  if (sensors.some((item) => item[5] === sensor)) return { page: 'Dashboard', path: sensorHref(sensor), sensor }

  const direct = routes.find(([, , href]) => path === href)
  if (direct) return { page: direct[0], path }
  if (/^\/batches\/[a-z0-9-]+$/.test(path)) return { page: 'Batches', path }
  return { page: 'Dashboard', path: '/dashboard' }
}

function subscribe(callback) {
  const events = ['popstate', 'hashchange', routeChange]
  events.forEach((event) => window.addEventListener(event, callback))
  return () => events.forEach((event) => window.removeEventListener(event, callback))
}

export function useAppLocation() {
  return useSyncExternalStore(subscribe, () => window.location.pathname + window.location.hash, () => '/')
}

export function navigateTo(path, replace = false) {
  const href = path + (replace ? window.location.search : '')
  if (new URL(href, window.location.origin).href === window.location.href) return
  if (replace) window.history.replaceState(window.history.state, '', href)
  else window.history.pushState(null, '', href)
  window.dispatchEvent(new Event(routeChange))
}

export function followAppLink(event, navigate = navigateTo) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  navigate(event.currentTarget.pathname)
}

import { useEffect, useState } from 'react'
import Dialog from '../components/Dialog'
import Icon from '../components/Icon'
import useFarm from '../data/useFarm'
import { createMonitoringPreview } from '../data/monitoringPreview'
import SignIn from '../pages/SignIn'
import BatchActionDialog from '../features/batches/BatchActionDialog'
import Batches from '../pages/Batches'
import Dashboard from '../pages/Dashboard'
import Logs from '../pages/Logs'
import PhotoDialog from '../features/photos/PhotoDialog'
import Photos from '../pages/Photos'
import SensorHistory from '../pages/SensorHistory'
import { batchName } from '../features/batches/batch'
import { trendSeries } from '../features/dashboard/sensorData'
import useInstallPrompt from '../hooks/useInstallPrompt'
import useStored from '../hooks/useStored'
import useSession from '../hooks/useSession'
import useWeather from '../features/dashboard/useWeather'
import Header from './Header'
import { matchRoute, navigateTo, recordHref, routes, useAppLocation } from './routes'
import '../styles/app.css'

export default function App() {
  const [dark, setDark] = useStored('spin-theme', false)
  const { signedIn, locked, lockError, openSession, lock: lockSession } = useSession()
  const weather = useWeather(signedIn === true)
  const { batch, records, events, message, startMonitoring, finishMonitoring, deleteRecord, clearBatches } = useFarm()
  const [preview] = useState(createMonitoringPreview)
  const { installed, requestInstall } = useInstallPrompt()
  const [recordToDelete, setRecordToDelete] = useState(null)
  const [photoViewer, setPhotoViewer] = useState(null)
  const [tab, setTab] = useState('All')
  const [filter, setFilter] = useState('All events')
  const [query, setQuery] = useState('')
  const [panel, setPanel] = useState('')
  const [read, setRead] = useStored('spin-read-alerts', false)
  const [action, setAction] = useState('')
  const alerts = events.filter((event) => event.type === 'Alert')
  const showingSample = !batch?.readings?.length
  const displayReadings = showingSample ? preview.readings : batch.readings
  const location = useAppLocation()
  const [pathname, hash = ''] = location.split(/(?=#)/, 2)
  const { page, path, sensor } = matchRoute(pathname, hash)
  const record = page === 'Batches' ? records.find((item) => recordHref(item) === path) : undefined
  const activePath = page === 'Batches' && !record ? '/batches' : path
  const title = !signedIn
    ? (locked ? 'Screen locked' : 'Sign in')
    : sensor ? trendSeries[sensor].label + ' history' : record ? batchName(record) : page

  useEffect(() => {
    if (signedIn && (window.location.pathname !== activePath || window.location.href.includes('#'))) {
      navigateTo(activePath, true)
    }
  }, [location, activePath, signedIn])

  useEffect(() => {
    document.title = title + ' | SPIN-A.I.CH'
  }, [title])

  useEffect(() => {
    if (signedIn) window.scrollTo(0, 0)
  }, [activePath, signedIn])

  function navigate(next) {
    setPanel('')
    navigateTo(next)
  }

  async function lock() {
    if (!await lockSession()) return
    setPanel('')
    closeAction()
    setPhotoViewer(null)
    window.scrollTo(0, 0)
  }

  function closeAction() {
    setRecordToDelete(null)
    setAction('')
  }

  function confirmAction(notes) {
    switch (action) {
      case 'start': startMonitoring(); break
      case 'harvest': finishMonitoring('Harvested', notes); break
      case 'stop': finishMonitoring('Stopped', notes); break
      case 'delete': if (recordToDelete) deleteRecord(recordToDelete); break
      case 'clear': clearBatches(); break
    }
    closeAction()
  }

  function requestRecordDeletion(item) {
    setRecordToDelete(item)
    setAction('delete')
  }

  function openPhoto(photo, photos = [photo]) {
    setPhotoViewer({ photos, initialIndex: Math.max(0, photos.indexOf(photo)) })
  }

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <Header {...{ signedIn, routes, navigate, alerts, panel, setPanel, read, setRead, lock, page }} />
      {signedIn === null ? <main className="auth-wrap"><p role="status">Checking session…</p></main> : !signedIn ? <SignIn locked={locked} onLogin={openSession} /> : (
        <main className="workspace view-enter">
          {sensor ? <SensorHistory sensor={sensor} batch={batch} readings={displayReadings} sample={showingSample} onBack={() => navigate('/dashboard')} /> : page === 'Dashboard' && (
            <Dashboard
              {...{ batch, tab, setTab, installed, weather }}
              readings={displayReadings}
              sample={showingSample}
              installApp={() => requestInstall(() => setAction('install'))}
              onAction={setAction}
              onOpenPhoto={openPhoto}
            />
          )}
          <div className="retained-view" hidden={Boolean(sensor) || page !== 'Photos'}>
            <Photos {...{ batch, records }} onOpen={openPhoto} />
          </div>
          {!sensor && page === 'Batches' && (
            <Batches {...{ records, record, navigate }} activeBatch={batch} onOpen={openPhoto} onDelete={requestRecordDeletion} onClear={() => setAction('clear')} />
          )}
          {!sensor && page === 'Logs' && (
            <Logs {...{ filter, setFilter, query, setQuery }} events={[...events, ...preview.events]} />
          )}
        </main>
      )}
      <button className="theme-toggle" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
        <Icon name={dark ? 'sun' : 'moon'} size={22} />
      </button>
      {signedIn && (lockError || message) && <div className="toast card" role="status">{lockError || message}</div>}
      {photoViewer && <PhotoDialog {...photoViewer} onClose={() => setPhotoViewer(null)} />}
      {action === 'install' ? (
        <Dialog title="Install SPIN-A.I.CH" onClose={closeAction}>
          <p>Use your browser’s Install app or Add to Home Screen option. In Safari on iOS, open Share and select Add to Home Screen.</p>
        </Dialog>
      ) : action && (
        <BatchActionDialog key={action} action={action} record={recordToDelete} onCancel={closeAction} onConfirm={confirmAction} />
      )}
    </div>
  )
}

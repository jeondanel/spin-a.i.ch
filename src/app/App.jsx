import { useEffect, useState } from 'react'
import Dialog from '../components/Dialog'
import Icon from '../components/Icon'
import useFarm from '../data/useFarm'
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
import Header from './Header'
import { matchRoute, navigateTo, recordHref, routes, useAppLocation } from './routes'
import '../styles/app.css'

export default function App() {
  const [dark, setDark] = useStored('spin-theme', false)
  const [session, setSession] = useStored('spin-signed-in', false)
  const { batch, records, events, message, startMonitoring, finishMonitoring, deleteRecord } = useFarm()
  const { installed, requestInstall } = useInstallPrompt()
  const [photoVisit, setPhotoVisit] = useState(0)
  const [recordToDelete, setRecordToDelete] = useState(null)
  const [activePhoto, setActivePhoto] = useState(null)
  const [tab, setTab] = useState('All')
  const [filter, setFilter] = useState('All events')
  const [query, setQuery] = useState('')
  const [panel, setPanel] = useState('')
  const [read, setRead] = useStored('spin-read-alerts', false)
  const [action, setAction] = useState('')
  const signedIn = session === true
  const alerts = events.filter((event) => event.type === 'Alert')
  const location = useAppLocation()
  const [pathname, hash = ''] = location.split(/(?=#)/, 2)
  const { page, path, sensor } = matchRoute(pathname, hash)
  const record = page === 'Batches' ? records.find((item) => recordHref(item) === path) : undefined
  const activePath = page === 'Batches' && !record ? '/batches' : path
  const title = !signedIn
    ? (session === 'locked' ? 'Screen locked' : 'Sign in')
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
    if (next === '/photos') setPhotoVisit((visit) => visit + 1)
    navigateTo(next)
  }

  function lock() {
    setSession('locked')
    setPanel('')
    closeAction()
    setActivePhoto(null)
    window.scrollTo(0, 0)
  }

  function openSession() {
    setSession(true)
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
    }
    closeAction()
  }

  function requestRecordDeletion(item) {
    setRecordToDelete(item)
    setAction('delete')
  }

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <Header {...{ signedIn, routes, navigate, alerts, panel, setPanel, read, setRead, lock, page }} />
      {!signedIn ? <SignIn locked={session === 'locked'} onLogin={openSession} /> : (
        <main key={activePath} className="workspace view-enter">
          {sensor ? <SensorHistory sensor={sensor} batch={batch} onBack={() => navigate('/dashboard')} /> : page === 'Dashboard' && (
            <Dashboard
              {...{ batch, tab, setTab, installed }}
              installApp={() => requestInstall(() => setAction('install'))}
              onAction={setAction}
              onOpenPhoto={setActivePhoto}
            />
          )}
          {!sensor && page === 'Photos' && <Photos key={photoVisit} {...{ batch, records }} onOpen={setActivePhoto} />}
          {!sensor && page === 'Batches' && (
            <Batches {...{ records, record, navigate }} onOpen={setActivePhoto} onDelete={requestRecordDeletion} />
          )}
          {!sensor && page === 'Logs' && (
            <Logs {...{ events, filter, setFilter, query, setQuery }} />
          )}
        </main>
      )}
      <button className="theme-toggle" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
        <Icon name={dark ? 'sun' : 'moon'} size={22} />
      </button>
      {signedIn && message && <div className="toast card" role="status"><Icon name="check" size={18} />{message}</div>}
      {activePhoto && <PhotoDialog photo={activePhoto} onClose={() => setActivePhoto(null)} />}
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

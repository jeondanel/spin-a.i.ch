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
import { sensors } from '../features/dashboard/sensorData'
import { clearSensorHistory, useSensorHistory } from '../features/dashboard/sensorRoute'
import useInstallPrompt from '../hooks/useInstallPrompt'
import useStored from '../hooks/useStored'
import Header from './Header'
import '../styles/app.css'

const routes = [
  ['Dashboard', 'grid'],
  ['Photos', 'photo'],
  ['Batches', 'folder'],
  ['Logs', 'logs'],
]

export default function App() {
  const [dark, setDark] = useStored('spin-theme', false)
  const [session, setSession] = useStored('spin-signed-in', false)
  const { batch, records, events, message, startMonitoring, finishMonitoring, deleteRecord } = useFarm()
  const { installed, requestInstall } = useInstallPrompt()
  const [page, setPage] = useState('Dashboard')
  const [photoVisit, setPhotoVisit] = useState(0)
  const [record, setRecord] = useState(null)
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
  const sensorId = useSensorHistory()
  const sensor = sensors.some((item) => item[5] === sensorId) ? sensorId : ''

  useEffect(() => {
    if (sensor && signedIn) window.scrollTo(0, 0)
  }, [sensor, signedIn])

  function navigate(next) {
    clearSensorHistory()
    setPage(next)
    setRecord(null)
    setPanel('')
    if (next === 'Photos') setPhotoVisit((visit) => visit + 1)
    window.scrollTo(0, 0)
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
      <Header {...{ signedIn, routes, navigate, alerts, panel, setPanel, read, setRead, lock }} page={sensor ? 'Dashboard' : page} />
      {!signedIn ? <SignIn locked={session === 'locked'} onLogin={openSession} /> : (
        <main key={sensor || page} className="workspace view-enter">
          {sensor ? <SensorHistory key={sensor} sensor={sensor} batch={batch} onBack={() => navigate('Dashboard')} /> : page === 'Dashboard' && (
            <Dashboard
              {...{ batch, tab, setTab, installed }}
              installApp={() => requestInstall(() => setAction('install'))}
              onAction={setAction}
              onOpenPhoto={setActivePhoto}
            />
          )}
          {!sensor && page === 'Photos' && <Photos key={photoVisit} {...{ batch, records }} onOpen={setActivePhoto} />}
          {!sensor && page === 'Batches' && (
            <Batches {...{ records, record, setRecord }} onOpen={setActivePhoto} onDelete={requestRecordDeletion} />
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

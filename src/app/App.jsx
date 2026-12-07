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
  const [savedRole, setSession] = useStored('spin-signed-in-role', null)
  const session = savedRole === 'Farmer' || savedRole === 'Staff / Admin' ? savedRole : null
  const { batch, records, events, message, startMonitoring, finishMonitoring, deleteRecord } = useFarm()
  const { installed, requestInstall } = useInstallPrompt()
  const [page, setPage] = useState('Dashboard')
  const [photoVisit, setPhotoVisit] = useState(0)
  const [record, setRecord] = useState(null)
  const [activePhoto, setActivePhoto] = useState(null)
  const [tab, setTab] = useState('All')
  const [filter, setFilter] = useState('All events')
  const [query, setQuery] = useState('')
  const [panel, setPanel] = useState('')
  const [read, setRead] = useStored('spin-read-alerts', false)
  const [action, setAction] = useState('')
  const admin = session === 'Staff / Admin'
  const auth = session === null
  const alerts = events.filter((event) => event.type === 'Alert')
  const visibleRoutes = admin ? routes : routes.slice(0, 2)
  const sensorId = useSensorHistory()
  const sensor = sensors.some((item) => item[5] === sensorId) ? sensorId : ''

  useEffect(() => {
    if (sensor && !auth) window.scrollTo(0, 0)
  }, [sensor, auth])

  function navigate(next) {
    if (!visibleRoutes.some(([name]) => name === next)) return
    clearSensorHistory()
    setPage(next)
    setRecord(null)
    setPanel('')
    if (next === 'Photos') setPhotoVisit((visit) => visit + 1)
    window.scrollTo(0, 0)
  }

  function signOut() {
    setSession(null)
    closeAction()
    setActivePhoto(null)
    setFilter('All events')
    setQuery('')
    navigate('Dashboard')
  }

  function openSession(role) {
    setSession(role)
    setPage('Dashboard')
  }

  function closeAction() {
    if (action === 'delete') setRecord(null)
    setAction('')
  }

  function confirmAction(notes) {
    switch (action) {
      case 'start': startMonitoring(); break
      case 'harvest': finishMonitoring('Harvested', notes); break
      case 'stop': finishMonitoring('Stopped', notes); break
      case 'delete': if (admin && record) deleteRecord(record); break
    }
    closeAction()
  }

  function requestRecordDeletion(item) {
    setRecord(item)
    setAction('delete')
  }

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <Header {...{ auth, visibleRoutes, navigate, admin, alerts, panel, setPanel, read, setRead, session, signOut }} page={sensor ? 'Dashboard' : page} />
      {auth ? <SignIn onLogin={openSession} /> : (
        <main key={sensor || page} className="workspace view-enter">
          {sensor ? <SensorHistory key={sensor} sensor={sensor} batch={batch} onBack={() => navigate('Dashboard')} /> : page === 'Dashboard' && (
            <Dashboard
              {...{ batch, session, tab, setTab, installed }}
              installApp={() => requestInstall(() => setAction('install'))}
              onAction={setAction}
              onOpenPhoto={setActivePhoto}
            />
          )}
          {!sensor && page === 'Photos' && <Photos key={photoVisit} {...{ admin, batch, records }} onOpen={setActivePhoto} />}
          {!sensor && admin && page === 'Batches' && (
            <Batches {...{ records, record, setRecord }} onOpen={setActivePhoto} onDelete={requestRecordDeletion} />
          )}
          {!sensor && admin && page === 'Logs' && (
            <Logs {...{ events, filter, setFilter, query, setQuery }} />
          )}
        </main>
      )}
      <button className="theme-toggle" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
        <Icon name={dark ? 'sun' : 'moon'} size={22} />
      </button>
      {!auth && message && <div className="toast card" role="status"><Icon name="check" size={18} />{message}</div>}
      {activePhoto && <PhotoDialog photo={activePhoto} onClose={() => setActivePhoto(null)} />}
      {action === 'install' ? (
        <Dialog title="Install SPIN-A.I.CH" onClose={closeAction}>
          <p>Use your browser’s Install app or Add to Home Screen option. In Safari on iOS, open Share and select Add to Home Screen.</p>
        </Dialog>
      ) : action && (
        <BatchActionDialog key={action} action={action} record={record} onCancel={closeAction} onConfirm={confirmAction} />
      )}
    </div>
  )
}

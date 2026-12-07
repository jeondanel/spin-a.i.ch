import { useState } from 'react'
import Dialog from '../components/Dialog'
import Icon from '../components/Icon'
import { Empty } from '../components/ui'
import useFarm from '../data/useFarm'
import SignIn from '../pages/SignIn'
import BatchActionDialog from '../features/batches/BatchActionDialog'
import Batches from '../pages/Batches'
import Dashboard from '../pages/Dashboard'
import Logs from '../pages/Logs'
import PhotoDialog from '../features/photos/PhotoDialog'
import Photos from '../pages/Photos'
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
  const [session, setSession] = useStored('spin-session', 'Preview')
  const { batch, records, events, pending, message, startMonitoring, finishMonitoring, deleteRecord, togglePhotoRequest } = useFarm()
  const { installed, requestInstall } = useInstallPrompt()
  const [page, setPage] = useState('Dashboard')
  const [photoVisit, setPhotoVisit] = useState(0)
  const [auth, setAuth] = useState(false)
  const [record, setRecord] = useState(null)
  const [activePhoto, setActivePhoto] = useState(null)
  const [tab, setTab] = useState('Chamber')
  const [filter, setFilter] = useState('All events')
  const [query, setQuery] = useState('')
  const [panel, setPanel] = useState('')
  const [read, setRead] = useStored('spin-read-alerts', false)
  const [action, setAction] = useState('')
  const admin = session === 'Staff / Admin'
  const preview = session === 'Preview'
  const alerts = events.filter((event) => event.type === 'Alert')
  const visibleRoutes = admin || preview ? routes : routes.slice(0, 2)

  function navigate(next) {
    if (!visibleRoutes.some(([name]) => name === next)) return
    setPage(next)
    setRecord(null)
    setPanel('')
    if (next === 'Photos') setPhotoVisit((visit) => visit + 1)
    window.scrollTo(0, 0)
  }

  function signIn() {
    setPanel('')
    setAuth(true)
  }

  function openSession(role) {
    setSession(role)
    setAuth(false)
    navigate('Dashboard')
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
      <Header {...{ auth, page, visibleRoutes, navigate, admin, preview, alerts, panel, setPanel, read, setRead, session, signIn, openSession }} />
      {auth ? <SignIn onLogin={openSession} onCancel={() => setAuth(false)} /> : (
        <main className="workspace">
          {page === 'Dashboard' && (
            <Dashboard
              {...{ batch, pending, preview, session, signIn, tab, setTab, installed }}
              installApp={() => requestInstall(() => setAction('install'))}
              onAction={setAction}
              onOpenPhoto={setActivePhoto}
              toggleRequest={togglePhotoRequest}
            />
          )}
          {page === 'Photos' && <Photos key={photoVisit} {...{ admin, batch, records }} onOpen={setActivePhoto} />}
          {page === 'Batches' && (admin ? (
            <Batches {...{ records, record, setRecord }} onOpen={setActivePhoto} onDelete={requestRecordDeletion} />
          ) : (
            <Empty icon="shield"><button className="text-button" onClick={signIn}>Sign in as Staff / Admin</button> to view batch records.</Empty>
          ))}
          {page === 'Logs' && (admin ? (
            <Logs {...{ events, filter, setFilter, query, setQuery }} />
          ) : (
            <Empty icon="shield"><button className="text-button" onClick={signIn}>Sign in as Staff / Admin</button> to view logs.</Empty>
          ))}
        </main>
      )}
      <button className="theme-toggle" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
        <Icon name={dark ? 'sun' : 'moon'} size={22} />
      </button>
      {message && <div className="toast card" role="status"><Icon name="check" size={18} />{message}</div>}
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

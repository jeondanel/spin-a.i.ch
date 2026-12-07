import { useState } from 'react'
import Icon from '../components/Icon'
import { Badge, Empty, Pills } from '../components/ui'
import { dateLabel } from '../lib/formatDate'
import { batchName } from '../features/batches/batch'
import Gallery from '../features/photos/Gallery'

const [currentTab, growingTab, completedTab] = ['Current Batch', 'Growing Batch', 'Completed / Harvested Batches']

function FolderList({ batches, onOpen }) {
  if (!batches.length) return <Empty icon="folder">No batch folders in this view.</Empty>

  return (
    <div className="gallery">
      {batches.map((batch) => (
        <button className="card folder-card" key={batch.id} onClick={() => onOpen(batch)}>
          <span className="icon-tile green"><Icon name="folder" /></span>
          <div>
            <strong>{batchName(batch)}</strong>
            <p>{batch.photos.length} {batch.photos.length === 1 ? 'photo' : 'photos'}</p>
            <Badge tone="neutral">{dateLabel(batch.start)}{batch.end ? ' – ' + dateLabel(batch.end) : ' · In progress'}</Badge>
          </div>
          <Icon name="chevron" size={16} />
        </button>
      ))}
    </div>
  )
}

export default function Photos({ admin, batch, records, onOpen }) {
  const [photoTab, setPhotoTab] = useState(currentTab)
  const [folder, setFolder] = useState(null)
  const activeTab = admin ? photoTab : currentTab

  function selectTab(tab) {
    setPhotoTab(tab)
    setFolder(null)
  }

  return (
    <>
      <div className="page-heading"><div><h1>Photos</h1><p>Follow your spinach crop from seedling to harvest.</p></div></div>
      <Pills items={admin ? [currentTab, growingTab, completedTab] : [currentTab]} value={activeTab} onChange={selectTab} />
      {activeTab === currentTab && (batch
        ? <Gallery photos={batch.photos} onOpen={onOpen} />
        : <Empty icon="leaf">No batch is being monitored.</Empty>)}
      {activeTab !== currentTab && (folder ? (
        <>
          <button className="text-button back" onClick={() => setFolder(null)}><Icon name="back" size={16} /> Back to folders</button>
          <h2>{batchName(folder)}</h2>
          <Gallery photos={folder.photos} onOpen={onOpen} />
        </>
      ) : (
        <FolderList batches={activeTab === growingTab ? (batch ? [batch] : []) : records} onOpen={setFolder} />
      ))}
    </>
  )
}

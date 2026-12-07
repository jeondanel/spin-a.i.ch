import { useState } from 'react'
import Icon from '../components/Icon'
import { Badge, Empty, Pills } from '../components/ui'
import { dateLabel } from '../lib/formatDate'
import { batchName } from '../features/batches/batch'
import Gallery from '../features/photos/Gallery'

const [currentTab, stoppedTab, completedTab] = ['Current Batch', 'Stopped Batches', 'Completed / Harvested Batches']

function FolderList({ batches, onOpen, emptyMessage }) {
  if (!batches.length) return <Empty icon="folder">{emptyMessage}</Empty>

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

export default function Photos({ batch, records, onOpen }) {
  const [photoTab, setPhotoTab] = useState(currentTab)
  const [folderId, setFolderId] = useState(null)
  const folder = records.find((record) => record.id === folderId)
  const stopped = photoTab === stoppedTab

  function selectTab(tab) {
    setPhotoTab(tab)
    setFolderId(null)
  }

  return (
    <>
      <div className="page-heading"><div><h1>Photos</h1><p>Follow your spinach crop from seedling to harvest.</p></div></div>
      <Pills items={[currentTab, stoppedTab, completedTab]} value={photoTab} onChange={selectTab} />
      {photoTab === currentTab && (batch
        ? <Gallery photos={batch.photos} onOpen={onOpen} />
        : <Empty icon="leaf">No batch is being monitored.</Empty>)}
      {photoTab !== currentTab && (folder ? (
        <>
          <button className="text-button back" onClick={() => setFolderId(null)}><Icon name="back" size={16} /> Back to folders</button>
          <h2>{batchName(folder)}</h2>
          <Gallery photos={folder.photos} onOpen={onOpen} />
        </>
      ) : (
        <FolderList
          batches={records.filter(({ status }) => status === (stopped ? 'Stopped' : 'Harvested'))}
          onOpen={(record) => setFolderId(record.id)}
          emptyMessage={stopped ? 'No stopped batches yet.' : 'No harvested batches yet.'}
        />
      ))}
    </>
  )
}
